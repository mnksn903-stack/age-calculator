// =============================================
//  Age Calculator — script.js
//  Author: Monika Saini | mnksn903@gmail.com
// =============================================

'use strict';

/* ---------- DOM References ---------- */
const dobInput       = document.getElementById('dob-input');
const calcBtn        = document.getElementById('calc-btn');
const errorMsg       = document.getElementById('error-msg');
const resultsSection = document.getElementById('results-section');
const todayDisplay   = document.getElementById('today-display');

/* Age primary values */
const valYears  = document.getElementById('val-years');
const valMonths = document.getElementById('val-months');
const valDays   = document.getElementById('val-days');

/* Detail rows */
const detailTotalMonths  = document.getElementById('detail-total-months');
const detailTotalWeeks   = document.getElementById('detail-total-weeks');
const detailTotalDays    = document.getElementById('detail-total-days');
const detailTotalHours   = document.getElementById('detail-total-hours');
const detailNextBirthday = document.getElementById('detail-next-birthday');
const detailBirthWeekday = document.getElementById('detail-birth-weekday');
const birthdayMsg        = document.getElementById('birthday-msg');

/* ---------- Init ---------- */
(function init() {
  const now = new Date();
  todayDisplay.textContent = formatDate(now);

  // Set max date to today
  const yyyy = now.getFullYear();
  const mm   = String(now.getMonth() + 1).padStart(2, '0');
  const dd   = String(now.getDate()).padStart(2, '0');
  dobInput.max = `${yyyy}-${mm}-${dd}`;

  // Allow enter key on input
  dobInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') calculateAge();
  });

  // Clear error on input
  dobInput.addEventListener('input', () => {
    if (dobInput.value) hideError();
  });
})();

/* ---------- Main calculate function ---------- */
function calculateAge() {
  const dobValue = dobInput.value;

  // Validate
  if (!dobValue) {
    showError('Please select your date of birth to continue.');
    triggerShake();
    return;
  }

  const dob   = new Date(dobValue + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (dob > today) {
    showError('Date of birth cannot be in the future.');
    triggerShake();
    return;
  }

  hideError();

  // Loading state
  calcBtn.classList.add('loading');

  setTimeout(() => {
    calcBtn.classList.remove('loading');

    const age = computeAge(dob, today);
    displayResults(dob, today, age);
    launchConfetti();
  }, 600);
}

/* ---------- Core Age Computation ---------- */
function computeAge(dob, today) {
  let years  = today.getFullYear() - dob.getFullYear();
  let months = today.getMonth()    - dob.getMonth();
  let days   = today.getDate()     - dob.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  /* Totals */
  const msPerDay    = 1000 * 60 * 60 * 24;
  const totalDaysMs = today - dob;
  const totalDays   = Math.floor(totalDaysMs / msPerDay);
  const totalWeeks  = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours  = totalDays * 24;

  /* Next birthday */
  let nextBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBirthday <= today) {
    nextBirthday = new Date(today.getFullYear() + 1, dob.getMonth(), dob.getDate());
  }
  const daysToNext = Math.floor((nextBirthday - today) / msPerDay);
  const isBirthdayToday = (daysToNext === 0 || (dob.getDate() === today.getDate() && dob.getMonth() === today.getMonth()));

  return {
    years, months, days,
    totalDays, totalWeeks, totalMonths, totalHours,
    daysToNext: isBirthdayToday ? 0 : daysToNext,
    nextBirthday,
    isBirthdayToday
  };
}

