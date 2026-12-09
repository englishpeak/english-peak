import {
  changeChannel, contactDestination, escapeHtml, faqAnswer, loadPortraits, money, paragraphs, paypalFee,
  pricingDisclaimer, pricingModel, pricingTable, readSection, readSettings, teacherPortrait, tuition, webUrl
} from './data.js';

const courseIcons = {
  'general-english': '<path d="M12 6a8 8 0 0 0-9-1v14a8 8 0 0 1 9 1 8 8 0 0 1 9-1V5a8 8 0 0 0-9 1Zm0 0v14"/>',
  'conversational-english': '<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 10h8"/>',
  'business-english': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>',
  'test-preparation': '<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 4V2h6v2m-7 9 3 3 5-6"/>'
};

const personalityFields = {
  favourite_artist: 'Banda o artista favorito',
  favourite_colour: 'Color favorito',
  favourite_snack: 'Snack favorito',
  pineapple_answer: '¿Piña en la pizza?',
  favourite_word: 'Palabra favorita',
  pronunciation: 'Pronunciación'
};

const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'UTC' });
const formatLabels = { individual: 'Individual (1×1)', pair: 'En pareja (2×1)' };

function schoolLogo(logoUrl) {
  return (logoUrl ? '<img src="' + escapeHtml(logoUrl) + '" alt="ePeak.app" width="260" height="110">' : '') +
    '<p lang="en">Speak the right way.</p>';
}

function action(label, href, variant = 'primary') {
  return '<a class="ep-school-button ep-school-button--' + variant + '" href="' + escapeHtml(href) + '">' +
    escapeHtml(label) + '</a>';
}

function contactAction(label, destination) {
  return action(label, destination || '#englishpeak-contact');
}

function renderHero(settings, logoUrl, destination) {
  return '<section class="ep-school-hero" aria-labelledby="englishpeak-title">' +
    '<div class="ep-school-wrap ep-school-hero-grid">' +
      '<div><p class="ep-school-kicker" lang="en">English Peak</p>' +
        '<h1 id="englishpeak-title">' + escapeHtml(settings.hero_headline) + '</h1>' +
        '<div class="ep-school-hero-intro">' + paragraphs(settings.hero_description) + '</div>' +
        '<ul class="ep-school-benefits"><li>Clases 100% en línea</li><li>Horarios flexibles</li><li>Atención personalizada</li></ul>' +
        '<div class="ep-school-actions">' + contactAction(settings.primary_cta_label, destination) +
          (settings.show_team ? action(settings.secondary_cta_label, '#englishpeak-team', 'outline') : '') + '</div>' +
      '</div><div class="ep-school-hero-brand">' + schoolLogo(logoUrl) + '</div>' +
    '</div></section>';
}

function renderCourses(courses, showPricing) {
  const target = showPricing ? '#englishpeak-pricing' : '#englishpeak-contact';
  const cards = courses.map(course => {
    const icon = courseIcons[course.slug] ?? courseIcons['general-english'];
    return '<article class="ep-school-course">' +
      '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg>' +
      '<h3 lang="en">' + escapeHtml(course.title) + '</h3>' +
      (course.audience ? '<p class="ep-school-audience">' + escapeHtml(course.audience) + '</p>' : '') +
      '<div class="ep-school-course-copy">' + paragraphs(course.description) + '</div>' +
      '<a class="ep-school-text-link" href="' + target + '">' +
        (showPricing ? 'Ver precios' : 'Consulta disponibilidad') + ' <span aria-hidden="true">↗</span></a>' +
      '</article>';
  });
  return '<section class="ep-school-section" aria-labelledby="englishpeak-courses-heading"><div class="ep-school-wrap">' +
    '<h2 id="englishpeak-courses-heading">Modalidades de estudio</h2>' +
    (cards.length ? '<div class="ep-school-courses">' + cards.join('') + '</div>' : '<p>No hay modalidades disponibles por el momento.</p>') +
    '</div></section>';
}

function renderExperience(settings) {
  const values = settings.core_values.map(value =>
    '<div><dt>' + escapeHtml(value.title) + '</dt><dd>' + paragraphs(value.description) + '</dd></div>'
  );
  return '<section class="ep-school-section ep-school-tint" aria-labelledby="englishpeak-experience-heading">' +
    '<div class="ep-school-wrap ep-school-editorial"><div>' +
      '<h2 id="englishpeak-experience-heading">Una forma diferente de aprender inglés</h2>' +
      '<div class="ep-school-intro">' + paragraphs(settings.school_description) + '</div>' +
    '</div><dl>' + values.join('') + '</dl></div></section>';
}

