import {
  ALL_CHAPTERS,
  ALL_IDS,
  CHAPTER_BY_ID,
  PART_1_CHAPTERS,
  PART_1_IDS,
  PART_2_CHAPTERS,
  PART_2_IDS,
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
  if (!chapter || chapter.part !== 1 || !/^\d+$/.test(String(lessonId))) {
    return { state, changed: false };
  }

  const number = Number(lessonId);
  if (number < 1 || number > 14) return { state, changed: false };

  const nextState = structuredClone(state);
  const current = nextState.chapters[chapterId] ?? {
    completed: false,
    completedAt: null,
    lessonsDone: [],
  };
  const done = new Set(current.lessonsDone ?? []);
  if (current.completed && done.size === 0) {
    for (let index = 1; index <= 14; index += 1) done.add(String(index));
  }
  const key = String(number);
  if (done.has(key)) done.delete(key);
  else done.add(key);

  const lessonsDone = [...done].sort((a, b) => Number(a) - Number(b));
  const completed = lessonsDone.length === 14;
  nextState.chapters[chapterId] = {
    ...current,
    lessonsDone,
    completed,
    completedAt: completed ? (current.completedAt || new Date().toISOString()) : null,
  };
  nextState.xp = computeXp(nextState);
  return { state: nextState, changed: true };
}
