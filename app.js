// Demo progress only: localStorage can be edited by anyone, so verify on a server later.
const KEY = 'dhurandhar.progress';
const P1 = ['html', 'css', 'javascript', 'react'];
const P2 = ['python', 'fastapi', 'database', 'apis', 'authentication'];
const LOCKED = 'Go and complete the previous tasks in Part 1. Then you can continue with Part 2.';
const $$ = (s) => document.querySelectorAll(s);
let memory = [];

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v : []);
  } catch { return new Set(memory); }
};
const save = (set) => {
  memory = [...set];
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* storage blocked */ }
};
const say = (text) => {
  let box = document.querySelector('.toast');
  if (!box) {
    box = Object.assign(document.createElement('p'), { className: 'toast' });
    box.setAttribute('role', 'status');
    document.body.append(box);
  }
  box.textContent = text;
  clearTimeout(say.timer);
  say.timer = setTimeout(() => box.remove(), 5000);
};

function render() {
  const done = load();
  const open = P1.every((id) => done.has(id));
  const has = (id) => done.has(id) && (P1.includes(id) || open);
  const count = [...P1, ...P2].filter(has).length;
  $$('[data-part2]').forEach((el) => {
    el.classList.toggle('locked', !open);
    el.classList.toggle('unlocked', open);
  });
  $$('[data-done]').forEach((b) => {
    b.textContent = has(b.dataset.done) ? 'Completed (undo)' : 'Mark complete';
    b.setAttribute('aria-pressed', has(b.dataset.done));
  });
  $$('[data-skill]').forEach((li) => {
    const value = has(li.dataset.skill) ? 100 : 0;
    li.querySelector('span').textContent = `${value}%`;
    li.querySelector('progress').value = value;
  });
  const percent = Math.round((count / 9) * 100);
  $$('[data-overall]').forEach((el) => { el.value = percent; });
  $$('[data-text]').forEach((el) => {
    el.textContent = { percent: `Overall completion: ${percent}%`, done: `${count} / 9`, left: 9 - count }[el.dataset.text];
  });
  $$('[data-gate]').forEach((el) => { el.hidden = open; });
  $$('[data-content]').forEach((el) => { el.hidden = !open; });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-part2], [data-href], [data-done]');
  if (!el) return;
  if (el.matches('.locked')) { e.preventDefault(); say(LOCKED); return; }
  if (el.dataset.done) {
    const done = load();
    if (!done.delete(el.dataset.done)) done.add(el.dataset.done);
    save(done);
    render();
  } else if (el.dataset.href) location.href = el.dataset.href;
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const { password, confirm_password: again } = e.target.elements;
  say(again && again.value !== password.value ? 'Passwords do not match.' : 'Demo only: accounts arrive with the backend.');
});
addEventListener('pageshow', render);
addEventListener('storage', render);
render();
