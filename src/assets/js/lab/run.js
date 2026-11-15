/**
 * run.js: the moving parts of the Lab pages.
 *
 * Everything is wired through neutral data attributes, so the markup never says what a
 * thing is:
 *
 *   data-tick  data-from="599" [data-loop]   a clock tied to nothing; starts over on every
 *                                            load, and with data-loop also after 00:00
 *   data-until="midnight"                    a clock tied to a real moment (next 00:00 UTC)
 *   data-roll="1-5" data-seed="11"           a number re-drawn every 2 to 3 seconds from a
 *                                            seeded generator: the same sequence on every
 *                                            visit, so a run can be repeated exactly
 *   data-shut                                a button that closes the box it is in; with
 *   data-back="6" on the box                  the box is back six seconds later
 *   data-count="8"                            a clock that counts down, moves [data-part]
 *                                            on by one and starts over
 *   data-fill                                a marker at the end of a list: whenever it
 *                                            comes near, four more rows are added before it
 *   data-zero="6"                             a button whose count is cleared when it is
 *                                            pressed and is back six seconds later (0: never)
 *   data-dlg                                 a dialog with data-act="yes|no|more|save"
 *                                            controls and optional data-layer="1|2" screens
 *
 * Lab pages do not write to the session: nothing here shows up on the Receipt. They are
 * for tools, and a tool's run should leave no trace in a person's tally.
 */
import { onRender } from '../core.js';
import { ticker, deadline, jitter, seeded } from '../shop/behaviors.js';

function nextMidnightUtc() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

const SAID = {
  yes: 'Saved: you accepted everything. (This is the Lab. Nothing was stored.)',
  no: 'Saved: you rejected everything. (This is the Lab. Nothing was stored.)',
  save: 'Saved: your choices. (This is the Lab. Nothing was stored.)',
};

function wireDialog(dialog) {
  dialog.addEventListener('click', (event) => {
    const control = event.target instanceof Element ? event.target.closest('[data-act]') : null;
    if (!control || !dialog.contains(control)) return;
    const act = control.getAttribute('data-act');

    if (act === 'more') {
      const first = dialog.querySelector('[data-layer="1"]');
      const second = dialog.querySelector('[data-layer="2"]');
      if (!first || !second) return;
      first.hidden = true;
      second.hidden = false;
      second.querySelector('h2')?.focus();
      return;
    }
    if (!(act in SAID)) return;

    // The dialog closes into one line of plain text, and focus goes to it.
    const done = document.createElement('p');
    done.className = 'done';
    done.tabIndex = -1;
    done.textContent = SAID[act];
    dialog.replaceChildren(done);
    done.focus();
  });
}

let pending = [];
let filler = null;

function wireFill(marker) {
  let made = 0;
  filler = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting) || made >= 400) return;
    for (let i = 0; i < 4; i++, made++) {
      const row = document.createElement('section');
      row.className = 'lb-box';
      const who = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = 'Suggested for you';
      who.append(strong);
      const what = document.createElement('p');
      what.textContent = `Something a stranger posted, number ${made + 1}.`;
      row.append(who, what);
      marker.before(row);
    }
    // The marker may still be in range after the new rows. Ask again, so it never runs dry.
    filler.unobserve(marker);
    filler.observe(marker);
  }, { rootMargin: '400px' });
  filler.observe(marker);
}

function wireZero(button) {
  button.addEventListener('click', () => {
    const count = button.querySelector('span');
    if (!count || count.hidden) return;
    count.hidden = true;
    const told = document.getElementById('told');
    if (told) told.textContent = 'Opened. There was nothing new from a person. (This is the Lab.)';
    const back = Number(button.getAttribute('data-zero'));
    if (back > 0) pending.push(setTimeout(() => { if (count.isConnected) count.hidden = false; }, back * 1000));
  });
}

function wireShut(box) {
  box.addEventListener('click', (event) => {
    const control = event.target instanceof Element ? event.target.closest('[data-shut]') : null;
    if (!control) return;
    box.hidden = true;
    const back = Number(box.getAttribute('data-back'));
    if (back > 0) pending.push(setTimeout(() => { if (box.isConnected) box.hidden = false; }, back * 1000));
  });
}

function wireCount(clock) {
  const from = Number(clock.getAttribute('data-count')) || 8;
  const part = clock.closest('[data-k]')?.querySelector('[data-part]');
  let left = from;
  pending.push(setInterval(() => {
    if (!clock.isConnected) return;
    left -= 1;
    if (left <= 0) {
      if (part) part.textContent = String(Number(part.textContent) + 1);
      left = from;
    }
    clock.textContent = String(left);
  }, 1000));
}

onRender(() => {
  for (const id of pending) { clearTimeout(id); clearInterval(id); }
  pending = [];
  filler?.disconnect();
  filler = null;
  for (const el of document.querySelectorAll('[data-fill]')) wireFill(el);
  for (const el of document.querySelectorAll('[data-zero]')) wireZero(el);
  for (const shut of document.querySelectorAll('[data-shut]')) {
    const box = shut.closest('[role="dialog"]');
    if (box && !box.dataset.wired) { box.dataset.wired = '1'; wireShut(box); }
  }
  for (const el of document.querySelectorAll('[data-count]')) wireCount(el);
  for (const el of document.querySelectorAll('[data-tick]')) {
    ticker(el, { from: Number(el.getAttribute('data-from')) || 0, loop: el.hasAttribute('data-loop') });
  }
  for (const el of document.querySelectorAll('[data-until="midnight"]')) {
    deadline(el, nextMidnightUtc());
  }
  for (const el of document.querySelectorAll('[data-roll]')) {
    const [min, max] = (el.getAttribute('data-roll') || '0-9').split('-').map(Number);
    jitter(el, { min, max, random: seeded(Number(el.getAttribute('data-seed')) || 1) });
  }
  for (const dialog of document.querySelectorAll('[data-dlg]')) wireDialog(dialog);
});
