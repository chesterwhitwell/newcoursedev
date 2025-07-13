/**
 * @file dnd.js
 * @description Handles drag-and-drop functionality for the topic plan.
 */

import { saveTopicPlan } from './api.js';

/**
 * Initializes the sortable functionality for the engagements list.
 * @param {HTMLElement} engagementsList - The container element for the engagements.
 * @param {object} topicPlanData - The topic plan data.
 */
export function initializeSortable(engagementsList, topicPlanData) {
    new Sortable(engagementsList, {
        group: 'engagements',
        animation: 150,
        ghostClass: 'bg-blue-100',
        onEnd: function (evt) {
            const itemEl = evt.item;
            const toTopicId = evt.to.closest('[data-topic-id]').dataset.topicId;
            const fromTopicId = evt.from.closest('[data-topic-id]').dataset.topicId;
            const engagementId = itemEl.dataset.engagementId;

            const engagement = topicPlanData[fromTopicId].find(eng => eng.id === engagementId);
            topicPlanData[fromTopicId] = topicPlanData[fromTopicId].filter(eng => eng.id !== engagementId);
            const newIndex = evt.newDraggableIndex;
            topicPlanData[toTopicId].splice(newIndex, 0, engagement);
            saveTopicPlan(topicPlanData);
        }
    });
}
