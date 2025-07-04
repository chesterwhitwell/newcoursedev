let loList = [];
let totalCredits = 0;
let assessmentCount = 3;

function calculateWeights() {
    loList.forEach(lo => {
        lo.weight = totalCredits > 0 ? ((lo.credits / totalCredits) * 100).toFixed(2) : 0;
    });
}

function displayLOs() {
    updateTableHeader();
    $('#loTableBody1').empty();
    loList.forEach((lo, index) => {
        let assessmentInputs = '';
        for (let i = 1; i <= assessmentCount; i++) {
            assessmentInputs += `<td class="px-6 py-4 border-b border-gray-200">
                <input type='number' class='mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm' style='background-color: ${getColor(lo, index)};'
                       value='${lo['as' + i] || 0}'
                       onchange='updateAssessment(${index}, "as${i}", this.value)'>
            </td>`;
        }
        $('#loTableBody1').append(`
            <tr style='background-color: ${getColor(lo, index)};'>
                <td class="px-6 py-4 border-b border-gray-200">${index + 1}</td>
                <td class="px-6 py-4 border-b border-gray-200">${lo.name}</td>
                <td class="px-6 py-4 border-b border-gray-200">
                  <input type='number' class='mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm' value='${lo.credits}' onchange='updateLO(${index}, "credits", this.value)'>
                </td>
                <td class="px-6 py-4 border-b border-gray-200">${lo.weight} %</td>
                ${assessmentInputs}
            </tr>
        `);
    });
    updateTableFooter1();
}

function updateAssessment(index, assessment, value) {
    loList[index][assessment] = parseFloat(value);
    calculateWeights();
    displayLOs();
    updateTotalCredits();
    saveState();
}

function updateAssessmentCount() {
    assessmentCount = parseInt($('#numberOfAssessments').val());
    updateTableHeader();
    displayLOs();
}

function updateTableHeader() {
    let headers = '<th class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">#</th>' +
                  '<th class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">LO Name</th>' +
                  '<th class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">Credits</th>' +
                  '<th class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">Weight (%)</th>';
    for (let i = 1; i <= assessmentCount; i++) {
        headers += `<th class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">AS ${i}</th>`;
    }
    $('#tableHeader1').html(headers);
}

function updateTableFooter1() {
    let footer = `<tr><th colspan="3" class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">Total Credits:</th><td class="px-6 py-3 border-b-2 border-gray-300">${totalCredits}</td>`;
    for (let i = 1; i <= assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = totalCredits > 0 ? ((totalAssessmentCredits / totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="px-6 py-3 border-b-2 border-gray-300">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter1').html(footer);
}

function addLO() {
    const newLO = { name: '', credits: 0, weight: 0 };
    for (let i = 1; i <= assessmentCount; i++) {
        newLO['as' + i] = 0;
    }
    loList.push(newLO);
    calculateWeights();
    displayLOs();
}

function addAssessment() {
    assessmentCount++;
    // For each existing LO, add a new assessment property with default 0.
    loList.forEach(lo => {
        lo['as' + assessmentCount] = 0;
    });
    // Optional: update the "Number of Assessments" input field if you're using it.
    $('#numberOfAssessments').val(assessmentCount);
    updateTableHeader();
    displayLOs();
}

function updateLO(index, key, value) {
    if (key === 'credits') {
        loList[index][key] = parseFloat(value);
        totalCredits = loList.reduce((sum, lo) => sum + lo.credits, 0);
    }
    calculateWeights();
    displayLOs();
    $('#totalCredits1').text(totalCredits);
    saveState();
}

function updateTotalCredits() {
    totalCredits = loList.reduce((sum, lo) => sum + lo.credits, 0);
    $('#totalCredits1').text(totalCredits);
    $('#totalCredits2').text(totalCredits);
}

function getColor(lo, index) {
    return validateTotalCredits(index) ? '#ccffcc' : '#ffcccc';
}

function validateTotalCredits(index) {
    let total = 0;
    for (let i = 1; i <= assessmentCount; i++) {
        total += parseFloat(loList[index]['as' + i] || 0);
    }
    return Math.abs(total - loList[index].credits) < 0.01;
}


function updateCounts() {
    const selectedLOs = parseInt($('#numberOfLOs').val());
    const selectedAssessments = parseInt($('#numberOfAssessments').val());

    // Reset total credits and the LO list to start fresh.
    totalCredits = 0;
    assessmentCount = selectedAssessments;
    loList = [];

    // Create new LOs with the appropriate number of assessment properties.
    for (let i = 0; i < selectedLOs; i++) {
        const newLO = { name: '', credits: 0, weight: 0 };
        for (let j = 1; j <= assessmentCount; j++) {
            newLO['as' + j] = 0;
        }
        loList.push(newLO);
    }

    updateTableHeader();
    displayLOs();
    updateSummary(); // Add here
}

function updateTableFooter1() {
    let footer = `<tr><th colspan="3" class="px-6 py-3 border-b-2 border-gray-300 text-left text-xs leading-4 font-medium text-gray-600 uppercase tracking-wider">Total Credits:</th><td class="px-6 py-3 border-b-2 border-gray-300">${totalCredits}</td>`;
    for (let i = 1; i <= assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = totalCredits > 0 ? ((totalAssessmentCredits / totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="px-6 py-3 border-b-2 border-gray-300">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter1').html(footer);
}

// Initialize with default LOs if needed
$(document).ready(function(){
    if (window.assessmentPlanData && window.assessmentPlanData.loList && window.assessmentPlanData.loList.length > 0) {
        loadState(window.assessmentPlanData);
    } else if (window.alignmentData && window.alignmentData.length > 0) {
        initializeFromAlignmentData(window.alignmentData);
    } else {
        // Fallback if no data is available
        updateCounts();
    }
});

function initializeFromAlignmentData(alignmentData) {
    loList = alignmentData.map(item => {
        const newLO = {
            name: item.learning_outcome,
            credits: 0, // Default credits to 0
            weight: 0
        };
        for (let j = 1; j <= assessmentCount; j++) {
            newLO['as' + j] = 0;
        }
        return newLO;
    });
    $('#numberOfLOs').val(loList.length).prop('disabled', true);
    updateTotalCredits();
    calculateWeights();
    displayLOs();
    updateSummary();
}


function resetCalculator() {
    if(confirm('Are you sure you want to reset the entered values?')) {
        loList.forEach(lo => {
            lo.credits = 0;
            for (let i = 1; i <= assessmentCount; i++) {
                lo['as' + i] = 0;
            }
        });
        totalCredits = 0;
        calculateWeights();
        displayLOs();
        saveState();
    }
}

function saveState() {
    const state = {
        loList,
        totalCredits,
        assessmentCount,
    };
    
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

function loadState(state) {
    if(state) {
        loList = state.loList;
        totalCredits = state.totalCredits;
        assessmentCount = state.assessmentCount;
        
        // Update UI elements
        $('#numberOfLOs').val(loList.length);
        $('#numberOfAssessments').val(assessmentCount);
        
        displayLOs();
    }
}
