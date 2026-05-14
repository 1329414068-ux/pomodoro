const MINUTES = {
  work: 25,
  shortBreak: 5,
  longBreak: 15,
};

const CIRCUMFERENCE = 2 * Math.PI * 88; // ~552.92

let mode = 'work';
let timeLeft = MINUTES.work * 60;
let totalTime = MINUTES.work * 60;
let timerId = null;
let running = false;
let sessionsDone = 0;

// DOM
const timeDisplay = document.querySelector('.time-display');
const ringProgress = document.querySelector('.ring-progress');
const btnStart = document.getElementById('btnStart');
const btnReset = document.getElementById('btnReset');
const btnSkip = document.getElementById('btnSkip');
const modeTabs = document.querySelectorAll('.mode-tab');
const dots = document.querySelectorAll('.dot');
const pinToggle = document.getElementById('pinToggle');

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(timeLeft);
  const fraction = timeLeft / totalTime;
  ringProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - fraction);
}

function setMode(newMode) {
  mode = newMode;
  timeLeft = MINUTES[mode] * 60;
  totalTime = MINUTES[mode] * 60;
  running = false;
  clearInterval(timerId);
  timerId = null;
  btnStart.textContent = 'Start';

  modeTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.mode === mode);
  });

  updateDisplay();
}

function tick() {
  timeLeft--;
  updateDisplay();

  if (timeLeft <= 0) {
    clearInterval(timerId);
    timerId = null;
    running = false;
    btnStart.textContent = 'Start';

    if (mode === 'work') {
      sessionsDone++;
      updateDots();
      notify('Work session complete!', 'Time for a break.');
      // long break every 4 sessions
      if (sessionsDone % 4 === 0) {
        setMode('longBreak');
      } else {
        setMode('shortBreak');
      }
    } else {
      notify('Break over!', 'Time to focus.');
      setMode('work');
    }
  }
}

function startPause() {
  if (running) {
    // pause
    running = false;
    clearInterval(timerId);
    timerId = null;
    btnStart.textContent = 'Start';
  } else {
    // start
    running = true;
    btnStart.textContent = 'Pause';
    timerId = setInterval(tick, 1000);
  }
}

function reset() {
  running = false;
  clearInterval(timerId);
  timerId = null;
  timeLeft = MINUTES[mode] * 60;
  totalTime = MINUTES[mode] * 60;
  btnStart.textContent = 'Start';
  updateDisplay();
}

function skip() {
  if (mode === 'work') {
    // skip to break; still count the session as incomplete (don't increment)
    if (sessionsDone % 4 === 3 && sessionsDone > 0) {
      setMode('longBreak');
    } else {
      setMode('shortBreak');
    }
  } else {
    setMode('work');
  }
}

function updateDots() {
  dots.forEach((dot, i) => {
    dot.classList.toggle('filled', i < sessionsDone % 4);
  });
  // if just completed a set of 4, all 4 dots were filled, now reset for next cycle
  if (sessionsDone % 4 === 0) {
    dots.forEach((dot) => dot.classList.remove('filled'));
  }
}

function notify(title, body) {
  if (window.electronAPI) {
    window.electronAPI.notify({ title, body });
  } else {
    // fallback for browser testing
    new Notification(title, { body });
  }
}

// Event listeners
btnStart.addEventListener('click', startPause);
btnReset.addEventListener('click', reset);
btnSkip.addEventListener('click', skip);

modeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    setMode(tab.dataset.mode);
  });
});

pinToggle.addEventListener('change', () => {
  if (window.electronAPI) {
    window.electronAPI.setAlwaysOnTop(pinToggle.checked);
  }
});

// init
ringProgress.style.strokeDasharray = CIRCUMFERENCE;
ringProgress.style.strokeDashoffset = '0';
updateDisplay();
updateDots();
