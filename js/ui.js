import { ALL_CHAPTERS, CHAPTER_BY_ID, getAdjacentChapters, PART_1_CHAPTERS, PART_2_IDS, FRONTEND_LEVELS, FRONTEND_LESSONS_PER_TRACK } from './curriculum.js?v=courselevels1';
import {
  getMissingPart1Chapters,
  getNextChapter,
  getOverallStats,
  getPartStats,
  isPart2Unlocked,
  getTrackLessonStats,
  getTrackLessonTotal,
} from './progress.js?v=courselevels1';

const $$ = (selector, root = document) => root.querySelectorAll(selector);
const PART_1_IDS_FOR_PROGRESS = new Set(PART_1_CHAPTERS.map((chapter) => chapter.id));

let toastTimer = null;

export function showToast(text) {
  let box = document.querySelector('.toast');
  if (!box) {
    box = document.createElement('p');
    box.className = 'toast';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.append(box);
  }
  box.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    box?.remove();
  }, 5000);
}

export function initMobileMenus() {
  $$('nav').forEach((nav) => {
    if (nav.dataset.menuInit === 'true' || !nav.firstElementChild) return;
    nav.dataset.menuInit = 'true';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'menu-toggle';
    toggle.textContent = '⋮';
    toggle.setAttribute('aria-label', 'Menu');

    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    setOpen(false);
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!nav.classList.contains('open'));
    });

    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });

    nav.classList.add('has-menu');
    nav.firstElementChild.after(toggle);
  });
}

function renderHome(state) {
  const part1 = getPartStats(state, 1);
  const part2 = getPartStats(state, 2);

  const p1Badge = document.querySelector('[data-part1-badge]');
  if (p1Badge) {
    p1Badge.textContent =
      part1.done === part1.total
        ? 'COMPLETED · 4/4'
        : `OPEN ACCESS · ${part1.done}/${part1.total} DONE`;
    p1Badge.classList.toggle('badge-unlocked', part1.done === part1.total);
  }

  const p2Card = document.querySelector('.mission .part2');
  const p2Badge = document.querySelector('[data-part2-badge]');
  const p2Cta = document.querySelector('[data-part2-cta]');

  if (p2Card) {
    p2Card.classList.toggle('is-locked', !part2.unlocked);
  }
  if (p2Badge) {
    p2Badge.textContent = part2.unlocked
      ? `UNLOCKED · ${part2.done}/${part2.total} DONE`
      : `LOCKED · ${part1.done}/${part1.total} FRONTEND DONE`;
    p2Badge.classList.toggle('badge-locked', !part2.unlocked);
    p2Badge.classList.toggle('badge-unlocked', part2.unlocked);
  }
  if (p2Cta) {
    if (part2.unlocked) {
      p2Cta.textContent = 'Start Part 2';
      p2Cta.setAttribute('href', 'mission.html#backend');
    } else {
      p2Cta.textContent = 'Locked — Complete Part 1';
      p2Cta.setAttribute('href', 'mission.html#frontend');
    }
  }
}

