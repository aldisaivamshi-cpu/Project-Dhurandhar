const PROJECTS_KEY = 'dhurandhar.projectLinks.v1';

function readProjectLinks() {
  try {
    const stored = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '{}');
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch {
    return {};
  }
}

function writeProjectLinks(projects) {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

function isGitHubRepositoryUrl(rawValue) {
  try {
    const url = new URL(rawValue);
    const parts = url.pathname.split('/').filter(Boolean);
    return url.protocol === 'https:' && url.hostname === 'github.com' && parts.length === 2;
  } catch {
    return false;
  }
}

function showSavedProject(form, repoUrl, message) {
  const status = form.querySelector('[data-submission-status]');
  if (!status) return;
  status.replaceChildren(document.createTextNode(message));
  if (!repoUrl) return;
  const link = document.createElement('a');
  link.href = repoUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = ' Open saved repository';
  status.append(link);
}

const projectLinks = readProjectLinks();
document.querySelectorAll('[data-project-submit]').forEach((form) => {
  const id = form.dataset.projectId;
  const input = form.elements.repoUrl;
  const saved = projectLinks[id];
  if (typeof saved === 'string' && isGitHubRepositoryUrl(saved)) {
    input.value = saved;
    showSavedProject(form, saved, 'Saved on this device.');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const repoUrl = input.value.trim().replace(/\/$/, '');
    if (!isGitHubRepositoryUrl(repoUrl)) {
      input.setCustomValidity('Enter a repository URL like https://github.com/username/project.');
      input.reportValidity();
      input.setCustomValidity('');
      return;
    }

    projectLinks[id] = repoUrl;
    const savedSuccessfully = writeProjectLinks(projectLinks);
    showSavedProject(
      form,
      repoUrl,
      savedSuccessfully
        ? 'Project link saved on this device.'
        : 'This browser could not save the link. Copy it somewhere safe.'
    );
  });
});

const quizProgress = {};
document.querySelectorAll('[data-quiz]').forEach((form) => {
  const id = form.dataset.quizId;
  const result = form.querySelector('[data-quiz-result]');
  const answers = form.dataset.answers.split(',').map(Number);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    event.stopPropagation();
    let score = 0;
    answers.forEach((answer, index) => {
      const selected = form.querySelector(`input[name="${id}-q${index + 1}"]:checked`);
      if (Number(selected?.value) === answer) score += 1;
    });
    quizProgress[id] = score;
    result.textContent = score === answers.length
      ? `Great work: ${score}/${answers.length}. You are ready to continue.`
      : `You got ${score}/${answers.length}. Review the lessons and try again.`;
  });
});
