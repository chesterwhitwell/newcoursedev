// Handles the functionality for the course map page, including drag-and-drop sorting.
document.addEventListener('DOMContentLoaded', () => {
    const courseMapForm = document.getElementById('course-map-form');
    if (!courseMapForm) return;

    const container = document.getElementById('course-map-container');

    function saveCourseMap() {
        const newCourseMap = [];
        const items = container.querySelectorAll('[data-id]');
        items.forEach(item => {
            const id = item.dataset.id;
            const title = item.querySelector('h3').innerText.replace(/^Topic \d+:\s/, '');
            const description = item.querySelector('p').innerText;
            const learningOutcomesList = item.querySelector('ul');
            const learning_outcomes = [];
            
            const lines = learningOutcomesList.innerText.split('\n').filter(line => line.trim() !== '');
            lines.forEach(line => {
                const match = line.match(/\d+\.\d+\s(.*) \((.*)\)/);
                if (match) {
                    const tlo = match[1];
                    const aligned_los = match[2].split(', ');
                    learning_outcomes.push({ tlo, aligned_los });
                } else {
                    const tloMatch = line.match(/\d+\.\d+\s(.*)/);
                    if (tloMatch) {
                        learning_outcomes.push({ tlo: tloMatch[1], aligned_los: [] });
                    }
                }
            });

            newCourseMap.push({
                id: id,
                title: title,
                description: description,
                learning_outcomes: learning_outcomes
            });
        });
        
        const courseMapDataTextarea = document.getElementById('course_map_data');
        courseMapDataTextarea.value = JSON.stringify(newCourseMap, null, 2);

        const formData = new FormData(courseMapForm);
        fetch(courseMapForm.action, {
            method: 'POST',
            body: formData
        }).then(response => {
            if (!response.ok) {
                alert('Error saving course map.');
            }
        });
    }
    
    if (container) {
        const courseMapData = JSON.parse(container.dataset.courseMap || '[]');
        let courseMap = courseMapData || [];

        new Sortable(container, {
            animation: 150,
            ghostClass: 'bg-blue-100',
            onEnd: function () {
                const topicElements = container.querySelectorAll('[data-id]');
                topicElements.forEach((topicEl, topicIndex) => {
                    // Update topic number
                    const topicNumberEl = topicEl.querySelector('.topic-number');
                    if (topicNumberEl) {
                        topicNumberEl.innerText = topicIndex + 1;
                    }

                    // Update TLO numbers
                    const tloListItems = topicEl.querySelectorAll('ul li');
                    tloListItems.forEach((tloItem, tloIndex) => {
                        const strongTag = tloItem.querySelector('strong');
                        if (strongTag) {
                            strongTag.innerText = `${topicIndex + 1}.${tloIndex + 1}`;
                        }
                    });
                });
                saveCourseMap();
            }
        });

        container.querySelectorAll('[contenteditable="true"]').forEach(element => {
            element.addEventListener('blur', saveCourseMap);
        });
    }

    const importForm = document.getElementById('import-course-map-form');
    const fileInput = document.getElementById('course-map-file-input');
    const fileInputLabel = document.querySelector('label[for="course-map-file-input"]');

    if (importForm && fileInput && fileInputLabel) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                fileInputLabel.textContent = fileInput.files[0].name;
            }
        });

        importForm.addEventListener('submit', (e) => {
            if (fileInput.files.length === 0) {
                e.preventDefault();
                alert('Please select a file to import.');
            }
        });
    }
});