/* ---------- Display Results ---------- */
function displayResults(dob, today, age) {
  /* Animate numbers */
  animateCount(valYears,  age.years);
  animateCount(valMonths, age.months);
  animateCount(valDays,   age.days);

  /* Detail rows */
  detailTotalMonths.textContent  = numberWithCommas(age.totalMonths) + ' months';
  detailTotalWeeks.textContent   = numberWithCommas(age.totalWeeks)  + ' weeks';
  detailTotalDays.textContent    = numberWithCommas(age.totalDays)   + ' days';
  detailTotalHours.textContent   = numberWithCommas(age.totalHours)  + ' hours';

  /* Birth weekday */
  const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  detailBirthWeekday.textContent = weekdays[dob.getDay()];

  /* Next birthday message */
  if (age.isBirthdayToday) {
    detailNextBirthday.textContent = '🎂 Today!';
    birthdayMsg.innerHTML = `<span class="banner-icon">🎉</span>
      <span class="banner-text"><span class="banner-days">Happy Birthday!</span> Wishing you an amazing day!</span>`;
  } else {
    detailNextBirthday.textContent = daysToText(age.daysToNext);
    birthdayMsg.innerHTML = `<span class="banner-icon">🎂</span>
      <span class="banner-text">Your next birthday is in <span class="banner-days">${age.daysToNext} day${age.daysToNext !== 1 ? 's' : ''}</span> — ${formatDate(age.nextBirthday)}</span>`;
  }

  /* Show results */
  resultsSection.classList.add('show');
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------- Number Counter Animation ---------- */
function animateCount(el, target) {
  el.classList.remove('animate');
  void el.offsetWidth; // reflow
  el.classList.add('animate');

  const duration  = 800;
  const start     = performance.now();
  const startVal  = 0;

  function update(time) {
    const elapsed  = Math.min((time - start) / duration, 1);
    const eased    = easeOutExpo(elapsed);
    const current  = Math.floor(startVal + (target - startVal) * eased);
    el.textContent = current;
    if (elapsed < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }

  requestAnimationFrame(update);
}

function easeOutExpo(x) {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/* ---------- Confetti ---------- */
function launchConfetti() {
  const colors = ['#8b5cf6','#ec4899','#06b6d4','#f59e0b','#10b981','#f472b6'];
  const count  = 60;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const particle = document.createElement('div');
      particle.className = 'confetti-particle';
      particle.style.cssText = `
        left: ${Math.random() * 100}vw;
        top: 0;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        width: ${Math.random() * 8 + 5}px;
        height: ${Math.random() * 8 + 5}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${Math.random() * 2 + 1.5}s;
        animation-delay: ${Math.random() * 0.5}s;
      `;
      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 4000);
    }, i * 20);
  }
}

/* ---------- Ripple effect ---------- */
calcBtn.addEventListener('click', function(e) {
  const rect    = this.getBoundingClientRect();
  const x       = e.clientX - rect.left;
  const y       = e.clientY - rect.top;
  const ripple  = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.cssText = `
    left: ${x}px; top: ${y}px;
    width: ${Math.max(rect.width, rect.height) * 2}px;
    height: ${Math.max(rect.width, rect.height) * 2}px;
    margin-left: -${Math.max(rect.width, rect.height)}px;
    margin-top: -${Math.max(rect.width, rect.height)}px;
  `;
  this.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);

  calculateAge();
});

/* ---------- Helpers ---------- */
function showError(msg) {
  errorMsg.querySelector('span').textContent = msg;
  errorMsg.classList.add('show');
  dobInput.style.borderColor = '#f87171';
  dobInput.style.boxShadow   = '0 0 0 3px rgba(248,113,113,0.2)';
}

function hideError() {
  errorMsg.classList.remove('show');
  dobInput.style.borderColor = '';
  dobInput.style.boxShadow   = '';
}

function triggerShake() {
  const wrapper = document.querySelector('.date-input-wrapper');
  wrapper.classList.remove('shake');
  void wrapper.offsetWidth;
  wrapper.classList.add('shake');
  wrapper.addEventListener('animationend', () => wrapper.classList.remove('shake'), { once: true });
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function numberWithCommas(n) {
  return n.toLocaleString('en-US');
}

function daysToText(days) {
  if (days === 0) return 'Today! 🎉';
  if (days === 1) return 'Tomorrow';
  if (days < 30)  return `${days} days`;
  if (days < 60)  return '~1 month';
  return `~${Math.round(days / 30)} months`;
}
