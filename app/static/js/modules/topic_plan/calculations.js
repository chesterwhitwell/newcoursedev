/**
 * @file calculations.js
 * @description Handles calculations for the topic plan.
 */

/**
 * Gets the engagement time for a given engagement.
 * @param {object} engagement - The engagement object.
 * @param {object} readingScales - The scales for calculating reading time.
 * @param {object} videoScales - The scales for calculating video time.
 * @returns {number} The calculated engagement time in minutes.
 */
export function getEngagementTime(engagement, readingScales, videoScales) {
    if (engagement.type === 'Readings') {
        if (!engagement.word_count || !engagement.level || !readingScales[engagement.level]) {
            return 0;
        }
        return Math.ceil(engagement.word_count / readingScales[engagement.level]);
    }
    if (engagement.type === 'Videos') {
        if (!engagement.duration || !engagement.level || !videoScales[engagement.level]) {
            return 0;
        }
        return Math.ceil(engagement.duration * videoScales[engagement.level]);
    }
    return 0;
}

/**
 * Calculates the time for a video engagement.
 * @param {number} duration - The duration of the video in minutes.
 * @param {string} level - The level of the video.
 * @param {object} videoScales - The scales for calculating video time.
 * @returns {string|null} The calculated time as a string, or null if inputs are invalid.
 */
export function calculateVideoTime(duration, level, videoScales) {
    if (!duration || !level || !videoScales[level]) {
        return null;
    }
    const scale = videoScales[level];
    const time = Math.ceil(duration * scale);
    return time > 0 ? `${time} min` : null;
}

/**
 * Calculates the time for a reading engagement.
 * @param {number} wordCount - The word count of the reading.
 * @param {string} level - The level of the reading.
 * @param {object} readingScales - The scales for calculating reading time.
 * @returns {string|null} The calculated time as a string, or null if inputs are invalid.
 */
export function calculateReadingTime(wordCount, level, readingScales) {
    if (!wordCount || !level || !readingScales[level]) {
        return null;
    }
    const scale = readingScales[level];
    const time = Math.ceil(wordCount / scale);
    return time > 0 ? `${time} min` : null;
}
