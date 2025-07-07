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

export function calculateVideoTime(duration, level, videoScales) {
    if (!duration || !level || !videoScales[level]) {
        return null;
    }
    const scale = videoScales[level];
    const time = Math.ceil(duration * scale);
    return time > 0 ? `${time} min` : null;
}

export function calculateReadingTime(wordCount, level, readingScales) {
    if (!wordCount || !level || !readingScales[level]) {
        return null;
    }
    const scale = readingScales[level];
    const time = Math.ceil(wordCount / scale);
    return time > 0 ? `${time} min` : null;
}