function renderProgramme(settings) {
  const evolveUrl = webUrl(settings.evolve_url);
  return '<section class="ep-school-section" aria-labelledby="englishpeak-programme-heading"><div class="ep-school-wrap ep-school-editorial">' +
    '<div><h2 id="englishpeak-programme-heading">Nuestro programa académico</h2>' +
      '<div class="ep-school-intro">' + paragraphs(settings.evolve_description) + '</div>' +
      (evolveUrl ? '<a class="ep-school-text-link" href="' + escapeHtml(evolveUrl) +
        '" target="_blank" rel="noopener noreferrer">Conoce el programa Evolve <span aria-hidden="true">↗</span></a>' : '') +
    '</div><aside class="ep-school-programme-note"><h3>Examen de colocación</h3>' +
      paragraphs(settings.placement_information) + '<p class="ep-school-meet">Clases en línea por Google Meet</p>' +
    '</aside></div></section>';
}

function renderPricing(settings, pricing, selection, destination) {
  const frequencyOptions = pricing.frequencies.map(count =>
    '<option value="' + count + '"' + (count === selection.frequency ? ' selected' : '') + '>' + count + '</option>'
  );
  const formatOptions = pricing.formats.map(format =>
    '<option value="' + format + '"' + (format === selection.format ? ' selected' : '') + '>' + formatLabels[format] + '</option>'
  );
  const calculator = pricing.formats.length
    ? '<form class="ep-school-calculator" aria-label="Calculadora de mensualidad">' +
        '<div class="ep-school-controls">' +
          '<label><span id="englishpeak-currency-label">Moneda</span><select name="currency" aria-labelledby="englishpeak-currency-label">' +
            '<option value="MXN">MXN</option><option value="USD"' + (selection.currency === 'USD' ? ' selected' : '') +
            '>USD</option></select></label>' +
          '<label><span id="englishpeak-frequency-label">Clases por semana</span>' +
            '<select name="frequency" aria-labelledby="englishpeak-frequency-label">' + frequencyOptions.join('') + '</select></label>' +
          '<label><span id="englishpeak-format-label">Formato</span>' +
            '<select name="format" aria-labelledby="englishpeak-format-label">' + formatOptions.join('') + '</select></label>' +
        '</div><output class="ep-school-estimate" aria-live="polite"></output>' +
      '</form>'
    : '<p>Por el momento no hay formatos de clase disponibles.</p>';

  return '<section class="ep-school-section ep-school-tint" id="englishpeak-pricing" tabindex="-1" aria-labelledby="englishpeak-pricing-heading">' +
    '<div class="ep-school-wrap">' +
      '<h2 id="englishpeak-pricing-heading">Invierte en tu inglés</h2>' +
      '<p class="ep-school-intro">Tarifa por hora: ' + money(pricing.rates.MXN, 'MXN') +
        ' o ' + money(pricing.rates.USD, 'USD') + '.</p>' +
      '<div class="ep-school-pricing-grid"><div>' + calculator + '</div>' +
        '<div class="ep-school-rates"><h3>Mensualidad total estimada</h3>' + pricingTable(pricing) + '</div></div>' +
      '<p class="ep-school-disclaimer">' + escapeHtml(pricingDisclaimer(settings, pricing)) + '</p>' +
      '<div class="ep-school-payments"><div><h3>Formas de pago</h3>' +
        paragraphs(settings.payment_mexico) + paragraphs(settings.payment_international) +
        '<p class="ep-school-fee">' + escapeHtml(paypalFee(pricing)) + '</p></div>' +
        contactAction('Consulta disponibilidad', destination) + '</div>' +
    '</div></section>';
}

function renderTeam(teachers) {
  const cards = teachers.map(teacher => {
    const years = teacher.experience_years;
    const experience = years + (years === 1 ? ' año de experiencia' : ' años de experiencia');
    return '<article class="ep-school-teacher' + (teacher.slug === 'alfred' ? ' ep-school-teacher--head' : '') + '">' +
      teacherPortrait(teacher) + '<div class="ep-school-teacher-copy">' +
        '<h3>' + escapeHtml(teacher.display_name) + '</h3>' +
        '<p lang="en">' + escapeHtml(teacher.academic_title) + '</p>' +
        '<p class="ep-school-teacher-years">' + experience + '</p>' +
        '<button class="ep-school-text-link" type="button" data-teacher="' + escapeHtml(teacher.id) +
          '" aria-label="Conoce más sobre ' + escapeHtml(teacher.display_name) + '">Conoce más <span aria-hidden="true">↗</span></button>' +
      '</div></article>';
  });
  return '<section class="ep-school-section" id="englishpeak-team" tabindex="-1" aria-labelledby="englishpeak-team-heading"><div class="ep-school-wrap">' +
    '<h2 id="englishpeak-team-heading" lang="en">Meet the team!</h2>' +
    '<p class="ep-school-intro">Conoce a los profesores que te acompañarán en tu proceso de aprendizaje.</p>' +
    (cards.length ? '<div class="ep-school-teachers">' + cards.join('') + '</div>' : '<p>Pronto podrás conocer a nuestro equipo.</p>') +
    '</div></section>';
}

