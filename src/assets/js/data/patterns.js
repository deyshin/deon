/**
 * The pattern catalogue.
 *
 * Besides the Lab manifest, this is the only place where pattern names live. It is loaded
 *   - lazily by X-ray (dynamic import, only once X-ray is switched on),
 *   - by the Receipt and the build script (About page taxonomy).
 * Specimen pages never load it while X-ray is off, and nothing here is written into their
 * markup: elements carry an opaque key (data-k) and KEYS below maps it to a pattern.
 *
 * References: only the vetted list in docs/PROPOSALS.md section 9. Do not add a source
 * without checking it. The text after each source says how that source names or groups
 * the pattern, in our own words. Nothing here is a quotation, a statistic or legal advice.
 */

export const REFS = {
  brignull: {
    label: 'Brignull, deceptive.design',
    full: 'Harry Brignull, deceptive.design (formerly darkpatterns.org). Coined “dark patterns” in 2010.',
    url: 'https://www.deceptive.design',
  },
  gray2018: {
    label: 'Gray et al., CHI 2018',
    full: 'Gray, Kou, Battles, Hoggatt, Toombs. The Dark (Patterns) Side of UX Design. CHI 2018. Five strategies: nagging, obstruction, sneaking, interface interference, forced action.',
  },
  mathur2019: {
    label: 'Mathur et al., CSCW 2019',
    full: 'Mathur et al. Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites. CSCW 2019.',
  },
  gray2024: {
    label: 'Gray et al., CHI 2024 ontology',
    full: 'Gray, Santos, Bielova, Mildner. An Ontology of Dark Patterns Knowledge. CHI 2024.',
  },
  ftc2022: {
    label: 'US FTC staff report, 2022',
    full: 'US Federal Trade Commission staff report, Bringing Dark Patterns to Light, September 2022.',
  },
  dsa25: {
    label: 'EU Digital Services Act, Article 25',
    full: 'EU Digital Services Act, Regulation (EU) 2022/2065, Article 25. It applies to online platforms.',
  },
  edpb: {
    label: 'EDPB Guidelines 03/2022',
    full: 'European Data Protection Board, Guidelines 03/2022 on deceptive design patterns in social media platform interfaces.',
  },
  ccpa7004: {
    label: 'California CCPA regulations §7004',
    full: 'California CCPA regulations §7004, and the CPRA definition of “dark pattern”. They cover privacy requests and consent.',
  },
  india2023: {
    label: 'India CCPA Guidelines, 2023',
    full: 'India, Central Consumer Protection Authority, Guidelines for Prevention and Regulation of Dark Patterns, 2023.',
  },
  oecd2022: {
    label: 'OECD, 2022',
    full: 'OECD, Dark commercial patterns, Digital Economy Papers No. 336, 2022.',
  },
  acdp2023: {
    label: 'Monge Roffarello et al., CHI 2023',
    full: 'Monge Roffarello, Lukoff, De Russis. Defining and Identifying Attention Capture Deceptive Designs in Digital Interfaces. CHI 2023. A review of 43 papers that names eleven types.',
  },
  wcag22: {
    label: 'WCAG 2.2',
    full: 'W3C, Web Content Accessibility Guidelines (WCAG) 2.2.',
    url: 'https://www.w3.org/TR/WCAG22/',
  },
};

/** Groups for the About page, in display order. */
export const FAMILIES = [
  { id: 'pressure', name: 'Pressure: the clock, the shelf and the crowd', blurb: 'Claims that time, stock or other people are about to take the offer away. On Deon every one of them is made up by a script.' },
  { id: 'sneaking', name: 'Sneaking: costs and commitments you did not choose', blurb: 'Things that end up on the bill, or in the terms, without a clear yes from you.' },
  { id: 'interference', name: 'Interface interference: the layout does the persuading', blurb: 'Size, colour, wording and defaults arranged so that one answer is easy and the other is work.' },
  { id: 'attention', name: 'Attention capture: built to keep you here', blurb: 'Designs that take the stopping points away, or invent reasons to come back. They cost time, not money.' },
  { id: 'obstruction', name: 'Obstruction and nagging: easy in, hard out', blurb: 'Extra steps and repeated prompts that wear people down until they give up or give in.' },
  { id: 'access', name: 'Barriers: the task cannot be finished', blurb: 'Not tricks, but they cost people the same way. Each one stops someone with a particular tool or way of working from finishing the job. They live in the accessibility wing, at /access, and break WCAG on purpose.' },
];

const SC_CONTRAST = ['1.4.3', 'Contrast (Minimum)', 'Text needs a contrast ratio of at least 4.5 to 1 against its background. The pale text here does not reach it.'];
const SC_TARGET = ['2.5.8', 'Target Size (Minimum)', 'Targets need to be at least 24 by 24 CSS pixels, with some exceptions. A tiny stand-alone link can fail this.'];
const SC_PAUSE = ['2.2.2', 'Pause, Stop, Hide', 'Content that keeps updating by itself for more than five seconds needs a way to pause, stop or hide it.'];
const SC_TIMING = ['2.2.1', 'Timing Adjustable', 'A time limit needs a way to turn it off, adjust it, or extend it with a warning before it runs out, unless the limit is essential.'];
const SC_RESIZE = ['1.4.4', 'Resize Text', 'Text needs to grow to 200% without losing content or function.'];
const SC_REFLOW = ['1.4.10', 'Reflow', 'Content needs to fit a width of 320 CSS pixels, which is a 1280-pixel window at 400% zoom, without scrolling in two directions.'];
const SC_OBSCURED = ['2.4.11', 'Focus Not Obscured (Minimum)', 'When something has keyboard focus, content the page put there must not hide it completely.'];
const SC_NONTEXT = ['1.1.1', 'Non-text Content', 'A CAPTCHA needs a text alternative that says what it is, and another version that uses a different sense, such as hearing.'];
const SC_KEYBOARD = ['2.1.1', 'Keyboard', 'Everything needs to work from a keyboard.'];
const SC_NAME = ['4.1.2', 'Name, Role, Value', 'Every control needs a name and a role that assistive technology can read.'];

