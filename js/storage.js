import { ALL_IDS, FRONTEND_LEVELS } from './curriculum.js';

// Demo progress only: localStorage can be edited by anyone; server-side verification
// will be enforced when the FastAPI + PostgreSQL backend is added.
export const STORAGE_KEY = 'dhurandhar.progress.v2';
export const LEGACY_KEY = 'dhurandhar.progress';

const VALID_ID_SET = new Set(ALL_IDS);

let memoryState = null;

export function createDefaultState() {
  const chapters = {};
  for (const id of ALL_IDS) {
    chapters[id] = { completed: false, completedAt: null, lessonsDone: [] };
  }
  return {
    schemaVersion: 2,
    updatedAt: new Date().toISOString(),
    chapters,
    quizScores: {},
    xp: 0,
  };
}

export function sanitizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  if (typeof raw.updatedAt === 'string' && raw.updatedAt.trim()) {
    base.updatedAt = raw.updatedAt;
  }

  if (raw.chapters && typeof raw.chapters === 'object' && !Array.isArray(raw.chapters)) {
    for (const id of ALL_IDS) {
      const entry = raw.chapters[id];
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const lessonsDone = Array.isArray(entry.lessonsDone)
          ? [...new Set(entry.lessonsDone.filter((item) => typeof item === 'string' && /^(?:[1-9]|1[0-4]|i-[1-8]|a-[1-8])$/.test(item)))]
          : [];
        if (['html', 'css', 'javascript', 'react'].includes(id)) {
          if (Boolean(entry.completed) && lessonsDone.length === 0) {
            lessonsDone.push(...Array.from({ length: 14 }, (_, index) => String(index + 1)));
          }
          const done = new Set(lessonsDone);
          const allDone = FRONTEND_LEVELS.every((level) => {
            return Array.from({ length: level.total }, (_, index) => `${level.prefix}${index + 1}`)
              .every((key) => done.has(key));
          });
          base.chapters[id] = {
            completed: allDone,
            completedAt: allDone && typeof entry.completedAt === 'string' ? entry.completedAt : null,
            lessonsDone,
          };
        } else {
          base.chapters[id] = {
            completed: Boolean(entry.completed),
            completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null,
            lessonsDone,
          };
        }
      }
    }
  }

  if (raw.quizScores && typeof raw.quizScores === 'object' && !Array.isArray(raw.quizScores)) {
    base.quizScores = { ...raw.quizScores };
  }

  if (typeof raw.xp === 'number' && Number.isFinite(raw.xp) && raw.xp >= 0) {
    base.xp = raw.xp;
  }

  return base;
}

function migrateLegacyArray(legacyArray) {
  const migrated = createDefaultState();
  for (const item of legacyArray) {
    if (typeof item === 'string' && VALID_ID_SET.has(item)) {
      const isFrontend = ['html', 'css', 'javascript', 'react'].includes(item);
      migrated.chapters[item] = {
        completed: !isFrontend,
        completedAt: null,
        lessonsDone: isFrontend ? Array.from({ length: 14 }, (_, index) => String(index + 1)) : [],
      };
    }
  }
  return migrated;
}

export function loadProgress() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2 !== null) {
      try {
        const parsed = JSON.parse(rawV2);
        const sanitized = sanitizeState(parsed);
        memoryState = sanitized;
        return { state: sanitized, storageAvailable: true, migrated: false };
      } catch {
        const fallback = createDefaultState();
        memoryState = fallback;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        } catch {
          /* ignore */
        }
        return { state: fallback, storageAvailable: true, migrated: false };
      }
    }

    const rawLegacy = localStorage.getItem(LEGACY_KEY);
    if (rawLegacy !== null) {
      try {
        const parsedLegacy = JSON.parse(rawLegacy);
        if (Array.isArray(parsedLegacy)) {
          const migrated = migrateLegacyArray(parsedLegacy);
          memoryState = migrated;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return { state: migrated, storageAvailable: true, migrated: true };
        }
      } catch {
        /* corrupt legacy payload; fall through to default */
      }
    }

    const fresh = createDefaultState();
    memoryState = fresh;
    return { state: fresh, storageAvailable: true, migrated: false };
  } catch {
    if (!memoryState) {
      memoryState = createDefaultState();
    }
    return { state: sanitizeState(memoryState), storageAvailable: false, migrated: false };
  }
}

export function saveProgress(state) {
  const clean = sanitizeState(state);
  clean.updatedAt = new Date().toISOString();
  memoryState = clean;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    return { ok: true, state: clean };
  } catch {
    return { ok: false, state: clean };
  }
}
