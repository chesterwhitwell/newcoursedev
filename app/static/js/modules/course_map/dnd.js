/**
 * @file dnd.js
 * @description Handles drag-and-drop functionality for the course map.
 */

import { saveCourseMap } from './events.js';

/**
 * Initializes the sortable functionality for the course map.
 * @param {HTMLElement} container - The container element for the course map.
 */
export function initializeSortable(container) {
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
}
