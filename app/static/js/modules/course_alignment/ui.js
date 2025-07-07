/**
 * @file ui.js
 * @description Manages the user interface of the course alignment page.
 */

/**
 * Handles the confirmation modal for overwriting data.
 */
export function handleConfirmationModal() {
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

/**
 * Handles the file input for importing data.
 */
export function handleFileInput() {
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
}