function renderMission(state) {
  const part1 = getPartStats(state, 1);
  const part2 = getPartStats(state, 2);
  const overall = getOverallStats(state);
  const missing = getMissingPart1Chapters(state);

  const p1Status = document.querySelector('[data-part1-status]');
  if (p1Status) {
    p1Status.textContent = `${part1.done} / ${part1.total} completed`;
  }

  const backendSection = document.getElementById('backend');
  const p2Status = document.querySelector('[data-part2-status]');
  const lockBanner = document.querySelector('[data-part2-lock-banner]');

  if (backendSection) {
    backendSection.classList.toggle('is-locked', !part2.unlocked);
  }

  if (p2Status) {
    if (part2.unlocked) {
      p2Status.textContent = `Part 2 Unlocked · ${part2.done} / ${part2.total} completed`;
      p2Status.className = 'status-pill status-unlocked';
    } else {
      p2Status.textContent = `Locked · ${part1.done} / ${part1.total} Part 1 completed to unlock`;
      p2Status.className = 'status-pill status-locked';
    }
  }

  if (lockBanner) {
    if (part2.unlocked) {
      lockBanner.hidden = true;
      lockBanner.innerHTML = '';
    } else {
      lockBanner.hidden = false;
      const missingLinks = missing
        .map((c) => `<a href="${c.url}">${c.title}</a>`)
        .join(', ');
      const next = getNextChapter(state);
      lockBanner.innerHTML = `
        <strong>Backend Locked:</strong> Complete all 4 Part 1 chapters to unlock Part 2.
        Remaining: ${missingLinks}.
        ${next ? `<a class="lock-inline-cta" href="${next.url}">Continue ${next.title} →</a>` : ''}
      `;
    }
  }

  // Mark individual chapter cards on mission.html
  ALL_CHAPTERS.forEach((chapter) => {
    const card = document.querySelector(`[data-chapter-link="${chapter.id}"]`);
    if (!card) return;
    const isDone = Boolean(state.chapters[chapter.id]?.completed);
    card.classList.toggle('is-completed', isDone);

    if (chapter.part === 2) {
      if (!part2.unlocked) {
        card.setAttribute('aria-disabled', 'true');
        card.classList.add('is-locked-item');
      } else {
        card.removeAttribute('aria-disabled');
        card.classList.remove('is-locked-item');
      }
    }
  });

  // Update mission.html progress card text & breakdown
  const missionPct = document.querySelector('[data-mission-percent]');
  if (missionPct) {
    missionPct.textContent = `Overall completion: ${overall.percent}% (${overall.done} / ${overall.total})`;
  }
  const missionBreakdown = document.querySelector('[data-mission-breakdown]');
  if (missionBreakdown) {
    missionBreakdown.textContent = `Part 1: ${part1.done}/${part1.total} · Part 2: ${part2.unlocked ? `${part2.done}/${part2.total}` : 'Locked'}`;
  }
}

function renderMyProgress(state) {
  const part1 = getPartStats(state, 1);
  const part2 = getPartStats(state, 2);
  const overall = getOverallStats(state);
  const next = getNextChapter(state);

  $$('[data-skill]').forEach((li) => {
    const id = li.dataset.skill;
    const isFrontend = PART_1_IDS_FOR_PROGRESS.has(id);
    const levels = isFrontend ? getTrackLessonStats(state, id) : [];
    const completedLessons = isFrontend ? getTrackLessonTotal(state, id) : 0;
    const value = isFrontend
      ? Math.round((completedLessons / FRONTEND_LESSONS_PER_TRACK) * 100)
      : state.chapters[id]?.completed ? 100 : 0;
    const span = li.querySelector('span');
    const prog = li.querySelector('[data-track-progress]') || li.querySelector('progress');
    if (span) span.textContent = isFrontend
      ? `${completedLessons} / ${FRONTEND_LESSONS_PER_TRACK} lessons · ${value}%`
      : `${value}%`;
    if (prog) prog.value = value;
    levels.forEach((level) => {
      const levelProgress = li.querySelector(`[data-track-level="${level.id}"]`);
      const levelText = li.querySelector(`[data-track-level-text="${level.id}"]`);
      if (levelProgress) levelProgress.value = level.percent;
      if (levelText) levelText.textContent = `${level.title}: ${level.done}/${level.total} (${level.percent}%)`;
    });
  });

  const frontendTrackIds = PART_1_CHAPTERS.map((chapter) => chapter.id);
  const frontendDone = frontendTrackIds.reduce((sum, id) => {
    return sum + getTrackLessonTotal(state, id);
  }, 0);
  const frontendTotal = frontendTrackIds.length * FRONTEND_LESSONS_PER_TRACK;
  const frontendPercent = Math.round((frontendDone / frontendTotal) * 100);
  const overallProgress = document.querySelector('[data-lesson-overall]');
  const overallLabel = document.querySelector('[data-lesson-percent]');
  if (overallProgress) overallProgress.value = frontendPercent;
  if (overallLabel) overallLabel.textContent = `Frontend lessons: ${frontendDone} / ${frontendTotal} (${frontendPercent}%)`;
  const doneText = document.querySelector('[data-lesson-count-done]');
  const leftText = document.querySelector('[data-lesson-count-left]');
  if (doneText) doneText.textContent = `${frontendDone} / ${frontendTotal}`;
  if (leftText) leftText.textContent = String(frontendTotal - frontendDone);
  const frontendContinue = document.querySelector('[data-frontend-continue]');
  if (frontendContinue) {
    const nextTrack = PART_1_CHAPTERS.find((chapter) => {
      return getTrackLessonTotal(state, chapter.id) < FRONTEND_LESSONS_PER_TRACK;
    });
    if (nextTrack) {
      const levels = getTrackLessonStats(state, nextTrack.id);
      const level = levels.find((item) => item.done < item.total);
      const completed = new Set(state.chapters[nextTrack.id]?.lessonsDone ?? []);
      const lesson = Array.from({ length: level.total }, (_, index) => `${level.prefix}${index + 1}`)
        .find((key) => !completed.has(key)) ?? `${level.prefix}1`;
      const url = level.id === 'foundation'
        ? nextTrack.url
        : `learn-${nextTrack.id}-${level.id}.html`;
      frontendContinue.href = `${url}#topic-${nextTrack.id}-${lesson}`;
      frontendContinue.textContent = `Continue ${nextTrack.title.replace(/\d+$/, '').trim()} · ${level.title} ${lesson.replace(/^[ia]-/, '')}`;
    } else {
      frontendContinue.href = 'mission.html#frontend';
      frontendContinue.textContent = 'Frontend complete';
    }
  }

  const p1Summary = document.querySelector('[data-part1-summary]');
  if (p1Summary) {
    p1Summary.textContent = `${part1.done} / ${part1.total} (${part1.percent}%)`;
  }

  const p2Article = document.querySelector('[data-backend-progress-card]');
  const p2Summary = document.querySelector('[data-part2-summary]');
  const p2Notice = document.querySelector('[data-backend-locked-notice]');
  const p2Cta = document.querySelector('[data-backend-cta]');

  if (p2Article) {
    p2Article.classList.toggle('is-locked', !part2.unlocked);
  }
  if (p2Summary) {
    p2Summary.textContent = part2.unlocked
      ? `${part2.done} / ${part2.total} (${part2.percent}%)`
      : `Locked (0 / ${part2.total} → ${part1.done} / ${part1.total} Part 1)`;
  }
  if (p2Notice) {
    p2Notice.hidden = part2.unlocked;
  }
  if (p2Cta) {
    if (part2.unlocked) {
      p2Cta.textContent = part2.done > 0 ? 'Continue Backend' : 'Start Backend';
      p2Cta.setAttribute('href', next && next.part === 2 ? next.url : 'mission.html#backend');
    } else {
      const nextPart1 = getNextChapter(state);
      p2Cta.textContent = nextPart1
        ? `Continue Part 1: ${nextPart1.title}`
        : 'Go to Part 1';
      p2Cta.setAttribute('href', nextPart1 ? nextPart1.url : 'mission.html#frontend');
    }
  }
}

