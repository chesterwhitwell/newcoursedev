/**
 * @file events.js
 * @description Handles event listeners for the topic plan page.
 */

import { saveTopicPlan, uploadAsset, searchUnsplash, generateImage } from './api.js';
import { renderTopicPlan, generateFormField } from './ui.js';

let editor = null;
let currentUnsplashTargetId = null;
let currentAiGenerateTargetId = null;

/**
 * Populates the engagement form with fields based on the engagement type.
 * @param {string} engagementType - The type of the engagement.
 * @param {object} engagementData - The data of the engagement.
 * @param {object} engagementSchema - The schema for engagements.
 * @param {object} engagementTypes - The available engagement types.
 */
function populateEngagementForm(engagementType, engagementData, engagementSchema, engagementTypes) {
    const formFieldsContainer = document.getElementById('engagement-form-fields');
    formFieldsContainer.innerHTML = '';
    if (editor) {
        editor.destroy();
        editor = null;
    }

    const commonFields = () => {
        engagementSchema.common_properties.forEach(prop => {
            formFieldsContainer.innerHTML += generateFormField(prop.id, prop.config, engagementData[prop.id]);
        });

        const descriptionConfig = engagementSchema.common_properties.find(p => p.id === 'description');
        if (descriptionConfig && descriptionConfig.config.type === 'wysiwyg') {
            setTimeout(() => {
                editor = new toastui.Editor({
                    el: document.querySelector('#engagement-description-editor'),
                    height: '300px',
                    initialEditType: 'wysiwyg',
                    previewStyle: 'vertical',
                    initialValue: engagementData.description || ''
                });
            }, 0);
        }
    };

    const typeSpecificFields = () => {
        const typeSchema = engagementTypes[engagementType];
        if (typeSchema && typeSchema.properties) {
            for (const prop in typeSchema.properties) {
                formFieldsContainer.innerHTML += generateFormField(prop, typeSchema.properties[prop], engagementData[prop]);
            }
        }
    };

    typeSpecificFields();
    commonFields();
}

/**
 * Opens the engagement modal to add or edit an engagement.
 * @param {string} topicId - The ID of the topic.
 * @param {Array} courseMap - The course map data.
 * @param {object} engagementTypes - The available engagement types.
 * @param {object} engagementSchema - The schema for engagements.
 * @param {object|null} engagement - The engagement to edit, or null to add a new one.
 */
function openEngagementModal(topicId, courseMap, engagementTypes, engagementSchema, engagement = null) {
    const engagementForm = document.getElementById('engagement-form');
    engagementForm.reset();
    document.getElementById('engagement-topic-id').value = topicId;
    document.getElementById('engagement-id').value = engagement ? engagement.id : '';
    document.getElementById('modal-title').textContent = engagement ? 'Edit Engagement' : 'Add Engagement';

    const typeSelect = document.getElementById('engagement-type');
    typeSelect.innerHTML = Object.keys(engagementTypes).map(type => `<option ${type === (engagement && engagement.type) ? 'selected' : ''}>${type}</option>`).join('');

    if (engagement) {
        typeSelect.value = engagement.type;
        populateEngagementForm(engagement.type, engagement, engagementSchema, engagementTypes);
    } else {
        populateEngagementForm(typeSelect.value, {}, engagementSchema, engagementTypes);
    }

    const tlosContainer = document.getElementById('engagement-tlos');
    tlosContainer.innerHTML = '';
    const topicIndex = courseMap.findIndex(t => t.id === topicId);
    const topic = courseMap[topicIndex];
    if (Array.isArray(topic.learning_outcomes)) {
        topic.learning_outcomes.forEach((lo, loIndex) => {
            const isChecked = engagement && engagement.aligned_tlos.includes(lo.tlo);
            tlosContainer.innerHTML += `
                <label class="inline-flex items-center">
                    <input type="checkbox" class="form-checkbox" value="${lo.tlo}" ${isChecked ? 'checked' : ''}>
                    <span class="ml-2"><strong>${topicIndex + 1}.${loIndex + 1}</strong> ${lo.tlo}</span>
                </label>
            `;
        });
    }

    document.getElementById('engagement-modal').classList.remove('hidden');
}

/**
 * Closes the engagement modal.
 */
function closeEngagementModal() {
    document.getElementById('engagement-modal').classList.add('hidden');
}

