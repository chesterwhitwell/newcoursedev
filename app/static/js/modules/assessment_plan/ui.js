/**
 * @file ui.js
 * @description Manages the user interface of the assessment plan.
 */

import * as state from './state.js';
import { updateLO, updateAssessment } from './state.js';
import { saveState } from './api.js';

/**
 * Displays the learning outcomes in the table.
 */
export function displayLOs() {
    updateTableHeader();
    if (state.currentMethod === 1) {
        $('#loTableBody1').empty();
        state.loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= state.assessmentCount; i++) {
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded assessment-input' data-index='${index}' data-assessment='as${i}' style='background-color: ${getColor(lo, index)};' value='${lo['as' + i] || 0}'></td>`;
            }
            $('#loTableBody1').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded lo-credits-input' data-index='${index}' value='${lo.credits}'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter1();
    } else if (state.currentMethod === 2) {
        $('#loTableBody2').empty();
        state.loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= state.assessmentCount; i++) {
                let loPercentage = lo.credits > 0 ? ((parseFloat(lo['as' + i] || 0) / lo.credits) * 100).toFixed(2) : "0.00";
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded assessment-input' data-index='${index}' data-assessment='as${i}' data-percent-flag='loPercentage' style='background-color: ${getColor(lo, index)};' value='${loPercentage}'></td>`;
            }
            $('#loTableBody2').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded lo-credits-input' data-index='${index}' value='${lo.credits}'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter2();
    } else if (state.currentMethod === 3) {
        $('#loTableBody3').empty();
        state.loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= state.assessmentCount; i++) {
                let coursePercentage = state.totalCredits > 0 ? ((parseFloat(lo['as' + i] || 0) / state.totalCredits) * 100).toFixed(2) : "0.00";
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded assessment-input' data-index='${index}' data-assessment='as${i}' data-percent-flag='true' style='background-color: ${getColor(lo, index)};' value='${coursePercentage}'></td>`;
            }
            $('#loTableBody3').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded lo-credits-input' data-index='${index}' value='${lo.credits}'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter3();
    }
}

/**
 * Updates the table header based on the current method and assessment count.
 */
export function updateTableHeader() {
    let headers = '<tr><th class="p-2 border">#</th>' +
                  '<th class="p-2 border">LO Name</th>' +
                  '<th class="p-2 border">Credits</th>' +
                  '<th class="p-2 border">Weight (%)</th>';
    for (let i = 1; i <= state.assessmentCount; i++) {
        if (state.currentMethod === 1) {
            headers += `<th class="p-2 border">AS ${i} (Credits)</th>`;
        } else if (state.currentMethod === 2) {
            headers += `<th class="p-2 border">AS ${i} (LO %)</th>`;
        } else if (state.currentMethod === 3) {
            headers += `<th class="p-2 border">AS ${i} (Course %)</th>`;
        }
    }
    headers += '</tr>';
    $('#tableHeader' + state.currentMethod).html(headers);
}

/**
 * Updates the table footer for method 1.
 */
export function updateTableFooter1() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${state.totalCredits}</td>`;
    for (let i = 1; i <= state.assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        state.loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = state.totalCredits > 0 ? ((totalAssessmentCredits / state.totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="p-2 border">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter1').html(footer);
}

/**
 * Updates the table footer for method 2.
 */
export function updateTableFooter2() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${state.totalCredits}</td>`;
    for (let i = 1; i <= state.assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        state.loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = state.totalCredits > 0 ? ((totalAssessmentCredits / state.totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="p-2 border">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter2').html(footer);
}

/**
 * Updates the table footer for method 3.
 */
export function updateTableFooter3() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${state.totalCredits}</td>`;
    for (let i = 1; i <= state.assessmentCount; i++) {
        let totalCoursePercentage = 0;
        state.loList.forEach(lo => {
            totalCoursePercentage += state.totalCredits > 0 ? (parseFloat(lo['as' + i] || 0) / state.totalCredits * 100) : 0;
        });
        footer += `<td class="p-2 border">${totalCoursePercentage.toFixed(2)} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter3').html(footer);
}

/**
 * Gets the color for a table row based on validation.
 * @param {object} lo - The learning outcome object.
 * @param {number} index - The index of the learning outcome.
 * @returns {string} The color code.
 */
function getColor(lo, index) {
    if (state.currentMethod === 1) {
        return validateTotalCredits(index) ? '#ccffcc' : '#ffcccc';
    } else if (state.currentMethod === 2) {
        return validateLOPercentages(index) ? '#ccffcc' : '#ffcccc';
    } else if (state.currentMethod === 3) {
        return validateCoursePercentages(index) ? '#ccffcc' : '#ffcccc';
    }
}

/**
 * Validates that the total assessment credits for an LO match the LO's credits.
 * @param {number} index - The index of the learning outcome.
 * @returns {boolean} True if valid, false otherwise.
 */
function validateTotalCredits(index) {
    let total = 0;
    for (let i = 1; i <= state.assessmentCount; i++) {
        total += parseFloat(state.loList[index]['as' + i] || 0);
    }
    return Math.abs(total - state.loList[index].credits) < 0.01;
}

/**
 * Validates that the total assessment percentages for an LO equal 100%.
 * @param {number} index - The index of the learning outcome.
 * @returns {boolean} True if valid, false otherwise.
 */
function validateLOPercentages(index) {
    let totalPercentage = 0;
    const lo = state.loList[index];
    if (lo.credits > 0) {
        for (let i = 1; i <= state.assessmentCount; i++) {
            totalPercentage += (parseFloat(lo['as' + i] || 0) / lo.credits * 100);
        }
    }
    return Math.abs(totalPercentage - 100) < 0.01;
}

/**
 * Validates that the total course percentages for an LO match the LO's weight.
 * @param {number} index - The index of the learning outcome.
 * @returns {boolean} True if valid, false otherwise.
 */
function validateCoursePercentages(index) {
    let totalCoursePercentage = 0;
    const lo = state.loList[index];
    if (state.totalCredits > 0) {
        for (let i = 1; i <= state.assessmentCount; i++) {
            totalCoursePercentage += (parseFloat(lo['as' + i] || 0) / state.totalCredits * 100);
        }
        // Compare against the LO's computed weight (its share of course credits)
        let expectedPercentage = parseFloat(lo.weight) || 0;
        return Math.abs(totalCoursePercentage - expectedPercentage) < 0.01;
    }
    return true;
}

/**
 * Switches the calculation method and updates the UI.
 * @param {number} method - The new calculation method.
 */
export function switchMethod(method) {
    state.setCurrentMethod(method);
    
    // Handle tab visibility
    $('.tab-pane').removeClass('active');
    $('#method' + method).addClass('active');

    // Handle button styling
    $('.tab-btn').removeClass('active-tab');
    $('.tab-btn').eq(method - 1).addClass('active-tab');

    displayLOs();
}
