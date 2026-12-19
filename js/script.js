'use strict';

/* Dayflow — Vanilla JavaScript only. All user data stays in this browser. */
const STORAGE_KEYS = {
  tasks: 'dayflow.tasks.v1',
  links: 'dayflow.links.v1',
  name: 'dayflow.name.v1',
  theme: 'dayflow.theme.v1'
};

const DEFAULT_LINKS = [
  { id: 'google', name: 'Google', url: 'https://www.google.com', mark: 'G', tint: '#f0efff', color: '#7165ce' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', mark: '▶', tint: '#fff0f1', color: '#e56e7b' },
  { id: 'github', name: 'GitHub', url: 'https://github.com', mark: 'GH', tint: '#eff0f5', color: '#41445b' },
  { id: 'notion', name: 'Notion', url: 'https://www.notion.so', mark: 'N', tint: '#f1f0ed', color: '#454545' },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com', mark: 'M', tint: '#fff1eb', color: '#df765f' },
  { id: 'drive', name: 'Drive', url: 'https://drive.google.com', mark: 'D', tint: '#edf7f1', color: '#4b9a78' }
];

const $ = (selector) => document.querySelector(selector);
const safeRead = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.warn(`Could not read ${key} from Local Storage:`, error);
    return fallback;
  }
};
const safeWrite = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to Local Storage:`, error);
    showToast('Could not save data. Please check your browser storage.');
    return false;
  }
};
const makeId = () => (window.crypto && crypto.randomUUID)
  ? crypto.randomUUID()
  : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

let tasks = safeRead(STORAGE_KEYS.tasks, []);
let links = safeRead(STORAGE_KEYS.links, null);
let displayName = safeRead(STORAGE_KEYS.name, 'friend');
let isDarkMode = safeRead(STORAGE_KEYS.theme, false);
let toastTimeout;

if (!Array.isArray(tasks)) tasks = [];
if (!Array.isArray(links)) {
  links = DEFAULT_LINKS.map((link) => ({ ...link }));
  safeWrite(STORAGE_KEYS.links, links);
}
if (typeof displayName !== 'string' || !displayName.trim()) displayName = 'friend';

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

// Greeting, current time, and date.
function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  let greeting = 'Good evening';
  if (hour >= 4 && hour < 11) greeting = 'Good morning';
  else if (hour >= 11 && hour < 15) greeting = 'Good afternoon';
  else if (hour >= 15 && hour < 18) greeting = 'Good afternoon';

  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', hour12: false
  }).format(now);
  const seconds = new Intl.DateTimeFormat('en-GB', {
    second: '2-digit', hour12: false
  }).format(now);
  $('#digital-clock').innerHTML = `${time}<span>:${seconds}</span>`;
  $('#full-date').textContent = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(now);
  $('#topbar-date').textContent = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short'
  }).format(now);
  $('#greeting-title').firstChild.textContent = `${greeting}, `;
}

function renderName() {
  $('#greeting-name').textContent = displayName;
  $('#avatar-initials').textContent = displayName.trim().charAt(0).toUpperCase() || 'B';
}

// Custom name challenge.
const nameDialog = $('#name-dialog');
function openNameDialog() {
  $('#name-input').value = displayName;
  nameDialog.showModal();
  $('#name-input').focus();
}
function closeNameDialog() { nameDialog.close(); }
$('#edit-name-button').addEventListener('click', openNameDialog);
$('#close-name-dialog').addEventListener('click', closeNameDialog);
$('#cancel-name').addEventListener('click', closeNameDialog);
$('#name-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const nextName = $('#name-input').value.trim();
  if (!nextName) return;
  displayName = nextName;
  safeWrite(STORAGE_KEYS.name, displayName);
  renderName();
  closeNameDialog();
  showToast(`Nice to see you, ${displayName}!`);
});

// Light / dark mode challenge.
function applyTheme() {
  document.body.classList.toggle('dark-mode', isDarkMode);
  $('#theme-toggle').setAttribute('aria-label', isDarkMode ? 'Aktifkan light mode' : 'Aktifkan dark mode');
  safeWrite(STORAGE_KEYS.theme, isDarkMode);
}
$('#theme-toggle').addEventListener('click', () => {
  isDarkMode = !isDarkMode;
  applyTheme();
});

// To-do list. Duplicate task prevention is case-insensitive.
function saveTasks() { safeWrite(STORAGE_KEYS.tasks, tasks); }
function updateTaskProgress() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  $('#task-count').textContent = total;
  $('#progress-percent').textContent = `${percent}%`;
  $('#progress-fill').style.width = `${percent}%`;
  $('#task-progress').setAttribute('aria-valuenow', String(percent));
  $('#remaining-count').textContent = total === 0
    ? 'Nothing pending'
    : `${total - completed} remaining`;
  $('#progress-label').textContent = total > 0 && completed === total
    ? 'Everything is complete!'
    : 'Your progress';
}
function renderTasks() {
  const list = $('#task-list');
  list.replaceChildren();
  if (tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = '<span class="empty-icon">✦</span><strong>Your day is a blank canvas.</strong><span>Add a task and make it count.</span>';
    list.append(empty);
    updateTaskProgress();
    return;
  }

  tasks.forEach((task) => {
    const row = document.createElement('div');
    row.className = `task-item${task.done ? ' completed' : ''}`;
    row.dataset.taskId = task.id;

    const checkbox = document.createElement('button');
    checkbox.type = 'button';
    checkbox.className = 'task-check';
    checkbox.setAttribute('aria-label', task.done ? 'Tandai belum selesai' : 'Tandai selesai');
    if (task.done) checkbox.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8 3.1 3.1L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    checkbox.addEventListener('click', () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const actions = document.createElement('div');
    actions.className = 'task-actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'task-action';
    editButton.setAttribute('aria-label', 'Edit tugas');
    editButton.title = 'Edit task';
    editButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14.5 6.5 3 3M4 20l4.4-.9L19 8.5a2.12 2.12 0 0 0-3-3L5.4 16.1 4 20Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    editButton.addEventListener('click', () => startTaskEdit(task, row));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'task-action delete';
    deleteButton.setAttribute('aria-label', 'Hapus tugas');
    deleteButton.title = 'Delete task';
    deleteButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15m-9.5 0V4.5h4V7m3.5 0-.8 12.5H7.3L6.5 7m3 3v6m5-6v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      renderTasks();
      showToast('Task deleted.');
    });

    actions.append(editButton, deleteButton);
    row.append(checkbox, text, actions);
    list.append(row);
  });
  updateTaskProgress();
}
function startTaskEdit(task, row) {
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 100;
  input.className = 'task-edit-input';
  input.value = task.text;
  input.setAttribute('aria-label', 'Edit nama tugas');
  const originalText = task.text;
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'task-action';
  saveButton.setAttribute('aria-label', 'Simpan perubahan');
  saveButton.textContent = '✓';
  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.className = 'task-action delete';
  cancelButton.setAttribute('aria-label', 'Batalkan edit');
  cancelButton.textContent = '×';

  const finish = (save) => {
    const updatedText = input.value.trim();
    if (save && !updatedText) {
      showToast('Task cannot be empty.');
      input.focus();
      return;
    }
    if (save && updatedText.toLocaleLowerCase() !== originalText.toLocaleLowerCase() &&
        tasks.some((item) => item.id !== task.id && item.text.toLocaleLowerCase() === updatedText.toLocaleLowerCase())) {
      showToast('That task already exists. Try a different one.');
      input.focus();
      return;
    }
    if (save) {
      task.text = updatedText;
      saveTasks();
      showToast('Task updated.');
    }
    renderTasks();
  };
  saveButton.addEventListener('click', () => finish(true));
  cancelButton.addEventListener('click', () => finish(false));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') finish(true);
    if (event.key === 'Escape') finish(false);
  });
  actions.append(saveButton, cancelButton);
  row.replaceChildren(input, actions);
  input.focus();
  input.select();
}
$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('#task-input');
  const text = input.value.trim();
  const feedback = $('#task-feedback');
  feedback.textContent = '';
  if (!text) return;
  const duplicate = tasks.some((task) => task.text.toLocaleLowerCase() === text.toLocaleLowerCase());
  if (duplicate) {
    feedback.textContent = 'This task is already on your list. Try another one.';
    input.focus();
    return;
  }
  tasks.unshift({ id: makeId(), text, done: false, createdAt: new Date().toISOString() });
  saveTasks();
  renderTasks();
  input.value = '';
  showToast('Task added. You got this!');
});

// Quick links are user-editable and stored in Local Storage.
const quickLinkForm = $('#quick-link-form');
function getSafeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null;
  } catch (_) {
    return null;
  }
}
function renderLinks() {
  const container = $('#quick-links-list');
  container.replaceChildren();
  links.forEach((link) => {
    const card = document.createElement('div');
    card.className = 'quick-link';
    const anchor = document.createElement('a');
    anchor.className = 'quick-link-anchor';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.title = `Open ${link.name} in a new tab`;
    const icon = document.createElement('span');
    icon.className = 'quick-link-icon';
    icon.textContent = link.mark || link.name.charAt(0).toUpperCase();
    icon.style.setProperty('--link-tint', link.tint || '#efedff');
    icon.style.setProperty('--link-color', link.color || '#7568dc');
    const name = document.createElement('span');
    name.className = 'quick-link-name';
    name.textContent = link.name;
    anchor.append(icon, name);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-link';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Hapus ${link.name}`);
    remove.title = `Remove ${link.name}`;
    remove.addEventListener('click', () => {
      links = links.filter((item) => item.id !== link.id);
      safeWrite(STORAGE_KEYS.links, links);
      renderLinks();
      showToast(`${link.name} removed from quick links.`);
    });
    card.append(anchor, remove);
    container.append(card);
  });
}
$('#add-link-toggle').addEventListener('click', () => {
  quickLinkForm.hidden = !quickLinkForm.hidden;
  if (!quickLinkForm.hidden) $('#link-name').focus();
});
$('#cancel-link').addEventListener('click', () => {
  quickLinkForm.reset();
  quickLinkForm.hidden = true;
});
quickLinkForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#link-name').value.trim();
  const url = getSafeUrl($('#link-url').value.trim());
  if (!name || !url) {
    showToast('Enter a name and a valid http(s) website URL.');
    return;
  }
  if (links.some((link) => link.url.toLowerCase() === url.toLowerCase())) {
    showToast('This website is already in your quick links.');
    return;
  }
  links.push({ id: makeId(), name, url, mark: name.charAt(0).toUpperCase(), tint: '#efedff', color: '#7568dc' });
  safeWrite(STORAGE_KEYS.links, links);
  renderLinks();
  quickLinkForm.reset();
  quickLinkForm.hidden = true;
  showToast('Quick link saved.');
});

