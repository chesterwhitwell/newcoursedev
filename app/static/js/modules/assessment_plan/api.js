/**
 * @file api.js
 * @description Handles API requests for the assessment plan.
 */

/**
 * Saves the current state of the assessment plan to the server.
 * @param {object} state - The current state of the assessment plan.
 */
export function saveState(state) {
    $.ajax({
        url: `/course/${window.courseId}/assessment-plan`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(state),
        success: function(response) {
            if(!response.success) {
                console.error('Error saving assessment plan: ' + response.message);
            }
        },
        error: function() {
            console.error('An error occurred while saving the assessment plan.');
        }
    });
}
