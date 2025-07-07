document.addEventListener('DOMContentLoaded', function () {
    const topicPlanContainer = document.getElementById('topic-plan-container');

    let topicPlanData = {};
    let accordionStates = {};
    let engagementSchema = {};
    let editor = null;
    const courseMap = JSON.parse(topicPlanContainer.dataset.courseMap || '[]');
    const initialTopicPlan = JSON.parse(topicPlanContainer.dataset.initialTopicPlan || '{}');
    const engagementTypes = JSON.parse(topicPlanContainer.dataset.engagementTypes || '{}');
    const readingScales = JSON.parse(topicPlanContainer.dataset.readingScales || '{}');
    const videoScales = JSON.parse(topicPlanContainer.dataset.videoScales || '{}');
    const splitEngagementTime = JSON.parse(topicPlanContainer.dataset.splitEngagementTime || 'false');

    function getEngagementTime(engagement) {
        if (engagement.type === 'Readings') {
            if (!engagement.word_count || !engagement.level || !readingScales[engagement.level]) {
                return 0;
            }
            return Math.ceil(engagement.word_count / readingScales[engagement.level]);
        }
        if (engagement.type === 'Videos') {
            if (!engagement.duration || !engagement.level || !videoScales[engagement.level]) {
                return 0;
            }
            return Math.ceil(engagement.duration * videoScales[engagement.level]);
        }
        return 0;
    }

    function calculateVideoTime(duration, level) {
        if (!duration || !level || !videoScales[level]) {
            return null;
        }
        const scale = videoScales[level];
        const time = Math.ceil(duration * scale);
        return time > 0 ? `${time} min` : null;
    }

    function calculateReadingTime(wordCount, level) {
        if (!wordCount || !level || !readingScales[level]) {
            return null;
        }
        const scale = readingScales[level];
        const time = Math.ceil(wordCount / scale);
        return time > 0 ? `${time} min` : null;
    }

    function renderTopicPlan() {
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
                const time = getEngagementTime(engagement);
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
                                            ${engagement.type === 'Readings' ? `(${calculateReadingTime(engagement.word_count, engagement.level) || 'N/A'})` : ''}
                                            ${engagement.type === 'Videos' ? `(${calculateVideoTime(engagement.duration, engagement.level) || 'N/A'})` : ''}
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
            new Sortable(engagementsList, {
                group: 'engagements',
                animation: 150,
                ghostClass: 'bg-blue-100',
                onEnd: function (evt) {
                    const itemEl = evt.item;
                    const toTopicId = evt.to.closest('[data-topic-id]').dataset.topicId;
                    const fromTopicId = evt.from.closest('[data-topic-id]').dataset.topicId;
                    const engagementId = itemEl.dataset.engagementId;

                    const engagement = topicPlanData[fromTopicId].find(eng => eng.id === engagementId);
                    topicPlanData[fromTopicId] = topicPlanData[fromTopicId].filter(eng => eng.id !== engagementId);
                    const newIndex = evt.newDraggableIndex;
                    topicPlanData[toTopicId].splice(newIndex, 0, engagement);
                    saveTopicPlan();
                }
            });
        });
    }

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

    function initializeData(courseMap, topicPlan) {
        const newTopicPlanData = {};
        courseMap.forEach(topic => {
            newTopicPlanData[topic.id] = topicPlan[topic.id] || [];
        });
        topicPlanData = newTopicPlanData;
    }

    function saveTopicPlan() {
        const courseId = window.location.pathname.split('/')[2];
        fetch(`/course/${courseId}/topic-plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(topicPlanData),
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) alert('Error saving topic plan: ' + data.message);
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An unexpected error occurred.');
        });
    }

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
    let currentUnsplashTargetId = null;
    let currentAiGenerateTargetId = null;

    function generateFormField(id, config, value = '') {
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

    function populateEngagementForm(engagementType, engagementData = {}) {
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
            const typeSchema = engagementSchema.engagement_types[engagementType];
            if (typeSchema && typeSchema.properties) {
                for (const prop in typeSchema.properties) {
                    formFieldsContainer.innerHTML += generateFormField(prop, typeSchema.properties[prop], engagementData[prop]);
                }
            }
        };
    
        typeSpecificFields();
        commonFields();
    }
    

    function openEngagementModal(topicId, engagement = null) {
        engagementForm.reset();
        document.getElementById('engagement-topic-id').value = topicId;
        document.getElementById('engagement-id').value = engagement ? engagement.id : '';
        document.getElementById('modal-title').textContent = engagement ? 'Edit Engagement' : 'Add Engagement';

        const typeSelect = document.getElementById('engagement-type');
        typeSelect.innerHTML = Object.keys(engagementSchema.engagement_types).map(type => `<option ${type === (engagement && engagement.type) ? 'selected' : ''}>${type}</option>`).join('');

        if (engagement) {
            typeSelect.value = engagement.type;
            populateEngagementForm(engagement.type, engagement);
        } else {
            populateEngagementForm(typeSelect.value);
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

        engagementModal.classList.remove('hidden');
    }

    function closeEngagementModal() {
        engagementModal.classList.add('hidden');
    }

    document.getElementById('engagement-type').addEventListener('change', (e) => {
        const engagementId = document.getElementById('engagement-id').value;
        if (!engagementId) { // Only repopulate for new engagements
            populateEngagementForm(e.target.value);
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

        renderTopicPlan();
        closeEngagementModal();
        saveTopicPlan();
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
                        const courseId = window.location.pathname.split('/')[2];
                        const formData = new FormData();
                        formData.append('file', file);

                        fetch(`/api/${courseId}/upload_asset`, {
                            method: 'POST',
                            body: formData
                        })
                        .then(response => response.json())
                        .then(data => {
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
                        const courseId = window.location.pathname.split('/')[2];
                        const formData = new FormData();
                        formData.append('file', file);

                        fetch(`/api/${courseId}/upload_asset`, {
                            method: 'POST',
                            body: formData
                        })
                        .then(response => response.json())
                        .then(data => {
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

            fetch(`/api/search_unsplash?query=${query}`)
                .then(response => response.json())
                .then(data => {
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
            const courseId = window.location.pathname.split('/')[2];

            fetch(`/api/${courseId}/generate_image`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt: prompt })
            })
            .then(response => response.json())
            .then(data => {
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
                    openEngagementModal(topicId);
                    break;
                case 'edit-engagement': {
                    const engagementItem = buttonAction.closest('[data-engagement-id]');
                    const engagementId = engagementItem.dataset.engagementId;
                    const engagement = topicPlanData[topicId].find(eng => eng.id === engagementId);
                    openEngagementModal(topicId, engagement);
                    break;
                }
                case 'delete-engagement': {
                    const engagementItem = buttonAction.closest('[data-engagement-id]');
                    const engagementId = engagementItem.dataset.engagementId;
                    if (confirm('Are you sure you want to delete this engagement?')) {
                        topicPlanData[topicId] = topicPlanData[topicId].filter(eng => eng.id !== engagementId);
                        renderTopicPlan();
                        saveTopicPlan();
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

    // Fetch schema and initialize
    fetch('/api/engagement-schema')
        .then(response => response.json())
        .then(schema => {
            engagementSchema = schema;
            initializeData(courseMap, initialTopicPlan);
            renderTopicPlan();
        })
        .catch(error => console.error('Error fetching engagement schema:', error));

    function populateEngagementForm(engagementType, engagementData = {}) {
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

    function openEngagementModal(topicId, engagement = null) {
        engagementForm.reset();
        document.getElementById('engagement-topic-id').value = topicId;
        document.getElementById('engagement-id').value = engagement ? engagement.id : '';
        document.getElementById('modal-title').textContent = engagement ? 'Edit Engagement' : 'Add Engagement';

        const typeSelect = document.getElementById('engagement-type');
        typeSelect.innerHTML = Object.keys(engagementTypes).map(type => `<option ${type === (engagement && engagement.type) ? 'selected' : ''}>${type}</option>`).join('');

        if (engagement) {
            typeSelect.value = engagement.type;
            populateEngagementForm(engagement.type, engagement);
        } else {
            populateEngagementForm(typeSelect.value);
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

        engagementModal.classList.remove('hidden');
    }
});