function renderLesson(state) {
  const main = document.querySelector('main.lesson');
  if (!main) return;

  const doneBtn = main.querySelector('[data-done]');
  const chapterId = doneBtn?.dataset.done || main.dataset.chapterId;
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter) return;

  const unlocked = chapter.part === 1 || isPart2Unlocked(state);

  // Wrap original lesson content once so we can hide/show cleanly without losing DOM
  let contentWrap = main.querySelector('[data-lesson-content]');
  if (!contentWrap) {
    contentWrap = document.createElement('div');
    contentWrap.setAttribute('data-lesson-content', '');
    while (main.firstChild) {
      contentWrap.appendChild(main.firstChild);
    }
    main.appendChild(contentWrap);
  }

  let lockGate = main.querySelector('[data-lesson-lock-gate]');

  if (!unlocked) {
    contentWrap.hidden = true;
    if (!lockGate) {
      lockGate = document.createElement('section');
      lockGate.className = 'part2-lock-gate';
      lockGate.setAttribute('data-lesson-lock-gate', '');
      main.appendChild(lockGate);
    }

    const part1 = getPartStats(state, 1);
    const missing = getMissingPart1Chapters(state);
    const listHtml = missing
      .map(
        (item) =>
          `<li><a href="${item.url}">Complete ${item.title} →</a></li>`
      )
      .join('');

    lockGate.hidden = false;
    lockGate.innerHTML = `
      <span class="lock-badge">PART 2 LOCKED</span>
      <h1>${chapter.title} is Locked</h1>
      <p>Complete all 4 Part 1 (Frontend) chapters to unlock Part 2 backend missions. Progress: <strong>${part1.done} / ${part1.total}</strong> completed.</p>
      <div class="lock-missing">
        <h2>Remaining Part 1 Chapters</h2>
        <ul>${listHtml}</ul>
      </div>
      <div class="lock-actions">
        <a class="btn" href="mission.html#frontend">Go to Mission Dashboard</a>
      </div>
    `;
    return;
  }

  // Unlocked: show lesson content, remove/hide lock gate
  contentWrap.hidden = false;
  if (lockGate) {
    lockGate.hidden = true;
  }

  // Add Previous / Next chapter navigation if not already present
  if (!contentWrap.querySelector('.lesson-nav')) {
    const { prev, next } = getAdjacentChapters(chapterId);
    const navEl = document.createElement('nav');
    navEl.className = 'lesson-nav';
    navEl.setAttribute('aria-label', 'Chapter navigation');

    const prevHtml = prev
      ? `<a class="lesson-nav-link" href="${prev.url}">← Previous: ${prev.title}</a>`
      : '<span></span>';

    let nextHtml = '<span></span>';
    if (next) {
      const nextBlocked = next.part === 2 && !isPart2Unlocked(state);
      nextHtml = nextBlocked
        ? `<span class="lesson-nav-locked" data-next-chapter-link>Next: ${next.title} (Unlocks after Part 1)</span>`
        : `<a class="lesson-nav-link" data-next-chapter-link href="${next.url}">Next: ${next.title} →</a>`;
    }

    navEl.innerHTML = `${prevHtml}${nextHtml}`;
    contentWrap.appendChild(navEl);
  } else {
    const { next } = getAdjacentChapters(chapterId);
    const nextSlot = contentWrap.querySelector('[data-next-chapter-link]');
    if (next && nextSlot) {
      const nextBlocked = next.part === 2 && !isPart2Unlocked(state);
      if (nextBlocked && nextSlot.tagName === 'A') {
        const span = document.createElement('span');
        span.className = 'lesson-nav-locked';
        span.setAttribute('data-next-chapter-link', '');
        span.textContent = `Next: ${next.title} (Unlocks after Part 1)`;
        nextSlot.replaceWith(span);
      } else if (!nextBlocked && nextSlot.tagName !== 'A') {
        const a = document.createElement('a');
        a.className = 'lesson-nav-link';
        a.setAttribute('data-next-chapter-link', '');
        a.href = next.url;
        a.textContent = `Next: ${next.title} →`;
        nextSlot.replaceWith(a);
      }
    }
  }
}

