/**
 * @file assessment_plan.js
 * @description Main entry point for the assessment plan page.
 */

import * as state from './modules/assessment_plan/state.js';
import * as ui from './modules/assessment_plan/ui.js';
import { initializeEventListeners } from './modules/assessment_plan/events.js';
import { saveState } from './modules/assessment_plan/api.js';

/**
 * Initializes the assessment plan from alignment data.
 * @param {Array} alignmentData - The course alignment data.
 */
function initializeFromAlignmentData(alignmentData) {
    const loList = alignmentData.map(item => {
        const newLO = {
            name: item.learning_outcome,
            credits: 0, // Default credits to 0
            weight: 0
        };
        for (let j = 1; j <= state.assessmentCount; j++) {
            newLO['as' + j] = 0;
        }
        return newLO;
    });
    state.setLoList(loList);
    $('#numberOfLOs').val(state.loList.length).prop('disabled', true);
    ui.displayLOs();
}

/**
 * Loads the state of the assessment plan.
 * @param {object} savedState - The saved state object.
 */
function loadState(savedState) {
    if(savedState) {
        state.setLoList(savedState.loList);
        state.setTotalCredits(savedState.totalCredits);
        state.setAssessmentCount(savedState.assessmentCount);
        state.setCurrentMethod(savedState.currentMethod || 1);
        
        // Update UI elements
        $('#numberOfLOs').val(state.loList.length);
        $('#numberOfAssessments').val(state.assessmentCount);
        
        // Activate the correct tab
        ui.switchMethod(state.currentMethod);

        ui.displayLOs();
    }
}

// Initialize the assessment plan when the document is ready.
$(document).ready(function(){
    const script = document.getElementById('assessment-plan-script');
    const courseId = script.dataset.courseId;
    const alignmentData = JSON.parse(script.dataset.alignment);
    const assessmentPlanData = JSON.parse(script.dataset.assessmentPlan);

    window.courseId = courseId;

    if (assessmentPlanData && assessmentPlanData.loList && assessmentPlanData.loList.length > 0) {
        loadState(assessmentPlanData);
    } else if (alignmentData && alignmentData.length > 0) {
        initializeFromAlignmentData(alignmentData);
    } else {
        // Fallback if no data is available
        ui.displayLOs();
    }
    initializeEventListeners();
});
