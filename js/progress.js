import {
  ALL_CHAPTERS,
  ALL_IDS,
  CHAPTER_BY_ID,
  PART_1_CHAPTERS,
  PART_1_IDS,
  PART_2_CHAPTERS,
  PART_2_IDS,
  FRONTEND_LEVELS,
} from './curriculum.js';

export function isPart2Unlocked(state) {
  return PART_1_IDS.every((id) => Boolean(state?.chapters?.[id]?.completed));
}

export function getMissingPart1Chapters(state) {
  return PART_1_CHAPTERS.filter((chapter) => !state?.chapters?.[chapter.id]?.completed);
}

export function getPartStats(state, partNumber) {
  const chapters = partNumber === 1 ? PART_1_CHAPTERS : PART_2_CHAPTERS;
  const total = chapters.length;
  const done = chapters.filter((c) => Boolean(state?.chapters?.[c.id]?.completed)).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  if (partNumber === 1) {
    return {
      done,
      total,
      percent,
      missingChapters: getMissingPart1Chapters(state),
      unlocked: true,
    };
  }

  return {
    done,
    total,
    percent,
    missingChapters: [],
    unlocked: isPart2Unlocked(state),
  };
}

export function getOverallStats(state) {
  const total = ALL_IDS.length;
  const done = ALL_IDS.filter((id) => Boolean(state?.chapters?.[id]?.completed)).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return {
    done,
    total,
    percent,
    left: total - done,
  };
}

export function getNextChapter(state) {
  const nextPart1 = PART_1_CHAPTERS.find((c) => !state?.chapters?.[c.id]?.completed);
  if (nextPart1) return nextPart1;
  if (!isPart2Unlocked(state)) return null;
  return PART_2_CHAPTERS.find((c) => !state?.chapters?.[c.id]?.completed) ?? null;
}

export function computeXp(state) {
  return ALL_CHAPTERS.reduce((sum, chapter) => {
    return sum + (state?.chapters?.[chapter.id]?.completed ? chapter.xp : 0);
  }, 0);
}

export function getTrackLessonStats(state, chapterId) {
  const chapterState = state?.chapters?.[chapterId];
  const done = new Set(chapterState?.lessonsDone ?? []);
  return FRONTEND_LEVELS.map((level) => {
    const completed = chapterState?.completed
      ? level.total
      : Array.from({ length: level.total }, (_, index) => `${level.prefix}${index + 1}`)
        .filter((key) => done.has(key)).length;
    return {
      ...level,
      done: completed,
      percent: Math.round((completed / level.total) * 100),
    };
  });
}

export function getTrackLessonTotal(state, chapterId) {
  return getTrackLessonStats(state, chapterId).reduce((sum, level) => sum + level.done, 0);
}

export function toggleChapterCompletion(state, chapterId) {
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter) {
    return { state, changed: false, blocked: false };
  }

  if (chapter.part === 2 && !isPart2Unlocked(state)) {
    return { state, changed: false, blocked: true };
  }

  const nextState = structuredClone(state);
  const current = nextState.chapters[chapterId] ?? {
    completed: false,
    completedAt: null,
    lessonsDone: [],
  };
  const willComplete = !current.completed;

  nextState.chapters[chapterId] = {
    ...current,
    completed: willComplete,
    completedAt: willComplete ? new Date().toISOString() : null,
  };
  nextState.xp = computeXp(nextState);

  return { state: nextState, changed: true, blocked: false };
}

export function toggleLessonCompletion(state, chapterId, lessonId) {
  const chapter = CHAPTER_BY_ID[chapterId];
  const match = /^(?:(i|a)-)?(\d+)$/.exec(String(lessonId));
  if (!chapter || chapter.part !== 1 || !match) {
    return { state, changed: false };
  }

  const prefix = match[1] === 'i' ? 'i-' : match[1] === 'a' ? 'a-' : '';
  const level = FRONTEND_LEVELS.find((item) => item.prefix === prefix);
  const number = Number(match[2]);
  if (!level || number < 1 || number > level.total) return { state, changed: false };

  const nextState = structuredClone(state);
  const current = nextState.chapters[chapterId] ?? {
    completed: false,
    completedAt: null,
    lessonsDone: [],
  };
  const done = new Set(current.lessonsDone ?? []);
  const key = `${prefix}${number}`;
  if (done.has(key)) done.delete(key);
  else done.add(key);

  const lessonsDone = [...done].sort((a, b) => Number(a) - Number(b));
  const completed = FRONTEND_LEVELS.every((item) => {
    return Array.from({ length: item.total }, (_, index) => `${item.prefix}${index + 1}`)
      .every((lessonKey) => done.has(lessonKey));
  });
  nextState.chapters[chapterId] = {
    ...current,
    lessonsDone,
    completed,
    completedAt: completed ? (current.completedAt || new Date().toISOString()) : null,
  };
  nextState.xp = computeXp(nextState);
  return { state: nextState, changed: true };
}
