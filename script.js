/* ============================================================
   WEDDING WEBSITE — AARAV & MEERA
   script.js — Countdown, music player, RSVP form
   ============================================================ */

/* ============================================================
   1. COUNTDOWN TIMER
   ============================================================ */

/** Target date: 14 Feb 2027 at 4:30 PM IST */
const WEDDING_DATE = new Date('2027-02-14T16:30:00+05:30');

/**
 * Returns { days, hours, mins, secs } until WEDDING_DATE.
 * All values are clamped to 0 once the date has passed.
 */
function getTimeRemaining() {
  const delta = Math.max(0, WEDDING_DATE - Date.now());
  return {
    days:  Math.floor(delta / 86_400_000),
    hours: Math.floor(delta /  3_600_000) % 24,
    mins:  Math.floor(delta /     60_000) % 60,
    secs:  Math.floor(delta /      1_000) % 60,
  };
}

/**
 * Writes countdown values into the four .count elements.
 * Expects the HTML to contain:
 *   <div class="count" data-unit="days">  <strong></strong><span>days</span>  </div>
 *   … and likewise for hours, mins, secs.
 */
function updateCountdown() {
  const t = getTimeRemaining();
  Object.entries(t).forEach(([unit, value]) => {
    const el = document.querySelector(`.count[data-unit="${unit}"] strong`);
    if (el) el.textContent = String(value).padStart(2, '0');
  });
}

function initCountdown() {
  updateCountdown();
  setInterval(updateCountdown, 1_000);
}

/* ============================================================
   2. MUSIC PLAYER  (Web Audio API tone sequence)
   ============================================================ */

let audioCtx    = null;   // created lazily on first interaction
let musicPlaying = false;
let musicTimer  = null;

/** Play a single sine-wave note at frequency `freq` after `delay` seconds. */
function playNote(freq, delay = 0) {
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type          = 'sine';
  osc.frequency.value = freq;

  const t = audioCtx.currentTime + delay;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.035, t + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.7);

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 1.8);
}

/** Play the four-note melody phrase. */
function playPhrase() {
  [392, 493.88, 587.33, 493.88].forEach((freq, i) => playNote(freq, i * 0.65));
}

function startMusic() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  playPhrase();
  musicTimer = setInterval(playPhrase, 3_000);
  musicPlaying = true;
}

function stopMusic() {
  clearInterval(musicTimer);
  musicTimer   = null;
  musicPlaying = false;
}

function initMusicButton() {
  const btn      = document.getElementById('musicBtn');
  const labelEl  = btn?.querySelector('.music-label');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (musicPlaying) {
      stopMusic();
      btn.classList.remove('playing');
      if (labelEl) labelEl.textContent = 'Play melody';
      btn.setAttribute('aria-label', 'Play melody');
    } else {
      startMusic();
      btn.classList.add('playing');
      if (labelEl) labelEl.textContent = 'Pause melody';
      btn.setAttribute('aria-label', 'Pause melody');
    }
  });
}

/* ============================================================
   3. RSVP FORM
   ============================================================ */

function initRsvpForm() {
  const form    = document.getElementById('rsvpForm');
  const success = document.getElementById('rsvpSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    /* ── Collect form data ── */
    const data = {
      name:    form.querySelector('#rsvpName').value,
      attending: form.querySelector('#rsvpAttending').value,
      guests:  form.querySelector('#rsvpGuests').value,
      wish:    form.querySelector('#rsvpWish').value,
    };

    /* ── TODO: send `data` to your backend / email service ── */
    console.log('RSVP submitted:', data);

    /* ── Show success message ── */
    form.reset();
    if (success) {
      success.classList.remove('hidden');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

/* ============================================================
   4. INIT — run everything once DOM is ready
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initCountdown();
  initMusicButton();
  initRsvpForm();
});