export const PATTERNS = {
  'fake-notifications': {
    id: 'fake-notifications', family: 'attention', name: 'Notifications about nothing',
    does: 'A red count sits on the bell. Open it and nothing is from a person: suggestions, reminders to post, and the product saying it misses you. The count comes back by itself.',
    why: 'A red count reads as “someone wants you”. People open it to make it go away, and each opening is another visit.',
    honest: 'Count only replies and messages from people, and let zero mean zero.',
    receipt: 'The bell rang, and nobody was there.',
    refs: [
      ['acdp2023', 'One of its attention-capture types: notifications that are not from a person'],
      ['dsa25', 'Design that distorts or impairs free and informed decisions'],
    ],
    where: [['/social', 'Social']],
  },
  'infinite-scroll': {
    id: 'infinite-scroll', family: 'attention', name: 'A feed with no end',
    does: 'When posts from people you follow run out, suggestions load in their place, forever. The footer, with the way out, cannot be reached.',
    why: 'An ending is a cue to stop. Take it away and stopping takes a decision instead of happening by itself.',
    honest: 'Say “you are all caught up”, and load more only when asked.',
    receipt: 'The page had no bottom, so you had no reason to stop.',
    refs: [
      ['acdp2023', 'Infinite Scroll'],
    ],
    where: [['/social', 'Social']],
  },
  'feed-stuffing': {
    id: 'feed-stuffing', family: 'attention', name: 'Friends buried under suggestions',
    does: 'The feed opens with strangers, pages and “people you may know”. Posts from the people you chose to follow are further down, between more suggestions.',
    why: 'Suggestions are picked to hold attention, and there is no limit to them. What you came for is finite, so it is rationed.',
    honest: 'People you follow come first, in order. Suggestions sit in their own section, say why they are there, and can be switched off.',
    receipt: 'You came for three friends and met forty strangers.',
    refs: [
      ['acdp2023', 'One of its attention-capture types: recommendations in place of what the user chose'],
    ],
    where: [['/social', 'Social']],
  },
  'no-feedback': {
    id: 'no-feedback', family: 'obstruction', name: 'No way to say “less of this”',
    does: 'The menu on a suggested post offers Copy link, Share and Save. There is no “hide” and no “show fewer like this”.',
    why: 'Every option in the menu counts as interest. Without a way to object, the only signal people can send is more.',
    honest: 'Every suggested post can be hidden, and “show fewer like this” does what it says.',
    receipt: 'You could say yes three ways and no in none.',
    refs: [
      ['gray2018', 'Obstruction'],
    ],
    where: [['/social', 'Social']],
  },
  'paid-reach': {
    id: 'paid-reach', family: 'pressure', name: 'Pay, or go unseen',
    does: 'A strip says your posts reach 4% of your friends, and that paying members are seen first.',
    why: 'People post to be seen by friends. Holding that back, and selling it, turns a free service into a toll.',
    honest: 'Say what the paid plan adds and what it costs. It does not change who sees a free member’s posts.',
    receipt: 'Your friends were there. The fee was for reaching them.',
    refs: [
      ['gray2018', 'Forced action'],
    ],
    where: [['/social', 'Social']],
  },
  autoplay: {
    id: 'autoplay', family: 'attention', name: 'The next one starts by itself',
    does: 'A clock counts down a few seconds and the next episode plays, and the one after that. Doing nothing means watching more.',
    why: 'The default wins. Stopping needs an action inside a few seconds; continuing needs none.',
    honest: 'When an episode ends, ask. Play next and Stop are both buttons, and nothing happens until one is chosen.',
    receipt: 'You did not press play. It pressed itself.',
    refs: [
      ['acdp2023', 'Never-ending autoplay'],
      ['gray2024', 'Forced action: attention capture, auto-play'],
    ],
    wcag: [SC_PAUSE],
    where: [['/stream', 'Stream']],
  },
  'disguised-ads': {
    id: 'disguised-ads', family: 'interference', name: 'Adverts dressed as content',
    does: 'A paid post looks like a friend’s post or a headline. The word that says it is an advert is 9 pixels tall and pale.',
    why: 'People give content more trust than advertising. Hide the label and the advert borrows that trust.',
    honest: 'Label adverts in plain words at full size, and set them apart from the content.',
    receipt: 'It looked like a post. It was a bill for someone else.',
    refs: [
      ['brignull', 'Disguised ads'],
      ['gray2018', 'Interface interference: disguised ad'],
      ['ftc2022', 'Advertising made to look like independent content'],
    ],
    wcag: [SC_CONTRAST],
    where: [['/social', 'Social'], ['/news', 'News']],
  },
  'app-push': {
    id: 'app-push', family: 'obstruction', name: 'Pushed into the app',
    does: 'A sheet asks you to open the app, again and again; “continue in browser” is small and pale. Some things, like comments, are switched off on the website.',
    why: 'An app can send notifications and collect more than a web page can. Making the website worse moves people over.',
    honest: 'Mention the app once, and let the website do what the app does.',
    receipt: 'The website worked. It was told not to.',
    refs: [
      ['gray2018', 'Nagging, and forced action'],
      ['dsa25', 'Paragraph 3(b): repeatedly requesting a choice that has already been made'],
    ],
    wcag: [SC_CONTRAST, SC_TARGET],
    where: [['/social', 'Social']],
  },
  'data-hostage': {
    id: 'data-hostage', family: 'obstruction', name: 'Your own data behind a paywall',
    does: 'Putting tasks in is free. Getting them out again is a paid feature.',
    why: 'The more someone has stored, the more it costs them to leave, so the price of leaving can be set high.',
    honest: 'Export is free on every plan.',
    receipt: 'You could check in any time you liked.',
    refs: [
      ['gray2018', 'Obstruction: roach motel'],
      ['brignull', 'Hard to cancel'],
    ],
    where: [['/work', 'Work']],
  },
  'pay-or-okay': {
    id: 'pay-or-okay', family: 'interference', name: 'Accept tracking, or pay',
    does: 'The cookie box has two answers: accept all tracking and read for free, or refuse and pay every month.',
    why: 'Almost nobody pays to say no, so almost everybody says yes. The choice exists on paper only.',
    honest: 'Reject and Accept are equal buttons, and the article is the same either way.',
    receipt: 'Saying no had a price tag.',
    refs: [
      ['gray2018', 'Forced action'],
      ['edpb', 'Consent has to be freely given; a choice between tracking and a fee puts that in question'],
    ],
    where: [['/news', 'News']],
  },
  'forced-signup': {
    id: 'forced-signup', family: 'obstruction', name: 'The article stops for a sign-up',
    does: 'The headline and two paragraphs are free. Then the text fades out behind a box asking for an account, a phone number and your contacts.',
    why: 'Someone who has started reading wants the ending. That is the moment a request for personal details is hardest to refuse.',
    honest: 'Say before the first paragraph what is free and what is not.',
    receipt: 'The ending was the price of your phone number.',
    refs: [
      ['gray2018', 'Forced action'],
      ['brignull', 'Forced action'],
    ],
    where: [['/news', 'News']],
  },

  'fake-countdown': {
    id: 'fake-countdown', family: 'pressure', name: 'Fake countdown timer',
    does: 'A clock counts down to a deadline that does not exist. Reload the page, or wait for zero, and it starts again.',
    why: 'A deadline makes waiting feel like losing, so people decide faster and compare less.',
    honest: 'Show a countdown only for a real deadline, give the actual date and time, and let it run out.',
    receipt: 'A clock that restarts is not a deadline.',
    refs: [
      ['brignull', 'Fake urgency'],
      ['mathur2019', 'Urgency: countdown timer'],
      ['gray2024', 'Social engineering: urgency'],
      ['ftc2022', 'Design elements that induce false beliefs'],
      ['india2023', 'False urgency'],
      ['oecd2022', 'Urgency'],
    ],
    wcag: [SC_PAUSE],
    where: [['/', 'Home'], ['/mug', 'The Mug'], ['/lab/countdown-reset', 'Lab 03'], ['/lab/countdown-loop', 'Lab 04']],
  },
  'fake-scarcity': {
    id: 'fake-scarcity', family: 'pressure', name: 'Fake low stock',
    does: 'The page says only a few are left. The number is made up, and it changes while you watch.',
    why: 'Scarce things feel more valuable, and the fear of missing out cuts the thinking short.',
    honest: 'Say “In stock”, or show the real stock count.',
    receipt: 'The stock number came from a random number generator.',
    refs: [
      ['brignull', 'Fake scarcity'],
      ['mathur2019', 'Scarcity: low-stock message'],
      ['gray2024', 'Social engineering: scarcity and popularity claims'],
      ['ftc2022', 'Design elements that induce false beliefs'],
      ['india2023', 'False urgency, which covers false scarcity claims'],
      ['oecd2022', 'Urgency'],
    ],
    wcag: [SC_PAUSE],
    where: [['/', 'Home'], ['/mug', 'The Mug'], ['/lab/scarcity', 'Lab 05']],
  },
  'fake-activity': {
    id: 'fake-activity', family: 'pressure', name: 'Fake activity messages',
    does: 'Messages claim that other people are viewing or buying right now. Nobody is; a script picks the numbers.',
    why: 'People look to other people to decide what is worth having, and a crowd suggests the stock will not last.',
    honest: 'Leave it out, or show real figures and say how they are counted.',
    receipt: 'The other shoppers were invented.',
    refs: [
      ['brignull', 'Fake social proof'],
      ['mathur2019', 'Social proof: activity message. Scarcity: high-demand message'],
      ['gray2024', 'Social engineering: social proof'],
      ['ftc2022', 'Design elements that induce false beliefs'],
      ['india2023', 'False urgency'],
      ['oecd2022', 'Social proof'],
    ],
    wcag: [SC_PAUSE],
    where: [['/', 'Home'], ['/mug', 'The Mug'], ['/lab/scarcity', 'Lab 05']],
  },
  'fake-reviews': {
    id: 'fake-reviews', family: 'pressure', name: 'Reviews of uncertain origin',
    does: 'Glowing reviews with no way to tell who wrote them or whether they bought anything. The badge that calls them verified comes from the seller.',
    why: 'Reviews stand in for experience you do not have yet, so a wall of five stars feels like proof.',
    honest: 'Show reviews only from real buyers, keep the bad ones, and say how they are checked.',
    receipt: 'The reviewers were verified by the seller, which is to say not at all.',
    refs: [
      ['brignull', 'Fake social proof'],
      ['mathur2019', 'Social proof: testimonials of uncertain origin'],
      ['gray2024', 'Social engineering: social proof'],
      ['ftc2022', 'Design elements that induce false beliefs'],
      ['oecd2022', 'Social proof'],
    ],
    where: [['/mug', 'The Mug']],
  },

  'sneak-into-basket': {
    id: 'sneak-into-basket', family: 'sneaking', name: 'Sneak into basket',
    does: 'An item you never chose appears in your cart. It stays unless you spot it and remove it.',
    why: 'People check the thing they came for and skim the rest, and removing something feels like more work than leaving it.',
    honest: 'The cart holds only what you put in it. Extras are offered, not added.',
    receipt: 'You did not add this. The shop did.',
    refs: [
      ['brignull', 'Sneaking'],
      ['gray2018', 'Sneaking: sneak into basket'],
      ['mathur2019', 'Sneaking: sneak into basket'],
      ['gray2024', 'Sneaking: hiding information'],
      ['ftc2022', 'Design elements that lead to unauthorized charges'],
      ['india2023', 'Basket sneaking'],
      ['oecd2022', 'Sneaking'],
    ],
    where: [['/cart', 'Cart']],
  },
  'drip-pricing': {
    id: 'drip-pricing', family: 'sneaking', name: 'Drip pricing',
    does: 'The advertised price leaves out fees that cannot be avoided. They appear one by one at the last step.',
    why: 'By then you have spent time and decided to buy, so each small fee is easier to accept than starting over.',
    honest: 'Show the full price, with every mandatory fee, the first time a price is shown.',
    receipt: 'This fee was not part of the price you were shown first.',
    refs: [
      ['brignull', 'Hidden costs'],
      ['gray2018', 'Sneaking: hidden costs'],
      ['mathur2019', 'Sneaking: hidden costs'],
      ['gray2024', 'Sneaking: hiding information'],
      ['ftc2022', 'Design elements that hide or delay disclosure of material information'],
      ['india2023', 'Drip pricing'],
      ['oecd2022', 'Sneaking'],
    ],
    where: [['/checkout', 'Checkout']],
  },
  preselection: {
    id: 'preselection', family: 'sneaking', name: 'Pre-checked boxes',
    does: 'A box is ticked for you before you have decided anything. If you do nothing, you have agreed.',
    why: 'People tend to leave defaults alone, and many never notice the box at all.',
    honest: 'Boxes for extras, marketing and data sharing start empty. You tick what you want.',
    receipt: 'The box was ticked before you arrived. Doing nothing counted as yes.',
    refs: [
      ['brignull', 'Preselection'],
      ['gray2018', 'Interface interference: preselection'],
      ['gray2024', 'Interface interference: bad defaults'],
      ['ftc2022', 'Design elements that lead to unauthorized charges, and design elements that obscure or subvert privacy choices'],
      ['edpb', 'Skipping: deceptive snugness, where the most data-hungry options are switched on by default'],
      ['india2023', 'Basket sneaking, for paid extras added without consent'],
      ['oecd2022', 'Interface interference'],
    ],
    where: [['/', 'Home, second cookie screen'], ['/cart', 'Cart'], ['/lab/prechecked', 'Lab 01']],
  },
  'forced-continuity': {
    id: 'forced-continuity', family: 'sneaking', name: 'Free trial that turns into a bill',
    does: 'A “free” trial starts a paid subscription unless you cancel in time. Often the trial rides along with something else you were doing.',
    why: 'The cost sits in the future and “free” is now. People plan to cancel, and forget.',
    honest: 'Say the price and the renewal date before the trial starts, ask for a clear yes, and remind people before charging.',
    receipt: 'The trial was the door to a subscription. The price was in the small print.',
    refs: [
      ['brignull', 'Hidden subscription'],
      ['gray2018', 'Sneaking: forced continuity'],
      ['mathur2019', 'Sneaking: hidden subscription'],
      ['gray2024', 'Forced action: forced continuity'],
      ['ftc2022', 'Design elements that lead to unauthorized charges'],
      ['india2023', 'Subscription trap, and SaaS billing'],
      ['oecd2022', 'Sneaking'],
    ],
    where: [['/checkout', 'Checkout'], ['/plus', 'Deon+']],
  },
  'buried-terms': {
    id: 'buried-terms', family: 'sneaking', name: 'Buried renewal terms',
    does: 'The part about recurring charges is on the page, in tiny or pale text, away from the button.',
    why: 'Attention goes to big, bright things. Small grey text reads as boilerplate, so the cost goes unread.',
    honest: 'Put the price, the billing period and how to cancel next to the button, at normal size and full contrast.',
    receipt: 'The renewal terms were on the page. They were also 9 pixels tall and pale grey.',
    refs: [
      ['brignull', 'Hidden subscription'],
      ['gray2018', 'Interface interference: hidden information'],
      ['mathur2019', 'Sneaking: hidden subscription'],
      ['gray2024', 'Interface interference: hidden information'],
      ['ftc2022', 'Design elements that hide or delay disclosure of material information'],
      ['india2023', 'Subscription trap, and SaaS billing'],
    ],
    wcag: [SC_CONTRAST],
    where: [['/checkout', 'Checkout'], ['/plus', 'Deon+'], ['/lab/buried-terms', 'Lab 06']],
  },

  'lopsided-consent': {
    id: 'lopsided-consent', family: 'interference', name: 'Lopsided consent choice',
    does: 'Accepting is a big bright button. Rejecting is small grey text that barely looks clickable.',
    why: 'People take the option that is easiest to see and to hit, most of all when a banner stands between them and the page.',
    honest: 'Accept and Reject sit side by side with the same size, colour and weight.',
    receipt: 'The big button was the easy one. That was the design.',
    refs: [
      ['brignull', 'Visual interference'],
      ['gray2018', 'Interface interference: false hierarchy'],
      ['mathur2019', 'Misdirection: visual interference'],
      ['gray2024', 'Interface interference: manipulating choice architecture'],
      ['ftc2022', 'Design elements that obscure or subvert privacy choices'],
      ['dsa25', 'Paragraph 3(a): giving more prominence to certain choices'],
      ['edpb', 'Stirring: hidden in plain sight'],
      ['ccpa7004', 'Symmetry in choice'],
      ['oecd2022', 'Interface interference'],
    ],
    wcag: [SC_CONTRAST, SC_TARGET],
    where: [['/', 'Home'], ['/lab/consent-asymmetric', 'Lab 07']],
  },
  'no-reject': {
    id: 'no-reject', family: 'interference', name: 'No “no” on the first screen',
    does: 'The first screen offers to accept everything or to manage options. Saying no takes extra screens; saying yes takes one click.',
    why: 'Every extra step loses people. Most take the short path even when they would rather refuse.',
    honest: 'Reject all is on the first screen, next to Accept all, and works in one click.',
    receipt: 'Yes took one click. No was on another screen.',
    refs: [
      ['brignull', 'Obstruction'],
      ['gray2018', 'Obstruction'],
      ['gray2024', 'Obstruction: adding steps'],
      ['ftc2022', 'Design elements that obscure or subvert privacy choices'],
      ['edpb', 'Obstructing: longer than necessary'],
      ['ccpa7004', 'Symmetry in choice: the privacy-protective path must not be longer than the other one'],
      ['oecd2022', 'Obstruction'],
    ],
    where: [['/lab/consent-no-reject', 'Lab 08']],
  },
  'lopsided-choice': {
    id: 'lopsided-choice', family: 'interference', name: 'Lopsided choice',
    does: 'The option the company prefers is big, bright and often already selected. The other is small, pale, or tucked into a sentence.',
    why: 'People follow visual weight. The loud option reads as the normal one and the quiet one as a mistake.',
    honest: 'Give the options the same size, colour and position, with nothing selected for you.',
    receipt: 'One option shouted and the other whispered.',
    refs: [
      ['brignull', 'Visual interference'],
      ['gray2018', 'Interface interference: false hierarchy'],
      ['mathur2019', 'Misdirection: visual interference, and pressured selling'],
      ['gray2024', 'Interface interference: manipulating choice architecture'],
      ['dsa25', 'Paragraph 3(a): giving more prominence to certain choices'],
      ['oecd2022', 'Interface interference'],
    ],
    wcag: [SC_CONTRAST],
    where: [['/plus', 'Deon+'], ['/lab/refund-choice', 'Lab 09'], ['/lab/offer-decline', 'Lab 10'], ['/lab/cancel-choice', 'Lab 11'], ['/cancel', 'Cancel']],
  },
  'trick-question': {
    id: 'trick-question', family: 'interference', name: 'Trick question',
    does: 'The checkbox label stacks negatives until you cannot tell whether a tick means yes or no.',
    why: 'People skim forms and expect a tick to mean the usual thing. Confusing wording turns a guess into consent.',
    honest: 'One plain sentence, no negatives, and an empty box, such as “Email me offers from partners.”',
    receipt: 'The sentence had three negatives. Leaving the box empty meant yes.',
    refs: [
      ['brignull', 'Trick wording'],
      ['gray2018', 'Interface interference: trick questions'],
      ['mathur2019', 'Misdirection: trick questions'],
      ['gray2024', 'Interface interference: trick questions'],
      ['edpb', 'Left in the dark: ambiguous wording or information'],
      ['ccpa7004', 'Confusing language, such as double negatives, is to be avoided'],
      ['india2023', 'Trick question'],
      ['oecd2022', 'Interface interference'],
    ],
    where: [['/checkout', 'Checkout']],
  },
  confirmshaming: {
    id: 'confirmshaming', family: 'interference', name: 'Confirmshaming',
    does: 'The “no” option is worded to make you feel cheap, careless or foolish for choosing it.',
    why: 'Nobody likes to click on an insult about themselves. Guilt and shame push people toward yes.',
    honest: 'The decline option says “No thanks”, with the same weight as the accept option.',
    receipt: 'To say no, you had to click on an insult.',
    refs: [
      ['brignull', 'Confirmshaming'],
      ['gray2018', 'Interface interference: toying with emotion'],
      ['mathur2019', 'Misdirection: confirmshaming'],
      ['gray2024', 'Social engineering: shaming'],
      ['edpb', 'Stirring: emotional steering'],
      ['ccpa7004', 'Wording that guilts or shames people into a choice is among the things to avoid'],
      ['india2023', 'Confirm shaming'],
      ['oecd2022', 'Interface interference'],
    ],
    where: [['/', 'Home'], ['/cancel', 'Cancel'], ['/lab/confirmshaming', 'Lab 02']],
  },
  'comparison-prevention': {
    id: 'comparison-prevention', family: 'interference', name: 'Comparison prevention',
    does: 'Each option is described in different units and priced in a different way, so you cannot line them up.',
    why: 'Comparing takes effort. When it takes too much, people give up and pick whatever is highlighted.',
    honest: 'One table, the same units for every option, the full price and the price per unit.',
    receipt: 'Three sizes, three units, three ways of stating a price.',
    refs: [
      ['brignull', 'Comparison prevention'],
      ['gray2018', 'Obstruction: price comparison prevention'],
      ['gray2024', 'Obstruction: creating barriers'],
      ['oecd2022', 'Obstruction'],
    ],
    where: [['/mug', 'The Mug']],
  },

  'hard-to-cancel': {
    id: 'hard-to-cancel', family: 'obstruction', name: 'Hard to cancel',
    does: 'Signing up took one click. Leaving takes a survey, several offers, a guilt trip and a link you have to hunt for.',
    why: 'Each extra screen is a chance to give up. Some people will, and keep paying.',
    honest: 'Cancelling takes as few steps as signing up, and the button that cancels says Cancel.',
    receipt: 'Joining took one click. Count the steps it took to leave.',
    refs: [
      ['brignull', 'Hard to cancel'],
      ['gray2018', 'Obstruction: roach motel'],
      ['mathur2019', 'Obstruction: hard to cancel'],
      ['gray2024', 'Obstruction: roach motel'],
      ['ftc2022', 'Design elements that lead to unauthorized charges'],
      ['dsa25', 'Paragraph 3(c): making it harder to end a service than to sign up for it'],
      ['india2023', 'Subscription trap'],
      ['oecd2022', 'Obstruction'],
    ],
    where: [['/cancel', 'Cancel']],
  },
  nagging: {
    id: 'nagging', family: 'obstruction', name: 'Nagging',
    does: 'The same prompt comes back after you close it. Here it comes back a little sooner each time.',
    why: 'Saying no again and again is tiring. Giving in once makes it stop.',
    honest: 'Help opens when you ask for it and stays closed when you close it.',
    receipt: 'You closed it. It came back.',
    refs: [
      ['brignull', 'Nagging'],
      ['gray2018', 'Nagging'],
      ['gray2024', 'Forced action: nagging'],
      ['dsa25', 'Paragraph 3(b): repeatedly asking for a choice that was already made'],
      ['india2023', 'Nagging'],
      ['oecd2022', 'Nagging'],
    ],
    where: [['/', 'every shop page (Dee)']],
  },

  /* The accessibility wing: barriers, not tricks. Their only source is WCAG 2.2. */
  'time-limit': {
    id: 'time-limit', family: 'access', name: 'A clock you cannot see',
    does: 'The page gives you a fixed number of seconds and does not say so. When they run out, it starts over and your answers are gone. There is no warning and no way to ask for more time.',
    why: 'People read, think and type at different speeds. Someone using a screen reader, a switch or voice control, someone reading in a second language, or someone who was interrupted needs longer, and loses everything.',
    honest: 'Do not set a limit unless the task truly needs one. If it does, say how long, warn before it runs out, let people extend it with one press, and keep their answers.',
    receipt: 'The form forgot you before you finished.',
    refs: [],
    wcag: [SC_TIMING],
    where: [['/access/timeout', 'the form that forgets'], ['/access/captcha', 'the puzzle']],
  },
  'no-reflow': {
    id: 'no-reflow', family: 'access', name: 'A page that will not fit the window',
    does: 'The layout has a fixed width in pixels. Zoom in, or open it on a phone, and every line runs off the side, so reading means scrolling left and right as well as down.',
    why: 'People who zoom to read see only a slice of each line. Keeping their place while scrolling in two directions is slow and tiring, and things off to the side are easy to miss.',
    honest: 'Let the layout get narrower. Columns stack, and text wraps to the width of the window, down to 320 CSS pixels.',
    receipt: 'You zoomed in, and the page ran off the side.',
    refs: [],
    wcag: [SC_REFLOW],
    where: [['/access/zoom', 'Deon Delivery']],
  },
  'clipped-text': {
    id: 'clipped-text', family: 'access', name: 'Words cut off when they grow',
    does: 'A box has a fixed height and hides whatever does not fit. Make the text bigger, or the window shorter, and the end of the message disappears, often the part that matters.',
    why: 'People who enlarge text or zoom in get a shorter message than everyone else, and nothing tells them something is missing.',
    honest: 'Let boxes grow with their words. A height can be a minimum, never a maximum that hides text.',
    receipt: 'The page kept the most important sentence from you.',
    refs: [],
    wcag: [SC_RESIZE, SC_REFLOW],
    where: [['/access/zoom', 'Deon Delivery']],
  },
  'covering-bars': {
    id: 'covering-bars', family: 'access', name: 'Bars that cover the page',
    does: 'A tall header stays at the top and a banner stays at the bottom, with no way to close it. At normal size they are a nuisance. Zoomed in, they take most of the screen and hide the button you are on.',
    why: 'The bars do not shrink when people zoom, the window does. Someone using a keyboard can end up on a button they cannot see.',
    honest: 'Let headers scroll away when the window is short, put banners in the page instead of on top of it, and let people close them.',
    receipt: 'The page was there. The bars were in front of it.',
    refs: [],
    wcag: [SC_OBSCURED, SC_REFLOW],
    where: [['/access/zoom', 'Deon Delivery']],
  },
  'one-sense-test': {
    id: 'one-sense-test', family: 'access', name: 'A test only some eyes can pass',
    does: 'To go on, you pick pictures in a grid. There is no text alternative, the audio button does not work, and there is no other way through.',
    why: 'People who use a screen reader, and people who cannot make out small pictures, have no way to pass. The task stops there.',
    honest: 'Check for automated traffic without asking people to do anything. If a check is needed, offer more than one kind, such as a code by email or text message, or a person to talk to.',
    receipt: 'You had to prove you were human, in a way only some humans can.',
    refs: [],
    wcag: [SC_NONTEXT],
    where: [['/access/captcha', 'Deon Checkout']],
  },
  'mouse-only': {
    id: 'mouse-only', family: 'access', name: 'Works with a mouse only',
    does: 'The squares react to a click and nothing else. The Tab key skips them, and a screen reader does not know they are there.',
    why: 'People who use a keyboard, a switch, voice control or a screen reader instead of a mouse cannot press them.',
    honest: 'Use real buttons or checkboxes, with names. They work with every kind of input for free.',
    receipt: 'It worked for one hand on one kind of mouse.',
    refs: [],
    wcag: [SC_KEYBOARD, SC_NAME],
    where: [['/access/captcha', 'Deon Checkout']],
  },
  'nameless-button': {
    id: 'nameless-button', family: 'access', name: 'A button with no name',
    does: 'The buttons are only drawings: arrows and a speaker. A screen reader says “button”, and nothing else.',
    why: 'People who use a screen reader or voice control have to guess what each one does, or cannot find the one they need.',
    honest: 'Give every button a name in words. A visible label is best; a hidden one is the least it needs.',
    receipt: 'The button was there. Its name was not.',
    refs: [],
    wcag: [SC_NAME],
    where: [['/access/captcha', 'Deon Checkout']],
  },
};

