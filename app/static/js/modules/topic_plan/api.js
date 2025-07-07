/**
 * @file api.js
 * @description Handles API requests for the topic plan.
 */

/**
 * Saves the topic plan data to the server.
 * @param {object} topicPlanData - The topic plan data to save.
 */
export function saveTopicPlan(topicPlanData) {
    const courseId = window.location.pathname.split('/')[2];
    fetch(`/course/${courseId}/topic-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(topicPlanData),
    })
    .then(response => response.json())
    .then(data => {
        if (!data.success) alert('Error saving topic plan: ' + data.message);
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An unexpected error occurred.');
    });
}

/**
 * Fetches the engagement schema from the server.
 * @returns {Promise<object>} A promise that resolves with the engagement schema.
 */
export function fetchEngagementSchema() {
    return fetch('/api/engagement-schema')
        .then(response => response.json())
        .catch(error => console.error('Error fetching engagement schema:', error));
}

/**
 * Uploads an asset file to the server.
 * @param {File} file - The file to upload.
 * @returns {Promise<object>} A promise that resolves with the response from the server.
 */
export function uploadAsset(file) {
    const courseId = window.location.pathname.split('/')[2];
    const formData = new FormData();
    formData.append('file', file);

    return fetch(`/api/${courseId}/upload_asset`, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json());
}

/**
 * Searches for images on Unsplash.
 * @param {string} query - The search query.
 * @returns {Promise<object>} A promise that resolves with the search results.
 */
export function searchUnsplash(query) {
    return fetch(`/api/search_unsplash?query=${query}`)
        .then(response => response.json());
}

/**
 * Generates an image using an AI service.
 * @param {string} prompt - The prompt to use for image generation.
 * @returns {Promise<object>} A promise that resolves with the generated image data.
 */
export function generateImage(prompt) {
    const courseId = window.location.pathname.split('/')[2];
    return fetch(`/api/${courseId}/generate_image`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: prompt })
    })
    .then(response => response.json());
}
