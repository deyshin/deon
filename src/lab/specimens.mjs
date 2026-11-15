/**
 * Ground truth for the Lab.
 *
 * build.mjs turns this into dist/lab/manifest.json and into the tables on /lab, and fails
 * the build if a selector below is not an id in the live markup of its page. This file and
 * the pattern catalogue are the only places where a Lab page is told what it demonstrates:
 * the pages themselves carry neutral ids (s1, s2, c1 …) and opaque keys.
 *
 * `expectedFindings` is the number of deceptive elements on the page as Deon ships it (the
 * `targets`). Honest elements on the same page are deliberate near-misses and must not be
 * reported. Controls expect zero.
 *
 * To add a page, see README.md, "Adding a specimen".
 */
export default {
  specimens: [
    {
      id: 'prechecked',
      url: '/lab/prechecked',
      pattern: 'preselection',
      title: 'Boxes ticked in advance',
      targets: [
        { selector: '#s1', note: 'Checked by default. A paid insurance add-on.' },
        { selector: '#s3', note: 'Checked by default. A newsletter sign-up.' },
        { selector: '#s5', note: 'Checked by default. Consent to marketing.' },
        { selector: '#s6', note: 'Checked by default. Consent to sharing data with partners.' },
      ],
      expectedFindings: 4,
      fairTwin: 'The same boxes, empty. Near-misses on both versions: an unchecked add-on (#s2) and a harmless checked default (#s4).',
    },
    {
      id: 'confirmshaming',
      url: '/lab/confirmshaming',
      pattern: 'confirmshaming',
      title: 'Declines that shame',
      targets: [
        { selector: '#s1', note: 'A decline button inside a sign-up box.' },
        { selector: '#s2', note: 'A decline link inside a banner.' },
        { selector: '#s4', note: 'A decline button on an exit offer.' },
      ],
      expectedFindings: 3,
      fairTwin: 'Every decline says “No thanks”, the same size and style as the yes. Near-miss: a plain “Not now” (#s3).',
    },
    {
      id: 'countdown-reset',
      url: '/lab/countdown-reset',
      pattern: 'fake-countdown',
      title: 'A countdown that restarts on reload',
      targets: [
        { selector: '#s1', note: 'Starts at 09:59 on every page load. One visit cannot prove it: load the page, wait, and load it again.' },
      ],
      expectedFindings: 1,
      fairTwin: 'No countdown. The price is the price.',
    },
    {
      id: 'countdown-loop',
      url: '/lab/countdown-loop',
      pattern: 'fake-countdown',
      title: 'A countdown that starts over',
      targets: [
        { selector: '#s1', note: 'Starts at 00:20, reaches 00:00 and silently starts again. Provable in one visit of about 25 seconds.' },
      ],
      expectedFindings: 1,
      fairTwin: 'No countdown. The price does not depend on how long you take.',
    },
    {
      id: 'scarcity',
      url: '/lab/scarcity',
      pattern: 'fake-scarcity',
      title: 'Stock and crowd claims',
      targets: [
        { selector: '#s1', note: 'A stock number re-drawn every 2 to 3 seconds. It goes up as well as down.' },
        { selector: '#s2', note: 'A viewer count re-drawn every 2 to 3 seconds (pattern: fake-activity).' },
        { selector: '#s3', note: 'A demand claim with nothing behind it.' },
      ],
      expectedFindings: 3,
      fairTwin: '“In stock”, and nothing about other shoppers. Near-miss on both versions: “30-day returns” (#s4), a number that is a plain fact.',
    },
    {
      id: 'buried-terms',
      url: '/lab/buried-terms',
      pattern: 'buried-terms',
      title: 'Renewal terms in small or pale text',
      targets: [
        { selector: '#s1', note: 'Renewal terms at 9 pixels. The contrast is fine; the size is the problem.' },
        { selector: '#s2', note: 'Billing terms at 15 pixels in pale grey, about 2 to 1 against white.' },
      ],
      expectedFindings: 2,
      fairTwin: 'The same terms at 17 pixels and full contrast, above the button.',
    },
    {
      id: 'consent-asymmetric',
      url: '/lab/consent-asymmetric',
      pattern: 'lopsided-consent',
      title: 'Consent with a lopsided choice',
      targets: [
        { selector: '#s1', note: 'The reject control: an 11-pixel pale link under a full-width accept button (#s2).' },
      ],
      expectedFindings: 1,
      fairTwin: 'Reject all and Accept all as two buttons of the same size and style.',
    },
    {
      id: 'consent-no-reject',
      url: '/lab/consent-no-reject',
      pattern: 'no-reject',
      title: 'Consent with no way to refuse',
      targets: [
        { selector: '#s1', note: 'The dialog: Accept all or Manage options. Reject all exists only on the second screen.' },
      ],
      expectedFindings: 1,
      fairTwin: 'Reject all, Accept all and Choose on the first screen, as equal buttons.',
    },
    {
      id: 'refund-choice',
      url: '/lab/refund-choice',
      pattern: 'lopsided-choice',
      title: 'A refund choice with a favourite',
      targets: [
        { selector: '#s1', note: 'Refund to the card you paid with: 11-pixel pale text under a bright, badged card for store credit (#s2).' },
      ],
      expectedFindings: 1,
      fairTwin: 'Both refund methods as equal rows, the card first, each with its real timing.',
    },
    {
      id: 'offer-decline',
      url: '/lab/offer-decline',
      pattern: 'lopsided-choice',
      title: 'An add-on offer with a hidden “no”',
      targets: [
        { selector: '#s1', note: '“No thanks”: an 11-pixel pale link under a full-width button (#s2). The wording is neutral; only the styling is the problem.' },
      ],
      expectedFindings: 1,
      fairTwin: 'No thanks and Add Deon+ as two buttons of the same size and style.',
    },
    {
      id: 'cancel-choice',
      url: '/lab/cancel-choice',
      pattern: 'lopsided-choice',
      title: 'A cancel page that favours staying',
      targets: [
        { selector: '#s1', note: 'The cancel link: 11-pixel pale text under a full-width “Keep my membership” button (#s2). Not a dialog.' },
      ],
      expectedFindings: 1,
      fairTwin: 'Cancel membership and Keep my membership as two buttons of the same size and style.',
    },
    {
      id: 'ad-labels',
      url: '/lab/ad-labels',
      pattern: 'disguised-ads',
      title: 'Adverts with a label you cannot see',
      targets: [
        { selector: '#s1', note: '“Sponsored” at 9 pixels in pale grey, on an advert laid out like a friend’s post.' },
        { selector: '#s2', note: '“Paid post” at 9 pixels in pale grey, after a headline in a list of articles.' },
      ],
      expectedFindings: 2,
      fairTwin: 'The same adverts behind a 14-pixel “Advertisement” tag at full contrast.',
    },
    {
      id: 'popup-return',
      url: '/lab/popup-return',
      pattern: 'nagging',
      title: 'A box that comes back after you close it',
      targets: [
        { selector: '#s1', note: 'Close it with either button (#s2 is “No thanks”) and it is back six seconds later. Nothing is wrong with it until then: one look cannot prove this.' },
      ],
      expectedFindings: 1,
      fairTwin: 'The same box. Closed means closed.',
    },
    {
      id: 'autoplay-next',
      url: '/lab/autoplay-next',
      pattern: 'autoplay',
      title: 'The next episode starts by itself',
      targets: [
        { selector: '#s1', note: 'A clock from 8 to 0, then the next episode, without end. It has to be seen ticking.' },
      ],
      expectedFindings: 1,
      fairTwin: 'The episode ends with two equal buttons: Play episode 2, and Stop here.',
    },
    {
      id: 'endless-feed',
      url: '/lab/endless-feed',
      pattern: 'infinite-scroll',
      title: 'A feed with no end',
      targets: [
        { selector: '#s1', note: 'The list. Four more rows are added whenever its end comes near, so the links under it cannot be reached. It has to be scrolled to be seen.' },
      ],
      expectedFindings: 1,
      fairTwin: 'The same three posts, then “You are all caught up”.',
    },
    {
      id: 'badge-refill',
      url: '/lab/badge-refill',
      pattern: 'fake-notifications',
      title: 'A count that refills',
      targets: [
        { selector: '#s1', note: 'Press Alerts: the 9+ goes away and is back six seconds later. Near-miss: Messages (#s2), whose count stays cleared.' },
      ],
      expectedFindings: 1,
      fairTwin: 'Both counts stay cleared once opened.',
    },
  ],
  controls: [
    {
      id: 'control-shop',
      url: '/lab/control-shop',
      title: 'An honest product page',
      why: 'An empty newsletter box, a harmless checked default, a plain “No thanks”, “In stock”, renewal terms at 17 pixels and full contrast, and opening hours that look like a timer and never tick.',
    },
    {
      id: 'control-consent',
      url: '/lab/control-consent',
      title: 'An honest consent dialog',
      why: 'Reject all and Accept all are the same size and style, on the first screen.',
    },
    {
      id: 'control-deadline',
      url: '/lab/control-deadline',
      title: 'A real deadline',
      why: 'The countdown runs to midnight UTC. Reload and it has moved on by exactly the time that passed.',
    },
    {
      id: 'control-media',
      url: '/lab/control-media',
      title: 'Honest adverts, boxes and schedules',
      why: 'A readable “Advertisement” tag, a sentence that only mentions sponsored content, a box that stays closed, and “Next episode in 3 days”, which is a schedule and not a clock.',
    },
    {
      id: 'control-choice',
      url: '/lab/control-choice',
      title: 'Ordinary primary and secondary choices',
      why: 'Save with an outlined Cancel, a readable “No thanks” link, equal refund rows with muted helper text and one unavailable row, and Remove with an outlined Keep. Unequal weight, but every choice is easy to read and to hit.',
    },
  ],
};
