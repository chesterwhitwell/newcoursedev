/**
 * @file course_map.js
 * @description Main entry point for the course map page.
 */

import { initializeSortable } from './modules/course_map/dnd.js';
import { handleFileInput } from './modules/course_map/ui.js';
import { initializeEventListeners } from './modules/course_map/events.js';

document.addEventListener('DOMContentLoaded', () => {
    const courseMapForm = document.getElementById('course-map-form');
    if (!courseMapForm) return;

    const container = document.getElementById('course-map-container');
    
    if (container) {
        initializeSortable(container);
        initializeEventListeners();
    }

    handleFileInput();
});
