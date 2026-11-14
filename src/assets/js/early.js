/*
 * early.js: the only render-blocking script. Classic (not a module) so it runs before first paint.
 *
 * It reads the two view flags for this tab and sets attributes on <html>, so that
 *   - the page reserves space for the X-ray panel before the panel exists (no layout jump), and
 *   - twin hosts stay invisible until core.js has swapped in the fair version
 *     (a study participant in Fair mode must never see a flash of the deceptive one).
 *
 * Lab pages ignore the session's Fair mode. Only ?twin=fair counts there, so automated tools
 * always get the same page.
 */
(function () {
  var root = document.documentElement;
  var xray = false;
  var fair = false;
  root.classList.remove('no-js');
  root.classList.add('js');
  try {
    xray = sessionStorage.getItem('deon.xray') === '1';
    fair = sessionStorage.getItem('deon.fair') === '1';
  } catch (e) {
    /* Storage can be blocked. The site still works; the flags just do not persist. */
  }
  if (root.hasAttribute('data-lab')) {
    fair = /(?:^|[?&])twin=fair(?:&|$)/.test(location.search.slice(1));
  }
  if (xray) root.setAttribute('data-xray', 'pending');
  if (fair) root.setAttribute('data-fair', 'pending');
  /* If core.js never arrives, do not leave the twins hidden. */
  setTimeout(function () {
    if (root.getAttribute('data-fair') === 'pending') root.removeAttribute('data-fair');
  }, 3000);
})();
