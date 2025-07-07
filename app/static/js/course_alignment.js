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

    // alignmentData is now defined in a script tag in the HTML
    let alignmentData = window.alignmentData || [];

    if (alignmentData && alignmentData.length > 0) {
        handleConfirmationModal();
    }

    handleFileInput();
});
