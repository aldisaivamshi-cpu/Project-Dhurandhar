export const PART_1_CHAPTERS = [
  { id: 'html', title: 'HTML5', url: 'learn-html.html', part: 1, xp: 100 },
  { id: 'css', title: 'CSS3', url: 'learn-css.html', part: 1, xp: 100 },
  { id: 'javascript', title: 'JavaScript', url: 'learn-javascript.html', part: 1, xp: 100 },
  { id: 'react', title: 'React', url: 'learn-react.html', part: 1, xp: 100 },
];

export const PART_2_CHAPTERS = [
  { id: 'python', title: 'Python', url: 'learn-python.html', part: 2, xp: 120 },
  { id: 'fastapi', title: 'FastAPI', url: 'learn-fastapi.html', part: 2, xp: 120 },
  { id: 'database', title: 'Database', url: 'learn-database.html', part: 2, xp: 120 },
  { id: 'apis', title: 'REST APIs', url: 'learn-apis.html', part: 2, xp: 120 },
  { id: 'authentication', title: 'Authentication', url: 'learn-authentication.html', part: 2, xp: 120 },
];

export const FRONTEND_LEVELS = [
  { id: 'foundation', title: 'Foundation', prefix: '', total: 14 },
  { id: 'intermediate', title: 'Intermediate', prefix: 'i-', total: 8 },
  { id: 'advanced', title: 'Advanced', prefix: 'a-', total: 8 },
];

export const FRONTEND_LESSONS_PER_TRACK = FRONTEND_LEVELS.reduce((sum, level) => sum + level.total, 0);

export const ALL_CHAPTERS = [...PART_1_CHAPTERS, ...PART_2_CHAPTERS];
export const PART_1_IDS = PART_1_CHAPTERS.map((c) => c.id);
export const PART_2_IDS = PART_2_CHAPTERS.map((c) => c.id);
export const ALL_IDS = ALL_CHAPTERS.map((c) => c.id);

export const CHAPTER_BY_ID = Object.fromEntries(
  ALL_CHAPTERS.map((chapter) => [chapter.id, chapter])
);

export function getChapter(id) {
  return CHAPTER_BY_ID[id] ?? null;
}

export function getAdjacentChapters(id) {
  const index = ALL_CHAPTERS.findIndex((chapter) => chapter.id === id);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_CHAPTERS[index - 1] : null,
    next: index < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[index + 1] : null,
  };
}
