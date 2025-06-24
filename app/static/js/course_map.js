// Handles the functionality for the course map page, including drag-and-drop sorting.
document.addEventListener('DOMContentLoaded', () => {
    const courseMapForm = document.getElementById('course-map-form');
    if (!courseMapForm) return;

    const courseMapDataString = courseMapForm.dataset.courseMap;
    const container = document.getElementById('course-map-container');

    function saveCourseMap() {
        const newCourseMap = [];
        const items = container.querySelectorAll('[data-id]');
        items.forEach(item => {
            const title = item.querySelector('h3').innerText.replace(/^\d+\.\s/, '');
            const description = item.querySelector('p').innerText;
            const learningOutcomesList = item.querySelector('ul');
            const learning_outcomes = {};
            
            learningOutcomesList.querySelectorAll('li').forEach(li => {
                const text = li.innerText;
                const match = text.match(/(.*) \((.*)\)/);
                if (match) {
                    const tlo = match[1];
                    const aligned_los = match[2].split(', ');
                    learning_outcomes[tlo] = aligned_los;
                }
            });

            newCourseMap.push({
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
    
    if (container && courseMapDataString) {
        try {
            const courseMap = JSON.parse(courseMapDataString);
            if (courseMap.length > 0) {
                new Sortable(container, {
                    animation: 150,
                    ghostClass: 'bg-blue-100',
                    onEnd: function () {
                        const items = container.querySelectorAll('.topic-number');
                        items.forEach((item, index) => {
                            item.innerText = index + 1;
                        });
                        saveCourseMap();
                    }
                });

                container.querySelectorAll('[contenteditable="true"]').forEach(element => {
                    element.addEventListener('blur', saveCourseMap);
                });
            }
        } catch (error) {
            console.error("Error parsing course map data:", error);
        }
    }
});
