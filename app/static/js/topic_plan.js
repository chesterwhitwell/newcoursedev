document.addEventListener('DOMContentLoaded', function () {
    const saveButton = document.getElementById('save-topic-plan');
    const topicPlanContainer = document.getElementById('topic-plan-container');

    // In-memory store for the topic plan data
    let topicPlanData = {};
    let accordionStates = {};
    const courseMap = window.courseMap;
    const initialTopicPlan = window.initialTopicPlan;

    // Function to render the topic plan from the data
    function renderTopicPlan() {
        // Save current accordion states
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
                    <h3 class="text-xl font-semibold">Topic ${topicIndex + 1}: ${topic.title}</h3>
                    <button class="text-gray-500 hover:text-gray-700 accordion-icon">▼</button>
                </div>
                <div class="accordion-content">
                    <div class="mt-4">
                        <p class="text-gray-700 mb-4">${topic.description}</p>
                    <h4 class="font-semibold mb-2">Topic Learning Outcomes:</h4>
                    <ul class="list-disc list-inside text-gray-600 hanging-indent mb-4">
                        ${Array.isArray(topic.learning_outcomes) ? topic.learning_outcomes.map((lo, loIndex) => `<li><strong>${topicIndex + 1}.${loIndex + 1}</strong> ${lo.tlo}</li>`).join('') : ''}
                    </ul>
                    <div class="engagements-list border-t pt-4 mt-4">
                        ${engagements.map(engagement => `
                            <div class="engagement-item p-2 border-b flex justify-between items-center" data-engagement-id="${engagement.id}">
                                <span>${engagement.name}</span>
                                <div class="flex items-center">
                                    <span class="text-gray-500 mr-4">${engagement.type}</span>
                                    <span class="text-gray-500 mr-4">TLOs: ${engagement.aligned_tlos.map(tlo => tloMap[tlo]).join(', ')}</span>
                                    <div>
                                        <button data-action="edit-engagement" class="text-blue-500 hover:text-blue-700 mr-2">Edit</button>
                                        <button data-action="delete-engagement" class="text-red-500 hover:text-red-700">Delete</button>
                                    </div>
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

            // Restore accordion state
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

                    // Find the engagement
                    const engagement = topicPlanData[fromTopicId].find(eng => eng.id === engagementId);

                    // Remove from old topic
                    topicPlanData[fromTopicId] = topicPlanData[fromTopicId].filter(eng => eng.id !== engagementId);

                    // Add to new topic at the correct position
                    const newIndex = evt.newDraggableIndex;
                    topicPlanData[toTopicId].splice(newIndex, 0, engagement);

                    saveTopicPlan();
                }
            });
        });
    }

    // Function to initialize the topic plan data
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
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(topicPlanData),
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                alert('Error saving topic plan: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An unexpected error occurred.');
        });
    }

    if (saveButton) {
        saveButton.remove();
    }

    const engagementModal = document.getElementById('engagement-modal');
    const engagementForm = document.getElementById('engagement-form');
    const cancelEngagementButton = document.getElementById('cancel-engagement');

    function openEngagementModal(topicId, engagement = null) {
        engagementForm.reset();
        document.getElementById('engagement-topic-id').value = topicId;
        document.getElementById('engagement-id').value = engagement ? engagement.id : '';
        document.getElementById('modal-title').textContent = engagement ? 'Edit Engagement' : 'Add Engagement';

        if (engagement) {
            document.getElementById('engagement-name').value = engagement.name;
            document.getElementById('engagement-type').value = engagement.type;
            document.getElementById('engagement-description').value = engagement.description;
            document.getElementById('engagement-resources').value = engagement.resources;
            document.getElementById('engagement-responsibility').value = engagement.responsibility;
            document.getElementById('engagement-phase').value = engagement.phase;
        }

        // Populate TLOs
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

        updateVolumeMetricInput();
        engagementModal.classList.remove('hidden');
    }

    function closeEngagementModal() {
        engagementModal.classList.add('hidden');
    }

    function updateVolumeMetricInput() {
        const type = document.getElementById('engagement-type').value;
        const container = document.getElementById('volume-metric-container');
        let inputHTML = '';
        switch (type) {
            case 'Inline Text':
            case 'Readings':
                inputHTML = '<label for="word-count" class="block text-sm font-medium text-gray-700">Word Count</label><input type="number" id="word-count" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md">';
                break;
            case 'Videos':
                inputHTML = '<label for="duration" class="block text-sm font-medium text-gray-700">Duration (minutes)</label><input type="number" id="duration" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md">';
                break;
            case 'DX Interactives':
                inputHTML = '<label for="screens" class="block text-sm font-medium text-gray-700">Number of Screens/Slides</label><input type="number" id="screens" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md">';
                break;
        }
        container.innerHTML = inputHTML;
    }

    document.getElementById('engagement-type').addEventListener('change', updateVolumeMetricInput);
    cancelEngagementButton.addEventListener('click', closeEngagementModal);

    engagementForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const topicId = document.getElementById('engagement-topic-id').value;
        const engagementId = document.getElementById('engagement-id').value;
        const alignedTlos = Array.from(document.querySelectorAll('#engagement-tlos input:checked')).map(el => el.value);

        const engagementData = {
            id: engagementId || `eng-${Date.now()}`,
            name: document.getElementById('engagement-name').value,
            type: document.getElementById('engagement-type').value,
            description: document.getElementById('engagement-description').value,
            resources: document.getElementById('engagement-resources').value,
            responsibility: document.getElementById('engagement-responsibility').value,
            phase: document.getElementById('engagement-phase').value,
            aligned_tlos: alignedTlos,
            volume: {}
        };
        
        const volumeInput = document.querySelector('#volume-metric-container input');
        if (volumeInput) {
            engagementData.volume[volumeInput.id] = volumeInput.value;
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

    // Initial render
    initializeData(courseMap, initialTopicPlan);
    renderTopicPlan();
});
