/**
 * @file ui.js
 * @description Manages the user interface of the course map page.
 */

/**
 * Handles the file input for importing data.
 */
export function handleFileInput() {
    const importForm = document.getElementById('import-course-map-form');
    const fileInput = document.getElementById('course-map-file-input');
    const fileInputLabel = document.querySelector('label[for="course-map-file-input"]');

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
