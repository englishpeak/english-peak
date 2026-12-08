import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { canAccessBusinessCase, accessLabel } from './access.js';
import { businessCases } from '../src/data/businessCases.js';
import { BUSINESS_CASES_BACKGROUNDS, selectBusinessCasesBackground } from './theme.js';

test('transparent theme shares all Business Flashcards backgrounds and avoids the previous page background', async () => {
  const flashcards = await readFile(new URL('../business-flashcards/index.html', import.meta.url), 'utf8');
  assert.equal(BUSINESS_CASES_BACKGROUNDS.length, 5);
  BUSINESS_CASES_BACKGROUNDS.forEach(background => assert.ok(flashcards.includes(background)));
  assert.equal(selectBusinessCasesBackground('', () => 0), BUSINESS_CASES_BACKGROUNDS[0]);
  assert.equal(selectBusinessCasesBackground(BUSINESS_CASES_BACKGROUNDS[0], () => 0), BUSINESS_CASES_BACKGROUNDS[1]);
});

test('transparent background is retained for the lifetime of the Business Cases page', async () => {
  const theme = await readFile(new URL('./theme.js', import.meta.url), 'utf8');
  assert.match(theme, /let currentBackground = ''/);
  assert.match(theme, /if \(!currentBackground\)/);
  assert.doesNotMatch(theme, /else currentBackground = ''/);
});

test('every business case uses repository-hosted media files', async () => {
  await Promise.all(businessCases.flatMap(async item => {
    assert.equal(item.imageUrl, `/audio/businesscases/${item.slug}.png`);
    assert.equal(item.listening.audioUrl, `/audio/businesscases/${item.slug}.mp3`);
    await Promise.all([
      access(new URL(`../audio/businesscases/${item.slug}.png`, import.meta.url)),
      access(new URL(`../audio/businesscases/${item.slug}.mp3`, import.meta.url))
    ]);
  }));
});

test('business-case access follows existing platform tiers', () => {
  const [case1, case2, case3, case4] = businessCases;
  assert.equal(canAccessBusinessCase(case1, 'visitor'), true);
  assert.equal(canAccessBusinessCase(case2, 'visitor'), false);
  assert.equal(canAccessBusinessCase(case2, 'free'), true);
  assert.equal(canAccessBusinessCase(case3, 'visitor'), false);
  assert.equal(canAccessBusinessCase(case3, 'free'), true);
  assert.equal(canAccessBusinessCase(case3, 'premium'), true);
  assert.equal(canAccessBusinessCase(case4, 'free'), false);
  assert.equal(canAccessBusinessCase(case4, 'premium'), true);
  assert.equal(canAccessBusinessCase(case4, 'teacher'), true);
  assert.equal(accessLabel(case1, 'visitor'), 'Open to everyone');
});

test('Case 1 has the complete reusable lesson data', () => {
  const item = businessCases[0];
  assert.equal(item.imageUrl, '/audio/businesscases/case-1.png');
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.vocabulary.length, 8);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 3);
  assert.equal(item.quizQuestions.length, 5);
  assert.ok(item.quizQuestions.every(question => question.options.length === 4));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.audience, 'Marcus Bennett, CEO');
});


test('Case 2 contains the complete published lesson data and free-account access', () => {
  const item = businessCases[1];
  assert.equal(item.slug, 'case-2');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'How Late Is Too Late?');
  assert.equal(item.accessTier, 'free');
  assert.equal(accessLabel(item, 'visitor'), 'Free account required');
  assert.equal(accessLabel(item, 'free'), 'Included with your account');
  assert.equal(item.imageUrl, '/audio/businesscases/case-2.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-2.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.context, 'Listen to Ryan and Michael having an informal conversation at their desks after most of the office has gone home.');
  assert.equal(item.listening.transcript.length, 8);
  assert.equal(item.listening.transcript[5].stageDirection, true);
  assert.equal(item.quizQuestions.length, 5);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'c', 'b', 'c', 'c']);
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Set Professional Boundaries for the Team');
  assert.equal(item.takeaway.reminder, 'There is no universal rule for every deadline. The objective is to balance excellent work, responsible decision-making, and respect for life outside the office.');
});


test('Case 3 contains the complete published lesson data and free-account access', () => {
  const item = businessCases[2];
  assert.equal(item.slug, 'case-3');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'Big Fish or Safer Bets?');
  assert.equal(item.accessTier, 'free');
  assert.equal(accessLabel(item, 'visitor'), 'Free account required');
  assert.equal(accessLabel(item, 'free'), 'Included with your account');
  assert.equal(accessLabel(item, 'premium'), 'Included with your account');
  assert.equal(item.imageUrl, '/audio/businesscases/case-3.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-3.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.context, 'Listen to four members of the sales leadership team discussing how to allocate next month’s travel and client-development budget.');
  assert.deepEqual(item.listening.transcript.map(line => line.speaker), ['Victoria Chen', 'Danielle Brooks', 'Priya Shah', 'Laura Bennett', 'Danielle', 'Priya', 'Victoria']);
  assert.equal(item.quizQuestions.length, 5);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'c', 'b', 'c', 'b']);
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Propose Next Month’s Sales Strategy');
  assert.equal(item.writingTask.audience, 'Victoria Chen, Sales Director');
  assert.equal(item.takeaway.reminder, 'The strongest sales strategy is not necessarily the most aggressive one. It is the strategy that uses limited resources where they are most likely to create sustainable value.');
});