export function renderAll(state) {
  const overall = getOverallStats(state);

  // [data-done] buttons
  $$('[data-done]').forEach((btn) => {
    const id = btn.dataset.done;
    const isDone = Boolean(state.chapters[id]?.completed);
    btn.textContent = isDone ? 'Completed (undo)' : 'Mark complete';
    btn.setAttribute('aria-pressed', String(isDone));
  });

  $$('[data-lesson-done]').forEach((btn) => {
    const main = btn.closest('main.lesson');
    const chapter = state.chapters[main?.dataset.chapterId];
    const completed = chapter?.completed
      || new Set(chapter?.lessonsDone ?? []).has(btn.dataset.lessonDone);
    btn.textContent = completed ? 'Lesson complete · Undo' : 'Mark lesson complete';
    btn.setAttribute('aria-pressed', String(Boolean(completed)));
  });

  const lessonMain = document.querySelector('main.lesson[data-chapter-id]');
  if (lessonMain && PART_1_IDS_FOR_PROGRESS.has(lessonMain.dataset.chapterId)) {
    const level = getTrackLessonStats(state, lessonMain.dataset.chapterId)
      .find((item) => item.id === (lessonMain.dataset.courseLevel || 'foundation'));
    const summary = lessonMain.querySelector('[data-track-summary]');
    if (summary) {
      summary.textContent = `${level.done} of ${level.total} ${level.title} lessons complete. Mark each lesson complete as you finish it; quizzes and projects are optional.`;
    }
  }

  // [data-overall] progress elements
  $$('[data-overall]').forEach((el) => {
    el.value = overall.percent;
  });

  // [data-text] summary labels
  $$('[data-text]').forEach((el) => {
    const map = {
      percent: `Overall completion: ${overall.percent}%`,
      done: `${overall.done} / ${overall.total}`,
      left: String(overall.left),
    };
    if (map[el.dataset.text] !== undefined) {
      el.textContent = map[el.dataset.text];
    }
  });

  renderHome(state);
  renderMission(state);
  renderMyProgress(state);
  renderLesson(state);
}

export function handleLockedMissionClick(state, chapterId) {
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter || chapter.part !== 2 || isPart2Unlocked(state)) return false;
  const missingNames = getMissingPart1Chapters(state)
    .map((c) => c.title)
    .join(', ');
  showToast(`Part 2 locked. Complete Part 1 first (${missingNames}).`);
  return true;
}
