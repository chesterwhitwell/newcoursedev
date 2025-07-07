/**
 * @file state.js
 * @description Manages the state of the assessment plan.
 */

// The list of learning outcomes.
export let loList = [];
// The total number of credits for the course.
export let totalCredits = 0;
// The number of assessments.
export let assessmentCount = 3;
// The current calculation method.
export let currentMethod = 1;

/**
 * Updates the list of learning outcomes.
 * @param {Array} newList - The new list of learning outcomes.
 */
export function setLoList(newList) {
    loList = newList;
}

/**
 * Updates the total credits.
 * @param {number} newTotal - The new total credits.
 */
export function setTotalCredits(newTotal) {
    totalCredits = newTotal;
}

/**
 * Updates the assessment count.
 * @param {number} newCount - The new assessment count.
 */
export function setAssessmentCount(newCount) {
    assessmentCount = newCount;
}

/**
 * Updates the current calculation method.
 * @param {number} newMethod - The new calculation method.
 */
export function setCurrentMethod(newMethod) {
    currentMethod = newMethod;
}

/**
 * Calculates the weight of each learning outcome based on its credits.
 */
export function calculateWeights() {
    loList.forEach(lo => {
        lo.weight = totalCredits > 0 ? ((lo.credits / totalCredits) * 100).toFixed(2) : 0;
    });
}

/**
 * Updates a specific property of a learning outcome.
 * @param {number} index - The index of the learning outcome in the list.
 * @param {string} key - The property to update.
 * @param {any} value - The new value.
 */
export function updateLO(index, key, value) {
    if (key === 'credits') {
        loList[index][key] = parseFloat(value);
        totalCredits = loList.reduce((sum, lo) => sum + lo.credits, 0);
    }
}

/**
 * Updates a specific assessment value for a learning outcome.
 * @param {number} index - The index of the learning outcome in the list.
 * @param {string} assessment - The assessment to update (e.g., 'as1').
 * @param {any} value - The new value.
 * @param {boolean|string} percentFlag - Indicates if the value is a percentage.
 */
export function updateAssessment(index, assessment, value, percentFlag = false) {
    if (percentFlag === true) {
        // The input is a Course Percentage
        loList[index][assessment] = (parseFloat(value) / 100) * totalCredits;
    } else if (percentFlag === "loPercentage") {
        // The input is an LO percentage (relative to the LO's own credits)
        loList[index][assessment] = (parseFloat(value) / 100) * loList[index].credits;
    } else {
        // The input is a raw credit value
        loList[index][assessment] = parseFloat(value);
    }
}
