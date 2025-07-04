let loList = [];
let totalCredits = 0;
let assessmentCount = 3;
let currentMethod = 1;

function calculateWeights() {
    loList.forEach(lo => {
        lo.weight = totalCredits > 0 ? ((lo.credits / totalCredits) * 100).toFixed(2) : 0;
    });
}

function displayLOs() {
    updateTableHeader();
    if (currentMethod === 1) {
        $('#loTableBody1').empty();
        loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= assessmentCount; i++) {
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded' style='background-color: ${getColor(lo, index)};' value='${lo['as' + i] || 0}' onchange='updateAssessment(${index}, "as${i}", this.value)'></td>`;
            }
            $('#loTableBody1').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded' value='${lo.credits}' onchange='updateLO(${index}, "credits", this.value)'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter1();
    } else if (currentMethod === 2) {
        $('#loTableBody2').empty();
        loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= assessmentCount; i++) {
                let loPercentage = lo.credits > 0 ? ((parseFloat(lo['as' + i] || 0) / lo.credits) * 100).toFixed(2) : "0.00";
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded' style='background-color: ${getColor(lo, index)};' value='${loPercentage}' onchange='updateAssessment(${index}, "as${i}", this.value, "loPercentage")'></td>`;
            }
            $('#loTableBody2').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded' value='${lo.credits}' onchange='updateLO(${index}, "credits", this.value)'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter2();
    } else if (currentMethod === 3) {
        $('#loTableBody3').empty();
        loList.forEach((lo, index) => {
            let assessmentInputs = '';
            for (let i = 1; i <= assessmentCount; i++) {
                let coursePercentage = totalCredits > 0 ? ((parseFloat(lo['as' + i] || 0) / totalCredits) * 100).toFixed(2) : "0.00";
                assessmentInputs += `<td class="p-2 border"><input type='number' class='w-full p-1 border rounded' style='background-color: ${getColor(lo, index)};' value='${coursePercentage}' onchange='updateAssessment(${index}, "as${i}", this.value, true)'></td>`;
            }
            $('#loTableBody3').append(`<tr style='background-color: ${getColor(lo, index)};'><td class="p-2 border">${index + 1}</td><td class="p-2 border">${lo.name}</td><td class="p-2 border"><input type='number' class='w-full p-1 border rounded' value='${lo.credits}' onchange='updateLO(${index}, "credits", this.value)'></td><td class="p-2 border">${lo.weight} %</td>${assessmentInputs}</tr>`);
        });
        updateTableFooter3();
    }
}

function updateAssessment(index, assessment, value, percentFlag = false) {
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
    calculateWeights();
    displayLOs();
    updateTotalCredits();
    saveState();
}

function updateAssessmentCount() {
    const newAssessmentCount = parseInt($('#numberOfAssessments').val());

    if (newAssessmentCount < assessmentCount) {
        // Remove assessment data from each LO
        for (let i = newAssessmentCount + 1; i <= assessmentCount; i++) {
            loList.forEach(lo => {
                delete lo['as' + i];
            });
        }
    }

    assessmentCount = newAssessmentCount;
    updateTableHeader();
    displayLOs();
    saveState();
}

function updateTableHeader() {
    let headers = '<tr><th class="p-2 border">#</th>' +
                  '<th class="p-2 border">LO Name</th>' +
                  '<th class="p-2 border">Credits</th>' +
                  '<th class="p-2 border">Weight (%)</th>';
    for (let i = 1; i <= assessmentCount; i++) {
        if (currentMethod === 1) {
            headers += `<th class="p-2 border">AS ${i} (Credits)</th>`;
        } else if (currentMethod === 2) {
            headers += `<th class="p-2 border">AS ${i} (LO %)</th>`;
        } else if (currentMethod === 3) {
            headers += `<th class="p-2 border">AS ${i} (Course %)</th>`;
        }
    }
    headers += '</tr>';
    $('#tableHeader' + currentMethod).html(headers);
}

function updateTableFooter1() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${totalCredits}</td>`;
    for (let i = 1; i <= assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = totalCredits > 0 ? ((totalAssessmentCredits / totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="p-2 border">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter1').html(footer);
}

function updateTableFooter2() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${totalCredits}</td>`;
    for (let i = 1; i <= assessmentCount; i++) {
        let totalAssessmentCredits = 0;
        loList.forEach(lo => {
            totalAssessmentCredits += parseFloat(lo['as' + i] || 0);
        });
        let assessmentPercentage = totalCredits > 0 ? ((totalAssessmentCredits / totalCredits) * 100).toFixed(2) : 0;
        footer += `<td class="p-2 border">${assessmentPercentage} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter2').html(footer);
}

function updateTableFooter3() {
    let footer = `<tr><th class="p-2 border" colspan="3">Total Credits:</th><td class="p-2 border">${totalCredits}</td>`;
    for (let i = 1; i <= assessmentCount; i++) {
        let totalCoursePercentage = 0;
        loList.forEach(lo => {
            totalCoursePercentage += totalCredits > 0 ? (parseFloat(lo['as' + i] || 0) / totalCredits * 100) : 0;
        });
        footer += `<td class="p-2 border">${totalCoursePercentage.toFixed(2)} %</td>`;
    }
    footer += '</tr>';
    $('#tableFooter3').html(footer);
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
    if (currentMethod === 1) {
        return validateTotalCredits(index) ? '#ccffcc' : '#ffcccc';
    } else if (currentMethod === 2) {
        return validateLOPercentages(index) ? '#ccffcc' : '#ffcccc';
    } else if (currentMethod === 3) {
        return validateCoursePercentages(index) ? '#ccffcc' : '#ffcccc';
    }
}

function validateTotalCredits(index) {
    let total = 0;
    for (let i = 1; i <= assessmentCount; i++) {
        total += parseFloat(loList[index]['as' + i] || 0);
    }
    return Math.abs(total - loList[index].credits) < 0.01;
}

function validateLOPercentages(index) {
    let totalPercentage = 0;
    const lo = loList[index];
    if (lo.credits > 0) {
        for (let i = 1; i <= assessmentCount; i++) {
            totalPercentage += (parseFloat(lo['as' + i] || 0) / lo.credits * 100);
        }
    }
    return Math.abs(totalPercentage - 100) < 0.01;
}

function validateCoursePercentages(index) {
    let totalCoursePercentage = 0;
    const lo = loList[index];
    if (totalCredits > 0) {
        for (let i = 1; i <= assessmentCount; i++) {
            totalCoursePercentage += (parseFloat(lo['as' + i] || 0) / totalCredits * 100);
        }
        // Compare against the LO's computed weight (its share of course credits)
        let expectedPercentage = parseFloat(lo.weight) || 0;
        return Math.abs(totalCoursePercentage - expectedPercentage) < 0.01;
    }
    return true;
}

function switchMethod(method) {
    currentMethod = method;
    
    // Handle tab visibility
    $('.tab-pane').removeClass('active');
    $('#method' + method).addClass('active');

    // Handle button styling
    $('.tab-btn').removeClass('active-tab');
    $('.tab-btn').eq(method - 1).addClass('active-tab');

    displayLOs();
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
}

function updateSummary() {
    // This function can be expanded later if summary info is needed again.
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
        currentMethod,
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
        currentMethod = state.currentMethod || 1;
        
        // Update UI elements
        $('#numberOfLOs').val(loList.length);
        $('#numberOfAssessments').val(assessmentCount);
        
        // Activate the correct tab
        switchMethod(currentMethod);

        displayLOs();
    }
}
