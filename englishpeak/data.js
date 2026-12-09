const settingsColumns = [
  'id', 'hourly_mxn', 'hourly_usd', 'estimated_weeks', 'min_weekly_classes', 'max_weekly_classes',
  'paypal_surcharge', 'allow_individual', 'allow_pairs', 'pricing_disclaimer', 'payment_mexico', 'payment_international',
  'hero_headline', 'hero_description', 'evolve_description', 'final_heading',
  'final_description', 'cancellation_notice_hours', 'rescheduling_policy', 'placement_information', 'duration_information',
  'contact_url', 'whatsapp_number', 'contact_email', 'evolve_url', 'primary_cta_label', 'secondary_cta_label',
  'pricing_cta_label', 'show_testimonials', 'show_team', 'show_pricing',
  'facebook_url', 'facebook_enabled', 'instagram_url', 'instagram_enabled', 'tiktok_url', 'tiktok_enabled',
  'youtube_url', 'youtube_enabled', 'footer_description', 'contact_form_heading', 'contact_form_description'
].join(',');

export const sections = {
  teachers: {
    table: 'english_peak_teachers',
    columns: 'id,slug,display_name,academic_title,experience_years,biography,specialisations,photo_path,casual_photo_path,favourite_artist,favourite_colour,favourite_snack,pineapple_answer,favourite_word,pronunciation,display_order,is_active'
  },
  courses: {
    table: 'english_peak_courses',
    columns: 'id,slug,title,description,audience,display_order,is_active'
  },
  faqs: {
    table: 'english_peak_faqs',
    columns: 'id,question,answer,answer_kind,display_order,is_active'
  },
  testimonials: {
    table: 'english_peak_testimonials',
    columns: 'id,display_name,quote,testimonial_date,source,display_order,is_active'
  }
};

export async function queryData(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export function readSettings(client, signal) {
  let query = client.from('english_peak_settings').select(settingsColumns).eq('id', 1);
  if (signal) query = query.abortSignal(signal);
  return queryData(query.single());
}

export function readSection(client, section, { published = false, signal } = {}) {
  const { table, columns } = sections[section];
  let query = client.from(table).select(columns).order('display_order').order('id');
  if (published) query = query.eq('is_active', true);
  if (signal) query = query.abortSignal(signal);
  return queryData(query);
}

export function saveRecord(client, table, values, id, columns = 'id') {
  const query = id === undefined
    ? client.from(table).insert(values)
    : client.from(table).update(values).eq('id', id);
  return queryData(query.select(columns).single());
}

export const changeChannel = 'english-peak-content';

const number = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });
const decimalMoney = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function hundredths(value, min, max) {
  const match = /^(\d*)(?:\.(\d{0,2}))?$/.exec(String(value));
  if (!match || !(match[1] || match[2])) return null;
  const scaled = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(scaled) && scaled >= min && scaled <= max ? scaled : null;
}

function weeklyCount(value) {
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= 30 ? count : null;
}

export function pricingModel(settings) {
  const mxn = hundredths(settings.hourly_mxn, 0, 99999999);
  const usd = hundredths(settings.hourly_usd, 0, 99999999);
  const weeks = hundredths(settings.estimated_weeks, 1, 500);
  const surcharge = hundredths(settings.paypal_surcharge, 0, 10000);
  const min = weeklyCount(settings.min_weekly_classes);
  const max = weeklyCount(settings.max_weekly_classes);
  if ([mxn, usd, weeks, surcharge, min, max].includes(null) || max < min) return null;

  return {
    rates: { MXN: mxn, USD: usd },
    weeks,
    min,
    max,
    surcharge,
    frequencies: Array.from({ length: max - min + 1 }, (_, index) => min + index),
    formats: [
      ...(settings.allow_individual ? ['individual'] : []),
      ...(settings.allow_pairs ? ['pair'] : [])
    ]
  };
}

export function tuition(pricing, currency, frequency) {
  const amount = pricing.rates[currency] * frequency * pricing.weeks;
  return {
    total: Math.floor((amount + 50) / 100),
    perPerson: Math.floor((amount + 100) / 200)
  };
}

export function money(cents, currency = '') {
  const formatter = cents % 100 === 0 ? number : decimalMoney;
  return '$' + formatter.format(cents / 100) + (currency ? ' ' + currency : '');
}

export function classCount(count) {
  return number.format(count) + (count === 1 ? ' clase' : ' clases');
}

export function pricingDisclaimer(settings, pricing) {
  if (pricing.weeks === 100) return settings.pricing_disclaimer.replaceAll('{weeks} semanas', 'una semana').replaceAll('{weeks}', '1');
  const weeksLabel = pricing.weeks === 400 ? 'cuatro' : number.format(pricing.weeks / 100);
  return settings.pricing_disclaimer.replaceAll('{weeks}', weeksLabel);
}

export function paymentSurchargeNotice(pricing) {
  return 'Comisión adicional de PayPal y Stripe cuando aplique: ' + number.format(pricing.surcharge / 100) + '%.';
}

