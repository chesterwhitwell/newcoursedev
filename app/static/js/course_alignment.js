/**
 * @file course_alignment.js
 * @description Main entry point for the course alignment page.
 */

import { handleConfirmationModal, handleFileInput } from './modules/course_alignment/ui.js';
import { initializeEventListeners } from './modules/course_alignment/events.js';

document.addEventListener('DOMContentLoaded', () => {
    const alignmentForm = document.getElementById('alignment-form');
    if (!alignmentForm) return;

    initializeEventListeners();

    const script = document.getElementById('course-alignment-script');
    const alignmentData = JSON.parse(script.dataset.alignment || '[]');

    if (alignmentData && alignmentData.length > 0) {
        handleConfirmationModal();
    }

    handleFileInput();
});
