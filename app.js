// Demo progress only: localStorage can be edited by anyone, so verify on a server later.
const KEY = 'dhurandhar.progress';
const IDS = ['html', 'css', 'javascript', 'react', 'python', 'fastapi', 'database', 'apis', 'authentication'];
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
  const has = (id) => done.has(id);
  const count = IDS.filter(has).length;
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
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-href], [data-done]');
  if (!el) return;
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

// Three-dot menu (shown only on small screens by responsive.css)
$$('nav').forEach((nav) => {
  const toggle = Object.assign(document.createElement('button'), { type: 'button', className: 'menu-toggle', textContent: '⋮' });
  toggle.setAttribute('aria-label', 'Menu');
  const set = (open) => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
  set(false);
  toggle.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  nav.classList.add('has-menu');
  nav.firstElementChild.after(toggle);
});