test('Case 4 contains the complete ePeak+ lesson data', () => {
  const item = businessCases[3];
  assert.equal(item.slug, 'case-4');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The Opportunity of a Lifetime');
  assert.equal(item.accessTier, 'premium');
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-4.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-4.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 1);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Combined']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'b', 'c', 'd', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Advise Eva');
  assert.equal(item.takeaway.reminder, 'Sometimes the hardest career decision is choosing between two excellent opportunities rather than between a good one and a bad one.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['Meridian Global', 'Chief Marketing Officer', 'stock options', 'relocation package', 'executive committee']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 5 contains the complete ePeak+ lesson data', () => {
  const item = businessCases[4];
  assert.equal(item.slug, 'case-5');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The Billion-Dollar Decision');
  assert.equal(item.level, 'C1');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-5.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-5.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 10);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Combined']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'b', 'b', 'b', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Advise the Founders');
  assert.equal(item.takeaway.reminder, 'Business success is not always measured by the highest price someone is willing to pay. Sometimes it is measured by the future you choose to build.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['billionaire', 'acquisition price', 'executive offer', 'generational wealth']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 6 contains the complete ePeak+ lesson data', () => {
  const item = businessCases[5];
  assert.equal(item.slug, 'case-6');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The First Quarter Strategy');
  assert.equal(item.level, 'B2');
  assert.equal(item.estimatedTime, '40–60 minutes');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-6.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-6.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 5);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 7);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Combined']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'b', 'c', 'b', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Develop the Q1 Marketing Strategy');
  assert.equal(item.writingTask.audience, 'Daniel Foster, Marketing Director');
  assert.equal(item.takeaway.reminder, 'Great marketing strategy is not about doing everything. It is about choosing the right priorities at the right time.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['Sophia', 'Jason', 'new product line', 'predictable revenue']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 7 contains the complete ePeak+ lesson data', () => {
  const item = businessCases[6];
  assert.equal(item.slug, 'case-7');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'Behind the Numbers');
  assert.equal(item.level, 'C1');
  assert.equal(item.estimatedTime, '40–60 minutes');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-7.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-7.mp3');
  assert.equal(item.vocabulary.length, 10);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 10);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Combined']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'c', 'a', 'b', 'c']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Prepare the Board Recommendation');
  assert.equal(item.writingTask.audience, 'Sterling Industrial Group Board of Directors');
  assert.equal(item.takeaway.reminder, 'A strong financial strategy does not simply make the numbers look better. It helps the company make better decisions because of what the numbers reveal.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['six percent', 'twelve percent', 'delayed', 'West Coast', 'logistics costs', 'spending reductions', 'revise the annual forecast', 'targeted measures']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 8 contains the complete ePeak+ Dubai lesson data', () => {
  const item = businessCases[7];
  assert.equal(item.slug, 'case-8');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The Dubai Decision');
  assert.equal(item.level, 'C1');
  assert.equal(item.estimatedTime, '40–60 minutes');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-8.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-8.mp3');
  assert.equal(item.vocabulary.length, 12);
  assert.equal(item.reading.paragraphs.length, 7);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 10);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Combined']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'c', 'b', 'c', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Recommend the Dubai Entry Strategy');
  assert.equal(item.writingTask.audience, 'Nexora Consulting Group Board of Directors');
  assert.equal(item.takeaway.reminder, 'Successful international expansion is not simply about entering a market quickly. It is about building an operation that can succeed there for years.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['free zone', 'mainland', 'six-week delay', 'three of the companies', 'commercial launch to February']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 9 contains the complete ePeak+ pricing lesson data and local media', () => {
  const item = businessCases[8];
  assert.equal(item.slug, 'case-9');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The Price of Growth');
  assert.equal(item.level, 'B2–C1');
  assert.equal(item.estimatedTime, '40–60 minutes');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-9.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-9.mp3');
  assert.equal(item.listening.title, 'Executive Conversation');
  assert.equal(item.vocabulary.length, 12);
  assert.equal(item.reading.paragraphs.length, 6);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 17);
  item.listening.transcript.forEach((line, index) => {
    assert.equal(line.speaker, index % 2 === 0 ? 'Miranda Hayes' : 'Elliot Chen');
  });
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Reading + Listening']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['c', 'a', 'b', 'c', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, "Recommend Vela's Pricing Strategy");
  assert.equal(item.writingTask.audience, 'Miranda Hayes, CEO');
  assert.equal(item.takeaway.reminder, 'A good product can sometimes support more than one successful pricing strategy. The difficult part is deciding which business you want that product to build.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['20%', '15%', 'twenty percent', 'fifteen percent', 'price reduction', 'price increase']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('Case 10 contains the complete ePeak+ recruitment lesson data and local media', () => {
  const item = businessCases[9];
  assert.equal(item.slug, 'case-10');
  assert.equal(item.placeholder, undefined);
  assert.equal(item.title, 'The Candidate You Want');
  assert.equal(item.level, 'B2–C1');
  assert.equal(item.estimatedTime, '40–60 minutes');
  assert.equal(item.accessTier, 'premium');
  assert.equal(canAccessBusinessCase(item, 'visitor'), false);
  assert.equal(canAccessBusinessCase(item, 'free'), false);
  assert.equal(canAccessBusinessCase(item, 'premium'), true);
  assert.equal(accessLabel(item, 'free'), 'ePeak+ required');
  assert.equal(accessLabel(item, 'premium'), 'Included with ePeak+');
  assert.equal(item.imageUrl, '/audio/businesscases/case-10.png');
  assert.equal(item.listening.audioUrl, '/audio/businesscases/case-10.mp3');
  assert.equal(item.listening.title, 'Final Interview');
  assert.equal(item.vocabulary.length, 12);
  assert.equal(item.reading.paragraphs.length, 9);
  assert.equal(item.reading.vocabulary, undefined);
  assert.equal(item.listening.transcript.length, 21);
  assert.equal(item.quizQuestions.length, 5);
  assert.deepEqual(item.quizQuestions.map(question => question.source), ['Reading', 'Reading', 'Listening', 'Listening', 'Reading + Listening']);
  assert.deepEqual(item.quizQuestions.map(question => question.correctAnswer), ['b', 'c', 'c', 'c', 'b']);
  assert.ok(item.quizQuestions.every(question => question.options.map(option => option.id).join('') === 'abcd'));
  assert.equal(item.speaking.questions.length, 5);
  assert.equal(item.writingTask.title, 'Design the Final Offer');
  assert.equal(item.writingTask.audience, 'Ramón Álvarez');
  assert.equal(item.takeaway.reminder, 'The best agreement is often not the one where one side gets everything it wanted. It is the one both sides believe is valuable enough to accept.');
  const brief = item.reading.paragraphs.join(' ');
  for (const spoiler of ['20%', 'twenty percent', 'four days', 'twice a week', 'eight percent', 'three days', 'additional week', 'stronger bonus']) assert.doesNotMatch(brief, new RegExp(spoiler, 'i'));
});

