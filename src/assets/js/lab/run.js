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

onRender(() => {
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
