// Handles the functionality for the course alignment page.
document.addEventListener('DOMContentLoaded', () => {
    const alignmentForm = document.getElementById('alignment-form');
    if (!alignmentForm) return;

    const table = document.getElementById('alignment-table');

    function saveAlignmentTable() {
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

    if (table) {
        table.querySelectorAll('[contenteditable="true"]').forEach(element => {
            element.addEventListener('blur', saveAlignmentTable);
        });
    }

    // alignmentData is now defined in a script tag in the HTML
    let alignmentData = window.alignmentData || [];

    if (alignmentData && alignmentData.length > 0) {
        const generateForm = document.getElementById('generate-form');
        const modal = document.getElementById('confirmation-modal');
        const confirmBtn = document.getElementById('confirm-overwrite');
        const cancelBtn = document.getElementById('cancel-overwrite');

        if (generateForm) {
            generateForm.addEventListener('submit', function(e) {
                e.preventDefault();
                if (modal) modal.classList.remove('hidden');
            });
        }

        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                generateForm.submit();
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                if (modal) modal.classList.add('hidden');
            });
        }
    }

    const importForm = document.getElementById('import-form');
    const fileInput = document.getElementById('file-input');
    const fileInputLabel = document.querySelector('label[for="file-input"]');

    if (importForm && fileInput && fileInputLabel) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                fileInputLabel.textContent = fileInput.files[0].name;
            }
        });

        importForm.addEventListener('submit', (e) => {
            if (fileInput.files.length === 0) {
                e.preventDefault();
                alert('Please select a file to import.');
            }
        });
    }
});
