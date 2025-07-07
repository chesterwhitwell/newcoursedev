/**
 * @file topic_plan.js
 * @description Main entry point for the topic plan page.
 */

import { fetchEngagementSchema } from './modules/topic_plan/api.js';
import { renderTopicPlan } from './modules/topic_plan/ui.js';
import { initializeEventListeners } from './modules/topic_plan/events.js';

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

    /**
     * Initializes the topic plan data.
     * @param {Array} courseMap - The course map data.
     * @param {object} topicPlan - The initial topic plan data.
     */
    function initializeData(courseMap, topicPlan) {
        const newTopicPlanData = {};
        courseMap.forEach(topic => {
            newTopicPlanData[topic.id] = topicPlan[topic.id] || [];
        });
        topicPlanData = newTopicPlanData;
    }

    // Fetch the engagement schema, then initialize the page
    fetchEngagementSchema()
        .then(schema => {
            engagementSchema = schema;
            initializeData(courseMap, initialTopicPlan);
            renderTopicPlan(topicPlanData, courseMap, accordionStates, readingScales, videoScales, splitEngagementTime);
            initializeEventListeners(topicPlanData, courseMap, engagementTypes, engagementSchema, readingScales, videoScales, splitEngagementTime, accordionStates);
        });
});