function renderFaqs(faqs, settings, pricing) {
  return '<section class="ep-school-section ep-school-tint" aria-labelledby="englishpeak-faqs-heading">' +
    '<div class="ep-school-wrap ep-school-editorial ep-school-faqs"><h2 id="englishpeak-faqs-heading">Preguntas frecuentes</h2><div>' +
      (faqs.length ? faqs.map(faq => '<details name="englishpeak-faq">' +
        '<summary>' + escapeHtml(faq.question) + '</summary>' +
        '<div>' + paragraphs(faqAnswer(faq, settings, pricing)) + '</div></details>').join('') :
        '<p>Por el momento no hay preguntas publicadas.</p>') +
    '</div></div></section>';
}

function renderTestimonials(testimonials) {
  if (!testimonials.length) return '';
  const quotes = testimonials.map(testimonial => {
    const date = testimonial.testimonial_date;
    return '<figure><blockquote>' + paragraphs(testimonial.quote) + '</blockquote>' +
      '<figcaption><strong>' + escapeHtml(testimonial.display_name) + '</strong>' +
        (date ? '<time datetime="' + escapeHtml(date) + '">' + dateFormat.format(new Date(date + 'T00:00:00Z')) + '</time>' : '') +
        (testimonial.source ? '<span>' + escapeHtml(testimonial.source) + '</span>' : '') + '</figcaption></figure>';
  });
  return '<section class="ep-school-section" aria-labelledby="englishpeak-testimonials-heading"><div class="ep-school-wrap">' +
    '<h2 id="englishpeak-testimonials-heading">Lo que dicen nuestros alumnos</h2>' +
    '<div class="ep-school-quotes">' + quotes.join('') + '</div></div></section>';
}

function renderContact(settings, logoUrl, destination) {
  return '<section class="ep-school-contact" id="englishpeak-contact" tabindex="-1" aria-labelledby="englishpeak-contact-heading">' +
    '<div class="ep-school-wrap ep-school-hero-grid"><div>' +
      '<h2 id="englishpeak-contact-heading">' + escapeHtml(settings.final_heading) + '</h2>' +
      '<div class="ep-school-intro">' + paragraphs(settings.final_description) + '</div>' +
      '<div class="ep-school-actions">' +
        (destination ? contactAction(settings.primary_cta_label, destination) :
          '<button class="ep-school-button ep-school-button--primary" type="button" disabled>' +
          escapeHtml(settings.primary_cta_label) + '</button>') +
        (settings.show_pricing ? action(settings.pricing_cta_label, '#englishpeak-pricing', 'outline') : '') + '</div>' +
      (destination ? '' : '<p class="ep-school-contact-status">La agenda en línea aún no está disponible.</p>') +
    '</div><div class="ep-school-contact-brand">' + schoolLogo(logoUrl) + '</div></div></section>';
}

function openTeacher(dialog, teacher) {
  const details = Object.entries(personalityFields).filter(([field]) => teacher[field]).map(([field, label]) =>
    '<div><dt>' + label + '</dt><dd lang="en">' + escapeHtml(teacher[field]) + '</dd></div>'
  );
  dialog.innerHTML = '<div class="ep-school-dialog-heading"><div><h2 id="englishpeak-profile-title">' +
    escapeHtml(teacher.display_name) + '</h2><p lang="en">' + escapeHtml(teacher.academic_title) + '</p></div>' +
    '<form method="dialog"><button class="ep-school-close" aria-label="Cerrar perfil" autofocus>×</button></form></div>' +
    paragraphs(teacher.biography) +
    (teacher.specialisations ? '<h3>Especialidades</h3>' + paragraphs(teacher.specialisations) : '') +
    (details.length ? '<dl>' + details.join('') + '</dl>' : '<p>No hay más información disponible.</p>');
  dialog.showModal();
}

