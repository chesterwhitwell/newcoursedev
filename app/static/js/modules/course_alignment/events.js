/**
 * @file events.js
 * @description Handles event listeners for the course alignment page.
 */

/**
 * Saves the alignment table data.
 */
function saveAlignmentTable() {
    const table = document.getElementById('alignment-table');
    const alignmentForm = document.getElementById('alignment-form');
    const data = [];
    for (let i = 1; i < table.rows.length; i++) {
        const row = table.rows[i];
        const learning_outcome = row.cells[0].innerText;
        
        const skills_knowledge_ul = row.cells[1].querySelector('ul');
        const skills_knowledge = skills_knowledge_ul 
            ? Array.from(skills_knowledge_ul.querySelectorAll('li')).map(li => li.innerText) 
            : row.cells[1].innerText.split('\n').filter(line => line.trim() !== '');

        const industry_evidence_ul = row.cells[2].querySelector('ul');
        const industry_evidence = industry_evidence_ul 
            ? Array.from(industry_evidence_ul.querySelectorAll('li')).map(li => li.innerText)
            : row.cells[2].innerText.split('\n').filter(line => line.trim() !== '');

        data.push({
            learning_outcome: learning_outcome,
            skills_knowledge: skills_knowledge,
            industry_evidence: industry_evidence
        });
    }
    
    const alignmentDataTextarea = document.getElementById('alignment_data');
    alignmentDataTextarea.value = JSON.stringify(data, null, 2);

    const formData = new FormData(alignmentForm);
    fetch(alignmentForm.action, {
        method: 'POST',
        body: formData
    }).then(response => {
        if (!response.ok) {
            alert('Error saving alignment table.');
        }
    });
}

/**
 * Initializes all event listeners for the course alignment page.
 */
export function initializeEventListeners() {
    const table = document.getElementById('alignment-table');
    if (table) {
        table.querySelectorAll('[contenteditable="true"]').forEach(element => {
            element.addEventListener('blur', saveAlignmentTable);
        });
    }
}