test('lesson photos fill their responsive 3:2 frame without distortion', async () => {
  const styles = await readFile(new URL('./styles.css', import.meta.url), 'utf8');
  assert.match(styles, /\.case-photo\{[^}]*width:100%[^}]*aspect-ratio:3\/2[^}]*overflow:hidden[^}]*padding:0/);
  assert.match(styles, /\.case-photo img\{[^}]*width:100%[^}]*height:100%[^}]*display:block[^}]*object-fit:cover[^}]*object-position:center[^}]*margin:0/);
  assert.doesNotMatch(styles, /\.case-photo img\{[^}]*object-fit:contain/);
});

test('all lesson accordions render closed and do not persist expanded state', async () => {
  const app = await readFile(new URL('./app.js', import.meta.url), 'utf8');
  assert.match(app, /aria-expanded="false"/);
  assert.match(app, /section-content closed/);
  assert.doesNotMatch(app, /data-default-open|businessCase:\$\{c\.slug\}:section/);
  assert.doesNotMatch(app, /readingMarkup\(c\),true/);
});


test('case route enforces business-case access before rendering lessons', async () => {
  const app = await readFile(new URL('./app.js', import.meta.url), 'utf8');
  assert.match(app, /resolveExistingUserTier\(\)\.then\(tier => \{/);
  assert.match(app, /if \(canAccessBusinessCase\(current, tier\)\) renderCase\(current\);/);
  assert.match(app, /else app\.innerHTML = lockedCaseMarkup\(current, tier\);/);
  assert.match(app, /Sign in or create an account to continue/);
  assert.match(app, /Get ePeak\+ to unlock this case/);
});

test('vocabulary is a top-level lesson accordion before the background brief', async () => {
  const app = await readFile(new URL('./app.js', import.meta.url), 'utf8');
  const vocabularySection = "section('vocabulary','Useful Vocabulary','Vocabulary',vocabularyMarkup(c))";
  const backgroundSection = "section('background','Background Brief','Reading',readingMarkup(c))";
  assert.ok(app.includes(vocabularySection));
  assert.ok(app.indexOf(vocabularySection) < app.indexOf(backgroundSection));
  assert.doesNotMatch(app, /<details class="vocabulary"/);
  assert.doesNotMatch(app, /reading\.vocabulary/);
});
