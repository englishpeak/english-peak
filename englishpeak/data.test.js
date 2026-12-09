import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  classCount, contactDestination, defaultCasualPhotoPath, faqAnswer, initials, photoSource,
  pricingDisclaimer, pricingModel, teacherPortrait, tuition, webUrl
} from './data.js';

const defaults = {
  hourly_mxn: 315, hourly_usd: 18, estimated_weeks: 4,
  min_weekly_classes: 1, max_weekly_classes: 5, paypal_surcharge: 6,
  allow_individual: true, allow_pairs: true,
  pricing_disclaimer: 'Las mensualidades son aproximadas y se calculan con base en {weeks} semanas de clases.'
};

test('estimates five weekly frequencies with independent MXN and USD rates and splits pairs', () => {
  const pricing = pricingModel(defaults);
  assert.deepEqual(pricing.frequencies, [1, 2, 3, 4, 5]);
  assert.deepEqual(pricing.formats, ['individual', 'pair']);
  for (const [currency, expected] of Object.entries({
    MXN: [126000, 252000, 378000, 504000, 630000],
    USD: [7200, 14400, 21600, 28800, 36000]
  })) {
    assert.deepEqual(pricing.frequencies.map(count => tuition(pricing, currency, count).total), expected);
    assert.deepEqual(pricing.frequencies.map(count => tuition(pricing, currency, count).perPerson), expected.map(total => total / 2));
  }
});

test('calculates fractional weeks and rounds fractional cents without applying the PayPal fee', () => {
  const pricing = pricingModel({ ...defaults, hourly_usd: '19.19', estimated_weeks: '4.33', paypal_surcharge: 25 });
  assert.deepEqual(tuition(pricing, 'USD', 3), { total: 24928, perPerson: 12464 });
  assert.deepEqual(tuition(pricingModel({ ...defaults, hourly_usd: '.03', estimated_weeks: '1' }), 'USD', 1),
    { total: 3, perPerson: 2 });
  assert.equal(pricingDisclaimer(defaults, pricing), 'Las mensualidades son aproximadas y se calculan con base en 4.33 semanas de clases.');
  assert.equal(pricingDisclaimer(defaults, pricingModel(defaults)), 'Las mensualidades son aproximadas y se calculan con base en cuatro semanas de clases.');
});

test('labels singular, plural and fractional class counts in Spanish', () => {
  assert.equal(classCount(1), '1 clase');
  assert.equal(classCount(2), '2 clases');
  assert.equal(classCount(2 * pricingModel({ ...defaults, estimated_weeks: 4.33 }).weeks / 100), '8.66 clases');
});

test('validates configured rates, weeks, formats and weekly bounds', () => {
  for (const draft of [
    { hourly_mxn: -0.01 }, { hourly_usd: '19.001' }, { hourly_mxn: '' }, { hourly_usd: 'Infinity' },
    { estimated_weeks: 0 }, { paypal_surcharge: 101 }, { min_weekly_classes: 6 },
    { min_weekly_classes: 1.5 }, { max_weekly_classes: 31 }
  ]) {
    assert.equal(pricingModel({ ...defaults, ...draft }), null);
  }
  assert.deepEqual(pricingModel({ ...defaults, allow_individual: false, allow_pairs: false }).formats, []);
  assert.deepEqual(pricingModel({ ...defaults, min_weekly_classes: 3, max_weekly_classes: 6 }).frequencies, [3, 4, 5, 6]);
});

test('builds dependent FAQ answers from the same pricing and policy settings', () => {
  const settings = {
    ...defaults, hourly_mxn: 333.9, hourly_usd: 21.11, max_weekly_classes: 6, allow_pairs: false,
    paypal_surcharge: 7.25, cancellation_notice_hours: 1, rescheduling_policy: 'Texto de la política.',
    payment_mexico: 'Transferencia o depósito bancario para alumnos en México.',
    payment_international: 'PayPal y Stripe para alumnos fuera de México.',
    placement_information: 'Texto del examen.', duration_information: 'Texto de duración.'
  };
  const pricing = pricingModel(settings);
  const answer = (answer_kind, text = '') => faqAnswer({ answer_kind, answer: text }, settings, pricing);
  assert.match(answer('pricing'), /\$333\.90 MXN o \$21\.11 USD.*de 1 a 6 clases por semana/);
  assert.doesNotMatch(answer('formats'), /en pareja/);
  assert.equal(answer('payment'), [settings.payment_mexico, settings.payment_international,
    'Comisión adicional de PayPal y Stripe cuando aplique: 7.25%.'].join('\n\n'));
  assert.match(answer('rescheduling', 'Nota.'), /1 hora de anticipación\. Texto de la política\.\n\nNota\./);
  assert.equal(answer('placement'), settings.placement_information);
  assert.equal(answer('duration'), settings.duration_information);
});

test('uses the configured contact fallback order and accepts safe teacher photo paths', () => {
  const settings = { contact_url: 'https://booking.example.test/english', whatsapp_number: '123456789', contact_email: 'class+info@example.test' };
  assert.equal(contactDestination(settings), settings.contact_url);
  assert.equal(contactDestination({ ...settings, contact_url: '' }), 'https://wa.me/123456789');
  assert.equal(contactDestination({ ...settings, contact_url: '', whatsapp_number: '' }), 'mailto:class%2Binfo@example.test');
  assert.equal(contactDestination({}), '');
  assert.equal(photoSource('/images/englishpeak/teachers/alfred.jpg'), '/images/englishpeak/teachers/alfred.jpg');
  assert.equal(photoSource('https://images.example.test/instructor.jpg'), 'https://images.example.test/instructor.jpg');
  for (const value of ['//another.example.test/photo.jpg', 'javascript:alert(1)', '/\\another', 'https://user@another.example.test']) {
    assert.equal(photoSource(value), '');
  }
  assert.equal(webUrl('https://example.test/?class=business'), 'https://example.test/?class=business');
  assert.equal(initials('Prof. Esteban'), 'PE');
});

test('suggests casual photos from valid slugs and keeps directory portraits professional', () => {
  assert.equal(defaultCasualPhotoPath('alfred'), '/images/englishpeak/teachers/casualpics/alfred.jpg');
  assert.equal(defaultCasualPhotoPath('new-teacher'), '/images/englishpeak/teachers/casualpics/new-teacher.jpg');
  for (const slug of ['', null, '../alfred', 'alfred.jpg', 'Teacher Alfred']) {
    assert.equal(defaultCasualPhotoPath(slug), '');
  }
  const portrait = teacherPortrait({
    display_name: 'Teacher Alfred',
    photo_path: '/images/englishpeak/teachers/alfred.jpg',
    casual_photo_path: defaultCasualPhotoPath('alfred')
  });
  assert.match(portrait, /src="\/images\/englishpeak\/teachers\/alfred\.jpg"/);
  assert.doesNotMatch(portrait, /casualpics/);
});
