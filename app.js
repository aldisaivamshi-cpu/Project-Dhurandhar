import { PART_2_IDS } from './js/curriculum.js?v=lessonprogress2';
import { isPart2Unlocked, toggleChapterCompletion, toggleLessonCompletion, getTrackLessonStats } from './js/progress.js?v=lessonprogress2';
import { loadProgress, saveProgress } from './js/storage.js?v=lessonprogress2';
import {
  handleLockedMissionClick,
  initMobileMenus,
  renderAll,
  showToast,
} from './js/ui.js?v=lessonprogress2';

const PART_2_SET = new Set(PART_2_IDS);

let currentState = null;

function syncAndRender(showStorageWarning = false) {
  const { state, storageAvailable } = loadProgress();
  currentState = state;
  renderAll(currentState);
  if (showStorageWarning && !storageAvailable) {
    showToast('Storage unavailable (private mode): progress is session-only.');
  }
}

document.addEventListener('click', (e) => {
  const lessonBtn = e.target.closest('[data-lesson-done]');
  if (lessonBtn) {
    const main = lessonBtn.closest('main.lesson');
    const { state } = loadProgress();
    const result = toggleLessonCompletion(state, main?.dataset.chapterId, lessonBtn.dataset.lessonDone);
    if (result.changed) {
      const saved = saveProgress(result.state);
      currentState = saved.state;
      renderAll(currentState);
      const chapter = currentState.chapters[main.dataset.chapterId];
      const level = getTrackLessonStats(currentState, main.dataset.chapterId)
        .find((item) => item.id === (main.dataset.courseLevel || 'foundation'));
      showToast(chapter.completed
        ? 'All three levels complete! This Frontend track is complete.'
        : `${level.title} progress saved: ${level.done}/${level.total} lessons.`);
    }
    return;
  }

  const doneBtn = e.target.closest('[data-done]');
  if (doneBtn) {
    const id = doneBtn.dataset.done;
    const { state } = loadProgress();
    const result = toggleChapterCompletion(state, id);
    if (result.blocked) {
      handleLockedMissionClick(state, id);
      renderAll(state);
      return;
    }
    if (result.changed) {
      const saved = saveProgress(result.state);
      currentState = saved.state;
      renderAll(currentState);
      if (PART_2_SET.size > 0 && isPart2Unlocked(currentState) && !isPart2Unlocked(state)) {
        showToast('All Part 1 chapters complete! Part 2 Backend Missions unlocked.');
      }
    }
    return;
  }

  const chapterLink = e.target.closest('[data-chapter-link]');
  if (chapterLink) {
    const id = chapterLink.dataset.chapterLink;
    const { state } = loadProgress();
    if (handleLockedMissionClick(state, id)) {
      e.preventDefault();
    }
    return;
  }

  const hrefBtn = e.target.closest('[data-href]');
  if (hrefBtn && hrefBtn.dataset.href) {
    location.href = hrefBtn.dataset.href;
  }
});

document.addEventListener('submit', (e) => {
  if (!e.target.matches('.login-form, .signup-form')) return;
  e.preventDefault();
  const { password, confirm_password: again } = e.target.elements;
  showToast(
    again && again.value !== password.value
      ? 'Passwords do not match.'
      : 'Demo only: accounts arrive with the backend.'
  );
});

window.addEventListener('pageshow', () => syncAndRender(false));
window.addEventListener('storage', () => syncAndRender(false));

initMobileMenus();
syncAndRender(true);