export function faqAnswer(faq, settings, pricing) {
  let detail = '';
  switch (faq.answer_kind) {
    case 'pricing': {
      const weekly = pricing.min === pricing.max
        ? classCount(pricing.min) + ' por semana'
        : 'de ' + pricing.min + ' a ' + pricing.max + ' clases por semana';
      detail = 'La tarifa por hora es de ' + money(pricing.rates.MXN, 'MXN') + ' o ' +
        money(pricing.rates.USD, 'USD') + '. Puedes tomar ' + weekly +
        ', según tus objetivos y la disponibilidad de horarios.';
      break;
    }
    case 'formats':
      if (pricing.formats.includes('pair')) {
        detail = pricing.formats.includes('individual')
          ? 'Sí. Las clases pueden tomarse individualmente (1×1) o en pareja (2×1). El precio total por hora es el mismo y se divide entre los dos alumnos en las clases en pareja.'
          : 'Sí. Las clases se ofrecen en pareja (2×1). El precio total por hora se divide entre los dos alumnos.';
      } else {
        detail = pricing.formats.includes('individual')
          ? 'Actualmente ofrecemos clases individuales (1×1).'
          : 'Por el momento no hay formatos de clase disponibles.';
      }
      break;
    case 'placement':
      detail = settings.placement_information;
      break;
    case 'duration':
      detail = settings.duration_information;
      break;
    case 'rescheduling': {
      const hours = settings.cancellation_notice_hours;
      const notice = hours + (hours === 1 ? ' hora' : ' horas');
      detail = 'Puedes solicitar la reprogramación de tu clase si notificas tu ausencia con al menos ' +
        notice + ' de anticipación. ' + settings.rescheduling_policy;
      break;
    }
    case 'payment':
      detail = [settings.payment_mexico, settings.payment_international, paymentSurchargeNotice(pricing)].join('\n\n');
      break;
  }
  return [detail, faq.answer].filter(Boolean).join('\n\n');
}

export function webUrl(value) {
  if (!value || !/^https?:\/\/[^/?#]/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return '';
  try {
    const url = new URL(value);
    return url.username || url.password ? '' : url.href;
  } catch {
    return '';
  }
}

export function photoSource(value) {
  if (!value || /[\s\\\p{Cc}]/u.test(value)) return '';
  return /^\/[^/]/.test(value) ? value : webUrl(value);
}

export function defaultCasualPhotoPath(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '')
    ? '/images/englishpeak/teachers/casualpics/' + slug + '.jpg'
    : '';
}

export function emailAddress(value) {
  return /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value) ? value : '';
}

export function contactDestination(settings) {
  const booking = webUrl(settings.contact_url);
  if (booking) return booking;
  if (/^[1-9]\d{7,14}$/.test(settings.whatsapp_number)) return 'https://wa.me/' + settings.whatsapp_number;
  const email = emailAddress(settings.contact_email);
  if (!email) return '';
  const [local, domain] = email.split('@');
  return 'mailto:' + encodeURIComponent(local) + '@' + domain;
}

export function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

export function paragraphs(text) {
  return text ? String(text).trim().split(/\n\s*\n/).map(part => '<p>' + escapeHtml(part) + '</p>').join('') : '';
}

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase();
}

export function teacherPortrait(teacher, thumbnail = false) {
  const source = photoSource(teacher.photo_path);
  return '<span class="ep-portrait' + (thumbnail ? ' ep-portrait--thumb' : '') + '" aria-hidden="true">' +
    '<span>' + escapeHtml(initials(teacher.display_name)) + '</span>' +
    (source ? '<img src="' + escapeHtml(source) + '" alt="" width="360" height="300" loading="lazy" decoding="async">' : '') +
    '</span>';
}

export function loadPortraits(root) {
  root.querySelectorAll('.ep-portrait img').forEach(image => {
    const show = () => image.classList.add('is-loaded');
    const remove = () => image.remove();
    if (image.complete) {
      if (image.naturalWidth) show();
      else remove();
    } else {
      image.addEventListener('load', show, { once: true });
      image.addEventListener('error', remove, { once: true });
    }
  });
}

export function pricingTable(pricing, pairs = false) {
  const currencies = Object.keys(pricing.rates);
  const rows = pricing.frequencies.map(frequency => {
    const amounts = currencies.map(currency => {
      const estimate = tuition(pricing, currency, frequency);
      return '<td data-currency="' + currency + '">' + money(estimate.total) +
        (pairs ? '<small>' + money(estimate.perPerson) + ' / persona</small>' : '') + '</td>';
    });
    return '<tr data-frequency="' + frequency + '"><th scope="row">' + frequency + '</th>' + amounts.join('') + '</tr>';
  });
  return '<table class="ep-tuition-table"><thead><tr><th scope="col">Clases por semana</th>' +
    currencies.map(currency => '<th scope="col" data-currency="' + currency + '">' + currency + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.join('') + '</tbody></table>';
}
