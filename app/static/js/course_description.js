// Initializes the Toast UI Editor for the course description page.
document.addEventListener('DOMContentLoaded', () => {
    const editorElement = document.querySelector('#editor');
    const descriptionTextarea = document.querySelector('#description');

    if (editorElement && descriptionTextarea) {
        const editor = new toastui.Editor({
            el: editorElement,
            height: '500px',
            initialEditType: 'markdown',
            previewStyle: 'vertical',
            initialValue: descriptionTextarea.value
        });

        document.querySelector('form').addEventListener('submit', () => {
            descriptionTextarea.value = editor.getMarkdown();
        });
    }
});