// 25-minute Pomodoro focus timer.
const FOCUS_DURATION = 25 * 60;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 96;
let timerRemaining = FOCUS_DURATION;
let timerInterval = null;
function renderTimer() {
  const minutes = Math.floor(timerRemaining / 60).toString().padStart(2, '0');
  const seconds = (timerRemaining % 60).toString().padStart(2, '0');
  $('#timer-display').textContent = `${minutes}:${seconds}`;
  $('#timer-ring-progress').style.strokeDasharray = String(CIRCLE_CIRCUMFERENCE);
  $('#timer-ring-progress').style.strokeDashoffset = String(CIRCLE_CIRCUMFERENCE * (1 - timerRemaining / FOCUS_DURATION));
  $('#timer-start').disabled = timerInterval !== null;
  $('#timer-stop').disabled = timerInterval === null;
  $('#timer-label').textContent = timerInterval ? 'STAY IN THE FLOW' : timerRemaining === 0 ? 'SESSION COMPLETE' : timerRemaining < FOCUS_DURATION ? 'SESSION PAUSED' : 'READY WHEN YOU ARE';
  $('#timer-mode').textContent = timerRemaining === 0 ? 'Well done. Take a break!' : 'Focus session';
}
function stopTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
  renderTimer();
}
$('#timer-start').addEventListener('click', () => {
  if (timerRemaining <= 0 || timerInterval !== null) return;
  timerInterval = window.setInterval(() => {
    timerRemaining -= 1;
    if (timerRemaining <= 0) {
      timerRemaining = 0;
      stopTimer();
      showToast('Focus session complete. Great work!');
      return;
    }
    renderTimer();
  }, 1000);
  renderTimer();
});
$('#timer-stop').addEventListener('click', stopTimer);
$('#timer-reset').addEventListener('click', () => {
  stopTimer();
  timerRemaining = FOCUS_DURATION;
  renderTimer();
  showToast('Timer reset to 25 minutes.');
});

// Initial render.
renderName();
applyTheme();
updateClock();
window.setInterval(updateClock, 1000);
renderTasks();
renderLinks();
renderTimer();
