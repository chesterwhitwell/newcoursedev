/**
 * @file events.js
 * @description Handles event listeners for the assessment plan.
 */

import * as state from './state.js';
import * as ui from './ui.js';
import { saveState } from './api.js';

/**
 * Initializes all event listeners for the assessment plan page.
 */
export function initializeEventListeners() {
    $('#numberOfAssessments').on('change', updateAssessmentCount);
    $('#addLO').on('click', addLO);
    $('#addAssessment').on('click', addAssessment);
    $('#resetCalculator').on('click', resetCalculator);
    $('.tab-btn').on('click', function() {
        ui.switchMethod($(this).data('method'));
    });

    // Use event delegation for dynamically created inputs
    $('#tab-content').on('change', '.assessment-input', function() {
        const index = $(this).data('index');
        const assessment = $(this).data('assessment');
        const value = $(this).val();
        const percentFlag = $(this).data('percent-flag');
        updateAssessment(index, assessment, value, percentFlag);
    });

    $('#tab-content').on('change', '.lo-credits-input', function() {
        const index = $(this).data('index');
        const value = $(this).val();
        updateLO(index, 'credits', value);
    });
}

/**
 * Handles the change event for the number of assessments.
 */
function updateAssessmentCount() {
    const newAssessmentCount = parseInt($('#numberOfAssessments').val());

    if (newAssessmentCount < state.assessmentCount) {
        // Remove assessment data from each LO
        for (let i = newAssessmentCount + 1; i <= state.assessmentCount; i++) {
            state.loList.forEach(lo => {
                delete lo['as' + i];
            });
        }
    }

    state.setAssessmentCount(newAssessmentCount);
    ui.updateTableHeader();
    ui.displayLOs();
    saveCurrentState();
}

/**
 * Adds a new learning outcome.
 */
function addLO() {
    const newLO = { name: '', credits: 0, weight: 0 };
    for (let i = 1; i <= state.assessmentCount; i++) {
        newLO['as' + i] = 0;
    }
    state.loList.push(newLO);
    state.calculateWeights();
    ui.displayLOs();
}

/**
 * Adds a new assessment.
 */
function addAssessment() {
    state.setAssessmentCount(state.assessmentCount + 1);
    // For each existing LO, add a new assessment property with default 0.
    state.loList.forEach(lo => {
        lo['as' + state.assessmentCount] = 0;
    });
    // Optional: update the "Number of Assessments" input field if you're using it.
    $('#numberOfAssessments').val(state.assessmentCount);
    ui.updateTableHeader();
    ui.displayLOs();
}

/**
 * Resets the calculator values.
 */
function resetCalculator() {
    if(confirm('Are you sure you want to reset the entered values?')) {
        state.loList.forEach(lo => {
            lo.credits = 0;
            for (let i = 1; i <= state.assessmentCount; i++) {
                lo['as' + i] = 0;
            }
        });
        state.setTotalCredits(0);
        state.calculateWeights();
        ui.displayLOs();
        saveCurrentState();
    }
}

/**
 * Saves the current state to the server.
 */
function saveCurrentState() {
    const currentState = {
        loList: state.loList,
        totalCredits: state.totalCredits,
        assessmentCount: state.assessmentCount,
        currentMethod: state.currentMethod,
    };
    saveState(currentState);
}

function updateAssessment(index, assessment, value, percentFlag = false) {
    state.updateAssessment(index, assessment, value, percentFlag);
    state.calculateWeights();
    ui.displayLOs();
    saveCurrentState();
}

function updateLO(index, key, value) {
    state.updateLO(index, key, value);
    state.calculateWeights();
    ui.displayLOs();
    saveCurrentState();
}
