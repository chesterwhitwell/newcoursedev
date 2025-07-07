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

export function fetchEngagementSchema() {
    return fetch('/api/engagement-schema')
        .then(response => response.json())
        .catch(error => console.error('Error fetching engagement schema:', error));
}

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

export function searchUnsplash(query) {
    return fetch(`/api/search_unsplash?query=${query}`)
        .then(response => response.json());
}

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
