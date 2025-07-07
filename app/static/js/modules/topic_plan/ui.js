/**
 * @file ui.js
 * @description Manages the user interface of the topic plan page.
 */

import { getEngagementTime, calculateReadingTime, calculateVideoTime } from './calculations.js';
import { initializeSortable } from './dnd.js';

/**
 * Extracts the YouTube video ID from a URL.
 * @param {string} url - The YouTube URL.
 * @returns {string} The video ID.
 */
function getYoutubeVideoId(url) {
    let videoId = '';
    if (url.includes('youtu.be')) {
        videoId = url.split('/').pop();
    } else if (url.includes('youtube.com')) {
        const urlParams = new URLSearchParams(new URL(url).search);
        videoId = urlParams.get('v');
    }
    return videoId;
}

/**
 * Renders the entire topic plan.
 * @param {object} topicPlanData - The topic plan data.
 * @param {Array} courseMap - The course map data.
 * @param {object} accordionStates - The states of the accordions.
 * @param {object} readingScales - The scales for reading time calculation.
 * @param {object} videoScales - The scales for video time calculation.
 * @param {boolean} splitEngagementTime - Flag to determine how to split time across TLOs.
 */
export function renderTopicPlan(topicPlanData, courseMap, accordionStates, readingScales, videoScales, splitEngagementTime) {
    const topicPlanContainer = document.getElementById('topic-plan-container');
    const currentTopics = topicPlanContainer.querySelectorAll('[data-topic-id]');
    currentTopics.forEach(topicEl => {
        const topicId = topicEl.dataset.topicId;
        const content = topicEl.querySelector('.accordion-content');
        if (content) {
            accordionStates[topicId] = content.classList.contains('open');
        }
    });

    topicPlanContainer.innerHTML = '';
    courseMap.forEach((topic, topicIndex) => {
        const engagements = topicPlanData[topic.id] || [];
        const tloMap = {};
        const tloTimes = {};
        let totalTopicTime = 0;

        if (Array.isArray(topic.learning_outcomes)) {
            topic.learning_outcomes.forEach((lo) => {
                tloTimes[lo.tlo] = 0;
            });
        }

        engagements.forEach(engagement => {
            const time = getEngagementTime(engagement, readingScales, videoScales);
            totalTopicTime += time;
            if (engagement.aligned_tlos && engagement.aligned_tlos.length > 0) {
                const timePerTlo = splitEngagementTime ? time / engagement.aligned_tlos.length : time;
                engagement.aligned_tlos.forEach(tlo => {
                    if (tloTimes.hasOwnProperty(tlo)) {
                        tloTimes[tlo] += timePerTlo;
                    }
                });
            }
        });

        if (Array.isArray(topic.learning_outcomes)) {
            topic.learning_outcomes.forEach((lo, loIndex) => {
                tloMap[lo.tlo] = `${topicIndex + 1}.${loIndex + 1}`;
            });
        }

        const topicEl = document.createElement('div');
        topicEl.className = 'bg-white shadow-md rounded-lg p-6 mb-6';
        topicEl.dataset.topicId = topic.id;
        topicEl.innerHTML = `
            <div class="flex justify-between items-center cursor-pointer" data-action="toggle-collapse">
                <div>
                    <h3 class="text-xl font-semibold">Topic ${topicIndex + 1}: ${topic.title}</h3>
                    <p class="text-sm text-gray-500">Total Engagement Time: ${Math.ceil(totalTopicTime)} min</p>
                </div>
                <button class="text-gray-500 hover:text-gray-700 accordion-icon">▼</button>
            </div>
            <div class="accordion-content">
                <div class="mt-4">
                    <p class="text-gray-700 mb-4">${topic.description}</p>
                <h4 class="font-semibold mb-2">Topic Learning Outcomes:</h4>
                <ul class="list-disc list-inside text-gray-600 hanging-indent mb-4">
                    ${Array.isArray(topic.learning_outcomes) ? topic.learning_outcomes.map((lo, loIndex) => `<li><strong>${topicIndex + 1}.${loIndex + 1}</strong> ${lo.tlo} <span class="text-gray-500">(${Math.ceil(tloTimes[lo.tlo])} min)</span></li>`).join('') : ''}
                </ul>
                <div class="engagements-list border-t pt-4 mt-4">
                    ${engagements.map(engagement => `
                        <div class="engagement-item p-2 border-b" data-engagement-id="${engagement.id}">
                            <div class="flex justify-between items-center">
                                <h4 class="text-lg font-semibold">${engagement.name}</h4>
                                <div class="flex items-center">
                                    <span class="text-gray-500 mr-4">
                                        ${engagement.type}
                                        ${engagement.type === 'Readings' ? `(${calculateReadingTime(engagement.word_count, engagement.level, readingScales) || 'N/A'})` : ''}
                                        ${engagement.type === 'Videos' ? `(${calculateVideoTime(engagement.duration, engagement.level, videoScales) || 'N/A'})` : ''}
                                    </span>
                                    <span class="text-gray-500 mr-4">TLOs: ${engagement.aligned_tlos.map(tlo => tloMap[tlo]).join(', ')}</span>
                                    <div>
                                        <button data-action="edit-engagement" class="text-blue-500 hover:text-blue-700 mr-2">Edit</button>
                                        <button data-action="delete-engagement" class="text-red-500 hover:text-red-700">Delete</button>
                                    </div>
                                </div>
                            </div>
                            <div class="flex mt-2">
                                <div class="engagement-asset mr-4">
                                    ${engagement.type === 'Graphics' && engagement.image_url ? `
                                        <a href="${engagement.image_url}" target="_blank">
                                            <div class="aspect-ratio-16-9">
                                                <img src="${engagement.image_url}" class="rounded">
                                            </div>
                                        </a>
                                    ` : ''}
                                    ${engagement.type === 'Videos' && engagement.video_url ? `
                                        <div class="aspect-ratio-16-9">
                                            ${(engagement.video_url.includes('youtube.com') || engagement.video_url.includes('youtu.be') ? `<iframe src="https://www.youtube.com/embed/${getYoutubeVideoId(engagement.video_url)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>` : `<video controls src="${engagement.video_url}" class="rounded"></video>`)}
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="prose max-w-none flex-grow">${marked.parse(engagement.description || '')}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                    <button data-action="add-engagement" class="mt-4 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
                        Add Engagement
                    </button>
                </div>
            </div>
        `;
        topicPlanContainer.appendChild(topicEl);

        const content = topicEl.querySelector('.accordion-content');
        const icon = topicEl.querySelector('.accordion-icon');
        if (accordionStates[topic.id]) {
            content.classList.add('open');
            icon.classList.add('open');
        }

        const engagementsList = topicEl.querySelector('.engagements-list');
        initializeSortable(engagementsList, topicPlanData);
    });
}

/**
 * Generates the HTML for a form field.
 * @param {string} id - The ID of the form field.
 * @param {object} config - The configuration for the form field.
 * @param {any} value - The initial value of the form field.
 * @returns {string} The HTML for the form field.
 */
export function generateFormField(id, config, value = '') {
    const { type, label, required, options } = config;
    let fieldHtml = `<div class="mt-4">
        <label for="engagement-${id}" class="block text-sm font-medium text-gray-700">${label}</label>`;

    switch (type) {
        case 'video_picker':
            fieldHtml += `
                <div class="video-picker" id="engagement-${id}-picker">
                    <input type="hidden" name="${id}" id="engagement-${id}-input" value="${value}">
                    <div class="flex items-center space-x-4">
                        <button type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded" data-action="upload-video" data-target-id="engagement-${id}">
                            Upload Video
                        </button>
                        <span class="text-gray-500">or</span>
                        <div class="flex-grow">
                            <input type="text" class="w-full border-gray-300 rounded-md shadow-sm" placeholder="Enter YouTube URL..." data-action="add-youtube-url" data-target-id="engagement-${id}" name="${id}" value="${value}">
                        </div>
                    </div>
                    <div class="mt-4" id="engagement-${id}-preview">
                        ${value ? (value.includes('youtube.com') || value.includes('youtu.be') ? `<div class="aspect-ratio-16-9"><iframe src="https://www.youtube.com/embed/${getYoutubeVideoId(value)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>` : `<video controls src="${value}" class="max-w-xs rounded"></video>`) : ''}
                    </div>
                    <input type="file" id="engagement-${id}-file-input" style="display: none;" accept="video/*">
                </div>
            `;
            break;
        case 'image_picker':
            fieldHtml += `
                <div class="image-picker" id="engagement-${id}-picker">
                    <input type="hidden" name="${id}" id="engagement-${id}-input" value="${value}">
                    <div class="flex items-center space-x-4">
                        <button type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded" data-action="upload-image" data-target-id="engagement-${id}">
                            Upload Image
                        </button>
                        <span class="text-gray-500">or</span>
                        <button type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded" data-action="open-unsplash" data-target-id="engagement-${id}">
                            Search Unsplash
                        </button>
                        <span class="text-gray-500">or</span>
                        <button type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded" data-action="open-ai-generate" data-target-id="engagement-${id}">
                            Generate with AI
                        </button>
                    </div>
                    <div class="mt-4" id="engagement-${id}-preview">
                        ${value ? `<img src="${value}" class="max-w-xs max-h-48 rounded">` : ''}
                    </div>
                    <input type="file" id="engagement-${id}-file-input" style="display: none;" accept="image/*">
                </div>
            `;
            break;
        case 'wysiwyg':
            fieldHtml += `<div id="engagement-${id}-editor" data-name="${id}" class="mt-1"></div>`;
            break;
        case 'textarea':
            fieldHtml += `<textarea id="engagement-${id}" name="${id}" rows="3" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" ${required ? 'required' : ''}>${value}</textarea>`;
            break;
        case 'select':
            fieldHtml += `<select id="engagement-${id}" name="${id}" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                ${options.map(opt => `<option ${opt === value ? 'selected' : ''}>${opt}</option>`).join('')}
            </select>`;
            break;
        default: // text, number, etc.
            fieldHtml += `<input type="${type}" id="engagement-${id}" name="${id}" value="${value}" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" ${required ? 'required' : ''}>`;
    }
    fieldHtml += `</div>`;
    return fieldHtml;
}
