/**
 * @file events.js
 * @description Handles event listeners for the course map page.
 */

/**
 * Saves the course map data.
 */
export function saveCourseMap() {
    const container = document.getElementById('course-map-container');
    const courseMapForm = document.getElementById('course-map-form');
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

/**
 * Initializes all event listeners for the course map page.
 */
export function initializeEventListeners() {
    const container = document.getElementById('course-map-container');
    if (container) {
        container.querySelectorAll('[contenteditable="true"]').forEach(element => {
            element.addEventListener('blur', saveCourseMap);
        });
    }
}