/**
 * Initializes all event listeners for the topic plan page.
 * @param {object} topicPlanData - The topic plan data.
 * @param {Array} courseMap - The course map data.
 * @param {object} engagementTypes - The available engagement types.
 * @param {object} engagementSchema - The schema for engagements.
 * @param {object} readingScales - The scales for reading time calculation.
 * @param {object} videoScales - The scales for video time calculation.
 * @param {boolean} splitEngagementTime - Flag to determine how to split time across TLOs.
 * @param {object} accordionStates - The states of the accordions.
 */
export function initializeEventListeners(topicPlanData, courseMap, engagementTypes, engagementSchema, readingScales, videoScales, splitEngagementTime, accordionStates) {
    const topicPlanContainer = document.getElementById('topic-plan-container');
    const engagementModal = document.getElementById('engagement-modal');
    const engagementForm = document.getElementById('engagement-form');
    const cancelEngagementButton = document.getElementById('cancel-engagement');
    const unsplashModal = document.getElementById('unsplash-modal');
    const unsplashSearchInput = document.getElementById('unsplash-search-input');
    const unsplashResultsContainer = document.getElementById('unsplash-results');
    const cancelUnsplashButton = document.getElementById('cancel-unsplash');
    const aiGenerateModal = document.getElementById('ai-generate-modal');
    const aiGeneratePromptInput = document.getElementById('ai-generate-prompt-input');
    const aiGenerateResultsContainer = document.getElementById('ai-generate-results');
    const cancelAiGenerateButton = document.getElementById('cancel-ai-generate');

    document.getElementById('engagement-type').addEventListener('change', (e) => {
        const engagementId = document.getElementById('engagement-id').value;
        if (!engagementId) { // Only repopulate for new engagements
            populateEngagementForm(e.target.value, {}, engagementSchema, engagementTypes);
        }
    });

    cancelEngagementButton.addEventListener('click', closeEngagementModal);

    engagementForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const topicId = document.getElementById('engagement-topic-id').value;
        const engagementId = document.getElementById('engagement-id').value;
        const alignedTlos = Array.from(document.querySelectorAll('#engagement-tlos input:checked')).map(el => el.value);
        
        const formData = new FormData(engagementForm);
        const engagementData = {
            id: engagementId || `eng-${Date.now()}`,
            aligned_tlos: alignedTlos
        };
        for (let [key, value] of formData.entries()) {
            engagementData[key] = value;
        }

        if (editor) {
            engagementData.description = editor.getMarkdown();
        }

        if (engagementId) {
            const index = topicPlanData[topicId].findIndex(eng => eng.id === engagementId);
            topicPlanData[topicId][index] = engagementData;
        } else {
            topicPlanData[topicId].push(engagementData);
        }

        renderTopicPlan(topicPlanData, courseMap, accordionStates, readingScales, videoScales, splitEngagementTime);
        closeEngagementModal();
        saveTopicPlan(topicPlanData);
    });

    engagementModal.addEventListener('click', (e) => {
        const target = e.target;
        const buttonAction = target.closest('button[data-action]');
        
        if (buttonAction) {
            const action = buttonAction.dataset.action;
            const targetId = buttonAction.dataset.targetId;

            if (action === 'upload-video') {
                const fileInput = document.getElementById(`${targetId}-file-input`);
                fileInput.click();
                fileInput.onchange = () => {
                    const file = fileInput.files[0];
                    if (file) {
                        uploadAsset(file).then(data => {
                            if (data.url) {
                                document.getElementById(`${targetId}-input`).value = data.url;
                                document.getElementById(`${targetId}-preview`).innerHTML = `<video controls src="${data.url}" class="max-w-xs rounded"></video>`;
                            }
                        });
                    }
                };
            } else if (action === 'upload-image') {
                const fileInput = document.getElementById(`${targetId}-file-input`);
                fileInput.click();
                fileInput.onchange = () => {
                    const file = fileInput.files[0];
                    if (file) {
                        uploadAsset(file).then(data => {
                            if (data.url) {
                                document.getElementById(`${targetId}-input`).value = data.url;
                                document.getElementById(`${targetId}-preview`).innerHTML = `<img src="${data.url}" class="max-w-xs max-h-48 rounded">`;
                            }
                        });
                    }
                };
            } else if (action === 'open-unsplash') {
                currentUnsplashTargetId = targetId;
                unsplashModal.classList.remove('hidden');
            } else if (action === 'open-ai-generate') {
                currentAiGenerateTargetId = targetId;
                aiGenerateModal.classList.remove('hidden');
            }
        }
    });

    engagementModal.addEventListener('keyup', (e) => {
        const target = e.target;
        const youtubeInput = target.closest('input[data-action="add-youtube-url"]');

        if (youtubeInput && e.key === 'Enter') {
            const targetId = youtubeInput.dataset.targetId;
            const url = youtubeInput.value;
            document.getElementById(`${targetId}-input`).value = url;
            document.getElementById(`${targetId}-preview`).innerHTML = `<div class="aspect-ratio-16-9"><iframe src="https://www.youtube.com/embed/${getYoutubeVideoId(url)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
        }
    });

    cancelUnsplashButton.addEventListener('click', () => {
        unsplashModal.classList.add('hidden');
    });

    cancelAiGenerateButton.addEventListener('click', () => {
        aiGenerateModal.classList.add('hidden');
    });

    unsplashSearchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            const query = unsplashSearchInput.value;
            unsplashResultsContainer.innerHTML = 'Searching...';

            searchUnsplash(query).then(data => {
                unsplashResultsContainer.innerHTML = '';
                if (data.results) {
                    data.results.forEach(img => {
                        const imgEl = document.createElement('img');
                        imgEl.src = img.urls.small;
                        imgEl.className = 'cursor-pointer rounded';
                        imgEl.addEventListener('click', () => {
                            document.getElementById(`${currentUnsplashTargetId}-input`).value = img.urls.regular;
                            document.getElementById(`${currentUnsplashTargetId}-preview`).innerHTML = `<img src="${img.urls.regular}" class="max-w-xs max-h-48 rounded">`;
                            unsplashModal.classList.add('hidden');
                        });
                        unsplashResultsContainer.appendChild(imgEl);
                    });
                }
            });
        }
    });

    aiGeneratePromptInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            const prompt = aiGeneratePromptInput.value;
            aiGenerateResultsContainer.innerHTML = '<div class="loader"></div>';
            
            generateImage(prompt).then(data => {
                aiGenerateResultsContainer.innerHTML = '';
                if (data.url) {
                    const imgEl = document.createElement('img');
                    imgEl.src = data.url;
                    imgEl.className = 'cursor-pointer rounded w-full h-full object-contain';
                    imgEl.addEventListener('click', () => {
                        document.getElementById(`${currentAiGenerateTargetId}-input`).value = data.url;
                        document.getElementById(`${currentAiGenerateTargetId}-preview`).innerHTML = `<img src="${data.url}" class="max-w-xs max-h-48 rounded">`;
                        aiGenerateModal.classList.add('hidden');
                    });
                    aiGenerateResultsContainer.appendChild(imgEl);
                } else {
                    aiGenerateResultsContainer.innerHTML = 'Error generating image.';
                }
            });
        }
    });

    topicPlanContainer.addEventListener('click', (e) => {
        const target = e.target;
        const buttonAction = target.closest('button[data-action]');
        const collapseAction = target.closest('div[data-action="toggle-collapse"]');

        if (buttonAction) {
            const action = buttonAction.dataset.action;
            const topicEl = buttonAction.closest('[data-topic-id]');
            const topicId = topicEl.dataset.topicId;

            switch (action) {
                case 'add-engagement':
                    openEngagementModal(topicId, courseMap, engagementTypes, engagementSchema);
                    break;
                case 'edit-engagement': {
                    const engagementItem = buttonAction.closest('[data-engagement-id]');
                    const engagementId = engagementItem.dataset.engagementId;
                    const engagement = topicPlanData[topicId].find(eng => eng.id === engagementId);
                    openEngagementModal(topicId, courseMap, engagementTypes, engagementSchema, engagement);
                    break;
                }
                case 'delete-engagement': {
                    const engagementItem = buttonAction.closest('[data-engagement-id]');
                    const engagementId = engagementItem.dataset.engagementId;
                    if (confirm('Are you sure you want to delete this engagement?')) {
                        topicPlanData[topicId] = topicPlanData[topicId].filter(eng => eng.id !== engagementId);
                        renderTopicPlan(topicPlanData, courseMap, accordionStates, readingScales, videoScales, splitEngagementTime);
                        saveTopicPlan(topicPlanData);
                    }
                    break;
                }
            }
        } else if (collapseAction) {
            const topicEl = collapseAction.closest('[data-topic-id]');
            const content = topicEl.querySelector('.accordion-content');
            const icon = collapseAction.querySelector('.accordion-icon');
            
            content.classList.toggle('open');
            icon.classList.toggle('open');
        }
    });
}