function scrollToSection(section, smooth) {
  section.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
}

export function mountEnglishPeak(root, { client, logoUrl }) {
  let request;
  let snapshot;
  let teachers = [];
  let pricing;
  const selection = { currency: 'MXN', frequency: null, format: 'individual' };
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(changeChannel) : null;

  function updateEstimate(form) {
    selection.currency = form.elements.currency.value;
    selection.frequency = Number(form.elements.frequency.value);
    selection.format = form.elements.format.value;
    const { total, perPerson } = tuition(pricing, selection.currency, selection.frequency);
    form.querySelector('output').innerHTML = '<span>Mensualidad total estimada</span><strong>' +
      money(total, selection.currency) + '</strong>' +
      (selection.format === 'pair' ? '<span class="ep-school-per-person">' +
        money(perPerson, selection.currency) + ' por persona</span>' : '');
  }

  async function refresh() {
    request?.abort();
    request = new AbortController();
    const current = request.signal;
    if (!snapshot) root.innerHTML = '<p class="ep-school-state" role="status">Cargando la página de English Peak…</p>';
    try {
      const settings = await readSettings(client, current);
      const model = pricingModel(settings);
      if (!model) throw new Error('Invalid English Peak tuition settings.');
      const options = { published: true, signal: current };
      const [courses, team, faqs, testimonials] = await Promise.all([
        readSection(client, 'courses', options),
        settings.show_team ? readSection(client, 'teachers', options) : [],
        readSection(client, 'faqs', options),
        settings.show_testimonials ? readSection(client, 'testimonials', options) : []
      ]);
      const nextSnapshot = JSON.stringify([settings, courses, team, faqs, testimonials]);
      if (signal.aborted || current.aborted || nextSnapshot === snapshot) return;
      const firstRender = !snapshot;
      snapshot = nextSnapshot;
      teachers = team;
      pricing = model;
      if (!pricing.frequencies.includes(selection.frequency)) selection.frequency = pricing.min;
      if (!pricing.formats.includes(selection.format)) selection.format = pricing.formats[0];
      const destination = contactDestination(settings);
      root.innerHTML = renderHero(settings, logoUrl, destination) +
        renderCourses(courses, settings.show_pricing) + renderExperience(settings) + renderProgramme(settings) +
        (settings.show_pricing ? renderPricing(settings, pricing, selection, destination) : '') +
        (settings.show_team ? renderTeam(teachers) : '') + renderFaqs(faqs, settings, pricing) +
        renderTestimonials(testimonials) + renderContact(settings, logoUrl, destination) +
        '<dialog class="ep-school-dialog" aria-labelledby="englishpeak-profile-title"></dialog>';
      loadPortraits(root);
      const calculator = root.querySelector('.ep-school-calculator');
      if (calculator) updateEstimate(calculator);
      const anchor = document.getElementById(location.hash.slice(1));
      if (firstRender && anchor && root.contains(anchor)) scrollToSection(anchor, false);
    } catch (error) {
      if (signal.aborted || current.aborted) return;
      snapshot = null;
      console.warn('English Peak content could not be loaded.', error);
      root.innerHTML = '<div class="ep-school-state"><h1>English Peak</h1>' +
        '<p role="alert">No pudimos cargar la información de la escuela. Vuelve a intentarlo en un momento.</p>' +
        '<button class="ep-school-button ep-school-button--primary" type="button" data-retry>Volver a intentar</button></div>';
    }
  }

  root.addEventListener('change', event => {
    const form = event.target.closest('.ep-school-calculator');
    if (form) updateEstimate(form);
  }, { signal });

  root.addEventListener('submit', event => {
    if (event.target.matches('.ep-school-calculator')) event.preventDefault();
  }, { signal });

  root.addEventListener('click', event => {
    const profile = event.target.closest('[data-teacher]');
    if (profile) {
      const teacher = teachers.find(item => item.id === profile.dataset.teacher);
      if (teacher) openTeacher(root.querySelector('dialog'), teacher);
      return;
    }

    if (event.target.closest('[data-retry]')) {
      refresh();
      return;
    }

    const link = event.target.closest('a[href^="#englishpeak-"]');
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section || !root.contains(section)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.replaceState(history.state, '', link.hash);
    scrollToSection(section, true);
  }, { signal });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  }, { signal });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  }, { signal });
  if (channel) channel.onmessage = refresh;
  refresh();

  return () => {
    lifecycle.abort();
    request?.abort();
    channel?.close();
    root.replaceChildren();
  };
}