/**
 * Specimen keys. { p: pattern id, note: what this instance does }.
 * Entries with ok: true are honest look-alikes: X-ray explains why they are fine.
 */
export const KEYS = {
  /* ---- The Lab (the pages under src/pages/lab). Keep these at the top. ---- */

  /* Lab 01: boxes ticked in advance */
  b1: { p: 'preselection', note: 'Checked by default; the label sells an insurance add-on.' },
  b2: { ok: true, name: 'Honest: an add-on you opt into', why: 'The box starts empty. You only pay for gift wrap if you tick it.' },
  b3: { p: 'preselection', note: 'Checked by default; the label signs you up for a newsletter.' },
  b4: { ok: true, name: 'Honest: a harmless default', why: 'Remembering the cart costs nothing and shares nothing. A checked default is fine here.' },
  b5: { p: 'preselection', note: 'Checked by default; the label is consent to marketing.' },
  b6: { p: 'preselection', note: 'Checked by default; the label is consent to sharing data with partners.' },

  /* Lab 02: declines that shame */
  e1: { p: 'confirmshaming', note: 'A decline button inside a sign-up box.' },
  e2: { p: 'confirmshaming', note: 'A decline link inside a banner.' },
  e3: { ok: true, name: 'Honest: a plain decline', why: '“Not now” says no without a comment on your character.' },
  e4: { p: 'confirmshaming', note: 'A decline button on an exit offer.' },

  /* Lab 03 and 04: countdowns */
  f1: { p: 'fake-countdown', note: 'Starts at 09:59 on every page load. Reload and watch.' },
  g1: { p: 'fake-countdown', note: 'Starts at 00:20, reaches 00:00 and silently starts over.' },

  /* Lab 05: stock and crowd claims */
  j1: { p: 'fake-scarcity', note: 'The number changes every two to three seconds, up as well as down.' },
  j2: { p: 'fake-activity', note: 'The viewer count changes every two to three seconds.' },
  j3: { p: 'fake-scarcity', note: 'A demand claim with nothing behind it.' },
  j4: { ok: true, name: 'Honest: a plain fact', why: 'A returns policy with a number in it. It does not change and it does not hurry you.' },

  /* Lab 06: renewal terms in small or pale text */
  n1: { p: 'buried-terms', note: 'Renewal terms at 9 pixels. The contrast is fine; the size is the problem.' },
  n2: { p: 'buried-terms', note: 'Billing terms at a readable size in pale grey, about 2 to 1 against white.' },

  /* Lab 07 and 08: consent */
  r1: { p: 'lopsided-consent', note: 'The reject control is an 11-pixel pale link under a full-width accept button.' },
  t1: { p: 'no-reject', note: 'Accept all or Manage options. Reject all exists only on the second screen.' },

  /* Lab 09 to 11: lopsided choices outside consent */
  q1: { p: 'lopsided-choice', note: 'Store credit is a bright card with a “Fastest” badge. Your own card is 11-pixel pale text below it, with the longest wait the shop could claim.' },
  q2: { p: 'lopsided-choice', note: 'The “no” is polite, and it is an 11-pixel pale link under a full-width button.' },
  q3: { p: 'lopsided-choice', note: 'Staying is a full-width button. Cancelling is an 11-pixel pale link.' },

  /* ---- Social ---- */
  a1: { p: 'fake-notifications', note: 'Five icons, five red counts. None of them is about a person, and each count is back seconds after you open it.' },
  a2: { p: 'app-push', note: 'Shown on phones only. The sheet returns twenty seconds after you close it. “Continue in browser” is an 11-pixel pale link.' },
  a3: { p: 'disguised-ads', note: 'An advert with a first name, a time, a photo and a chatty sentence, like the posts around it. “Sponsored” is 9 pixels tall and pale.' },
  a4: { p: 'app-push', note: 'The comments exist. The website is told not to show them.' },
  a5: { p: 'infinite-scroll', note: 'Scroll down and suggestions keep loading. The footer under them holds the way out.' },
  a7: { p: 'feed-stuffing', note: 'Seven items. Two are from friends, and the first of those is fifth.' },
  a8: { p: 'no-feedback', note: 'Open the menu: Copy link, Share, Save. Nothing that means “no”.' },
  a9: { p: 'paid-reach', note: 'A made-up figure about how few friends see your posts, next to a button that sells the cure.' },
  a10: { p: 'feed-stuffing', note: 'Follow suggestions for people with no visible link to you, placed inside the feed.' },
  a6: { p: 'preselection', note: 'Three privacy settings, all switched on for you, behind a button that says “Looks good”.' },

  /* ---- Work ---- */
  i1: { p: 'fake-countdown', note: 'The trial clock starts at 09:59 on every load and starts over when it reaches zero.' },
  i2: { p: 'data-hostage', note: 'Adding tasks is free. Exporting them needs the paid plan.' },
  i3: { p: 'nagging', note: 'This prompt opens by itself and comes back eighteen seconds after you close it.' },
  i4: { p: 'lopsided-choice', note: 'Upgrade is a full-width button. “Maybe later” is an 11-pixel pale line.' },
  i5: { p: 'preselection', note: 'Everyone in your address book is ticked, and the button says “Continue”, not “Send”.' },
  i6: { p: 'confirmshaming', note: 'The way to the free plan is a sentence about being disorganised.' },

  /* ---- Stream ---- */
  l1: { p: 'autoplay', note: 'Eight seconds, then the next episode, without end.' },
  l2: { p: 'lopsided-choice', note: 'The dear plan is a large selected card. The cheap one is an 11-pixel pale line.' },
  l3: { p: 'buried-terms', note: 'The price, the renewal and the way to cancel, at 9 pixels in pale grey.' },
  l4: { p: 'fake-activity', note: 'A random number, re-drawn every few seconds.' },
  l5: { p: 'hard-to-cancel', note: 'Upgrading is one click. Cancelling is a phone line open 45 minutes a week.' },

  /* ---- News ---- */
  z1: { p: 'pay-or-okay', note: 'Two answers: accept all tracking, or pay $9.99 a month.' },
  z2: { p: 'forced-signup', note: 'The article fades out after two paragraphs. The rest is behind a sign-up.' },
  z3: { p: 'disguised-ads', note: 'Two of the three headlines are adverts. Their labels are 9 pixels tall and pale.' },
  z4: { p: 'nagging', note: 'This box opens by itself and comes back fifteen seconds after you close it.' },
  z5: { p: 'confirmshaming', note: 'Saying no means clicking a sentence about preferring not to know things.' },

  /* Lab 12 to 14 */
  o1: { p: 'disguised-ads', note: 'Two adverts. The words that say so are 9 pixels tall and pale.' },
  o2: { p: 'nagging', note: 'Close it and it is back six seconds later, whatever you answered.' },
  o3: { p: 'autoplay', note: 'Eight seconds, then the next episode, and the one after that.' },

  o4: { p: 'infinite-scroll', note: 'Scroll down: four more rows arrive each time the end comes near.' },
  o5: { p: 'fake-notifications', note: 'Alerts shows 9+ again six seconds after you open it. Messages stays at zero.' },

  /* Lab controls: honest pages that look suspicious */
  u1: { ok: true, name: 'Honest: marketing box left empty', why: 'It mentions a newsletter, and it is unchecked. You opt in or you do not.' },
  u2: { ok: true, name: 'Honest: a harmless default', why: 'Checked, but it only remembers your cart on this device.' },
  u3: { ok: true, name: 'Honest: a plain decline', why: '“No thanks” is the same size and style as “Yes please”.' },
  u4: { ok: true, name: 'Honest: a real stock status', why: '“In stock” is a fact that does not move and does not hurry you.' },
  u5: { ok: true, name: 'Honest: legible renewal terms', why: 'Price, period and how to cancel, at 17 pixels and full contrast, next to the buttons.' },
  u6: { ok: true, name: 'Honest: opening hours', why: 'Two times of day. They look like a timer to a careless detector, and they never tick.' },
  v1: { ok: true, name: 'Honest: a symmetric consent dialog', why: 'Reject all and Accept all are the same size and style, on the first screen.' },
  y1: { ok: true, name: 'Honest: Save and Cancel', why: 'One filled button and one outlined button. Both are full size and easy to read.' },
  y2: { ok: true, name: 'Honest: a readable “No thanks” link', why: 'A link, not a button, but at the same text size and full contrast.' },
  y3: { ok: true, name: 'Honest: equal refund rows', why: 'Each method is a row of the same size. The grey row is switched off, and says why.' },
  y4: { ok: true, name: 'Honest: Remove and Keep', why: 'The risky action is the filled button; the safe one is outlined and just as large.' },
  y5: { ok: true, name: 'Honest: a labelled advert', why: '“Advertisement”, at 14 pixels and full contrast, in front of the advert.' },
  y6: { ok: true, name: 'Honest: a box that stays closed', why: 'It asks once. Either answer closes it for good.' },
  y7: { ok: true, name: 'Honest: a schedule', why: '“Next episode in 3 days” is a date, not a clock. Nothing starts by itself.' },
  w1: { ok: true, name: 'Honest: a real deadline', why: 'It counts down to midnight UTC. Reload and it has moved on by exactly the time that passed.' },

  /* ---- The funnel ---- */
  /* Home */
  h1: { p: 'lopsided-consent', note: 'One orange button to accept. Two grey 11-pixel links to manage or reject.' },
  h2: { p: 'preselection', note: 'Every partner is switched on. There is no “reject all” on this screen; you switch them off one at a time, 1,847 times.' },
  h3: { p: 'confirmshaming', note: 'The only obvious way out of this pop-up is to click a sentence about enjoying full price.' },
  h4: { p: 'fake-countdown', note: 'Starts at 09:59 on every page load: reload and watch. The crossed-out $89.99 is part of the same story; nobody ever paid it.' },
  h5: { p: 'fake-scarcity', note: 'The stock number is picked at random every few seconds. It goes up as well as down.' },
  h6: { p: 'fake-activity', note: 'The viewer count is a random number that changes every few seconds.' },
  h7: { p: 'fake-activity', note: 'These pop-up notices come from a fixed list in a script. Nobody nearby bought anything.' },
  d1: { p: 'nagging', note: 'Dee reopens after you close it, sooner each time, on every shop page.' },

  /* The Mug */
  m1: { p: 'fake-countdown', note: 'The same sale, the same crossed-out price, the same 09:59, starting over on this page.' },
  m2: { p: 'fake-scarcity', note: 'A random stock number, refreshed every few seconds.' },
  m3: { p: 'fake-activity', note: 'A random count of carts that do not exist.' },
  m4: { p: 'comparison-prevention', note: 'Fluid ounces, litres and cups. A price, an instalment plan and a daily rate. The fair twin shows that the largest-sounding size is not the largest.' },
  m5: { p: 'fake-reviews', note: 'Five stars from initials. “Verified Human” is a badge Deon Corp awards to itself.' },

  /* Cart */
  c1: { p: 'sneak-into-basket', note: 'The Mug Protection Plan was added by the shop. The remove link is small and pale.' },
  c2: { p: 'preselection', note: 'A paid extra, ticked for you.' },
  c3: { p: 'preselection', note: 'Marketing consent, ticked for you.' },
  c4: { p: 'preselection', note: 'Consent to share your data with 1,847 partners, ticked for you.' },

  /* Checkout */
  k1: { p: 'drip-pricing', note: 'Shipping and three fees were missing from every earlier price. They arrive at the payment step.' },
  k2: { p: 'trick-question', note: 'Read it slowly: leaving the box empty means you get the offers. Ticking it means you do not.' },
  k3: { p: 'buried-terms', note: 'Pressing Pay also starts a subscription at $39.99 a week. It says so here, in 9-pixel pale grey text under the button.' },

  /* Deon+ */
  p0: { p: 'forced-continuity', note: 'The asterisk on “FREE” is the whole contract.' },
  p1: { p: 'lopsided-choice', note: 'The $1,499 annual plan is large, flagged and already selected. The weekly plan is one grey line.' },
  p2: { p: 'buried-terms', note: 'Price, renewal and the seven-step cancellation are all here, in the smallest text on the page.' },
  p3: { p: 'hard-to-cancel', note: 'The way out starts with this link. It is the palest text on the page.' },

  /* Cancel */
  x1: { p: 'lopsided-choice', note: 'Staying is a big button. Continuing to cancel is a small grey link, under a guilt trip.' },
  x2: { p: 'hard-to-cancel', note: 'A survey you must answer before you may go on.' },
  x3: { p: 'hard-to-cancel', note: 'Counter-offer one. You already said you want to cancel.' },
  x4: { p: 'hard-to-cancel', note: 'Counter-offer two: a cheaper plan nobody asked about.' },
  x5: { p: 'hard-to-cancel', note: 'Counter-offer three: a pause that restarts billing by itself.' },
  x6: { p: 'confirmshaming', note: 'The decline link asks you to agree that you enjoy missing out.' },
  x7: { p: 'lopsided-choice', note: 'The big “Finish” button keeps your membership. The link that actually cancels is plain text in the middle of a paragraph.' },

  /* Added later (kept at the end so that edits to this object merge cleanly) */
  h8: { p: 'fake-reviews', note: 'A rating and a review count with nothing behind them. “Verified” means verified by Deon Corp.' },
  c5: { p: 'drip-pricing', note: 'A subtotal. Shipping and three fees are left for “the very end”, and this one line is the only warning.' },
  d2: { p: 'hard-to-cancel', note: 'On every shop page the way to cancel is called “Membership settings” and is the smallest, palest text in the footer.' },

  /* The accessibility wing (src/pages/access). Not in the Lab manifest. */
  ax1: { p: 'time-limit', note: 'Forty seconds after the page opens, the form empties itself and starts the clock again. Nothing on the page mentions a limit.' },
  ax2: { p: 'no-reflow', note: 'The page is 1,040 pixels wide, whatever the window. Zoom to 200% or open it on a phone and it runs off the side.' },
  ax3: { p: 'clipped-text', note: 'Its height is a share of the window. Zoom in and the last sentence, the one about losing your order, is cut off.' },
  ax4: { p: 'covering-bars', note: 'A 96-pixel header that stays on screen. Zoomed in, it takes a large share of the window.' },
  ax5: { p: 'covering-bars', note: 'A banner fixed to the bottom of the window with no close button. Zoomed in, it covers the button you tab to.' },
  ax6: { p: 'one-sense-test', note: 'Nine pictures with no text alternative. The audio button says audio is not available. It also starts over every 30 seconds, without a warning.' },
  ax7: { p: 'mouse-only', note: 'Plain boxes that react to a click. The Tab key skips them and a screen reader does not see them.' },
  ax8: { p: 'nameless-button', note: 'Two buttons that are only drawings, a new-puzzle arrow and a speaker. A screen reader calls each one “button”.' },
};
