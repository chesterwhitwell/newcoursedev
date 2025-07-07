import { fetchEngagementSchema } from './modules/api.js';
import { renderTopicPlan } from './modules/ui.js';
import { initializeEventListeners } from './modules/events.js';

document.addEventListener('DOMContentLoaded', function () {
    const topicPlanContainer = document.getElementById('topic-plan-container');

    let topicPlanData = {};
    let accordionStates = {};
    let engagementSchema = {};
    
    const courseMap = JSON.parse(topicPlanContainer.dataset.courseMap || '[]');
    const initialTopicPlan = JSON.parse(topicPlanContainer.dataset.initialTopicPlan || '{}');
    const engagementTypes = JSON.parse(topicPlanContainer.dataset.engagementTypes || '{}');
    const readingScales = JSON.parse(topicPlanContainer.dataset.readingScales || '{}');
    const videoScales = JSON.parse(topicPlanContainer.dataset.videoScales || '{}');
    const splitEngagementTime = JSON.parse(topicPlanContainer.dataset.splitEngagementTime || 'false');

    function initializeData(courseMap, topicPlan) {
        const newTopicPlanData = {};
        courseMap.forEach(topic => {
            newTopicPlanData[topic.id] = topicPlan[topic.id] || [];
        });
        topicPlanData = newTopicPlanData;
    }

    fetchEngagementSchema()
        .then(schema => {
            engagementSchema = schema;
            initializeData(courseMap, initialTopicPlan);
            renderTopicPlan(topicPlanData, courseMap, accordionStates, readingScales, videoScales, splitEngagementTime);
            initializeEventListeners(topicPlanData, courseMap, engagementTypes, engagementSchema, readingScales, videoScales, splitEngagementTime, accordionStates);
        });
});
