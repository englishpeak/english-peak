import {
  changeChannel, classCount, contactDestination, defaultCasualPhotoPath, escapeHtml, faqAnswer, initials, loadPortraits,
  money, paragraphs, paymentSurchargeNotice, photoSource, pricingDisclaimer, pricingModel, pricingTable, readSection,
  readSettings, showLoadedImage, teacherPortrait, tuition, webUrl
} from './data.js';
import { renderSchoolFooter, submitSchoolContact } from './footer.js';

const courseIcons = {
  'general-english': '<path d="M12 6a8 8 0 0 0-9-1v14a8 8 0 0 1 9 1 8 8 0 0 1 9-1V5a8 8 0 0 0-9 1Zm0 0v14"/>',
  'conversational-english': '<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 10h8"/>',
  'business-english': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>',
  'test-preparation': '<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 4V2h6v2m-7 9 3 3 5-6"/>'
};

const personalityFields = {
  experience_years: 'Years of experience:',
  favourite_artist: 'Favorite band or artist?',
  favourite_colour: 'Favorite color?',
  favourite_snack: 'Favorite snack?',
  pineapple_answer: 'Pineapple on pizza?',
  favourite_word: 'Favorite word:',
  pronunciation: 'Pronunciation:'
};

const pizzaAndPineapple = '🍕🍍';
const microwaveEmoji = '<img class="ep-school-profile-emoji" src="/images/englishpeak/teachers/profile-emojis/microwave.png" alt="" width="20" height="20">';
const profileEmojis = {
  esteban: {
    favourite_artist: '🎸',
    favourite_snack: '🍉',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: '🤔'
  },
  alex: {
    favourite_artist: '✨',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: microwaveEmoji
  },
  tony: {
    favourite_snack: '🍗',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: '♓'
  },
  sonia: {
    favourite_artist: '🎸',
    favourite_snack: '🍫',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: '🪽'
  },
  salvador: {
    favourite_snack: '🍟',
    pineapple_answer: '🥑',
    favourite_word: '🍖🥩'
  },
  mirna: {
    favourite_artist: '🎤',
    favourite_snack: '🍓',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: '📆'
  },
  joab: {
    favourite_artist: '✨',
    favourite_snack: '🍿'
  },
  alfred: {
    favourite_artist: '😎',
    favourite_snack: '🥑',
    pineapple_answer: pizzaAndPineapple,
    favourite_word: '😊'
  }
};

const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'UTC' });
const formatLabels = { individual: 'Individual (1×1)', pair: 'En pareja (2×1)' };

const schoolLogo = '<img class="ep-school-logo" src="/images/englishpeak/logo/logo.png" alt="English Peak" width="2671" height="1009">';

function useSchoolLogoFallback(root, fallbackUrl) {
  for (const image of root.querySelectorAll('.ep-school-logo')) {
    const showFallback = () => {
      if (!fallbackUrl) {
        image.remove();
        return;
      }
      image.alt = 'ePeak.app';
      image.width = 260;
      image.height = 110;
      image.src = fallbackUrl;
    };
    if (image.complete && !image.naturalWidth) showFallback();
    else image.addEventListener('error', showFallback, { once: true });
  }
}

function action(label, href, variant = 'primary') {
  return '<a class="ep-school-button ep-school-button--' + variant + '" href="' + escapeHtml(href) + '">' +
    escapeHtml(label) + '</a>';
}

function contactAction(label, destination) {
  return action(label, destination || '#contacto');
}

function renderQuickNav(settings) {
  return '<div class="ep-school-quick-nav"><nav aria-label="Accesos rápidos">' +
    '<a href="#englishpeak-courses">Modalidades de clases</a>' +
    (settings.show_pricing ? '<a href="#englishpeak-pricing">Precios</a>' : '') +
    (settings.show_team ? '<a href="#englishpeak-team" lang="en">The team</a>' : '') +
    '<a href="#englishpeak-faqs">Preguntas frecuentes</a>' +
    '<a href="#contacto">Contacto</a></nav></div>';
}

function renderHero(settings, destination) {
  return '<section class="ep-school-hero" aria-labelledby="englishpeak-title">' +
    '<div class="ep-school-wrap ep-school-hero-grid">' +
      '<div><p class="ep-school-kicker" lang="en">English Peak</p>' +
        '<h1 id="englishpeak-title" lang="en">' + escapeHtml(settings.hero_headline) + '</h1>' +
        '<div class="ep-school-hero-intro">' + paragraphs(settings.hero_description) + '</div>' +
        '<ul class="ep-school-benefits"><li>Clases 100% en línea</li><li>Horarios flexibles</li><li>Atención personalizada</li></ul>' +
        '<div class="ep-school-actions">' + contactAction(settings.primary_cta_label, destination) +
          (settings.show_team ? action(settings.secondary_cta_label, '#englishpeak-team', 'outline') : '') + '</div>' +
      '</div><div class="ep-school-hero-brand">' + schoolLogo +
        '<p class="ep-school-hero-slogan" lang="en">Speak the right way</p></div>' +
    '</div></section>';
}

function renderCourses(courses) {
  const cards = courses.map(course => {
    const icon = courseIcons[course.slug] ?? courseIcons['general-english'];
    const source = photoSource(course.thumbnail_path);
    const thumbnail = source ? '<img src="' + escapeHtml(source) + '" alt="Imagen de la modalidad ' + escapeHtml(course.title) +
      '" width="16" height="9" loading="lazy" decoding="async">' : '';
    return '<article class="ep-school-course"><div class="ep-school-course-media">' + thumbnail +
      '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg>' +
      '</div><div class="ep-school-course-content">' +
      '<h3 lang="en">' + escapeHtml(course.title) + '</h3>' +
      (course.audience ? '<p class="ep-school-audience">' + escapeHtml(course.audience) + '</p>' : '') +
      '<div class="ep-school-course-copy">' + paragraphs(course.description) + '</div>' +
      '</div></article>';
  });
  return '<section class="ep-school-section" id="englishpeak-courses" tabindex="-1" aria-labelledby="englishpeak-courses-heading"><div class="ep-school-wrap">' +
    '<h2 id="englishpeak-courses-heading">Modalidades de estudio</h2>' +
    (cards.length ? '<div class="ep-school-courses">' + cards.join('') + '</div>' : '<p>No hay modalidades disponibles por el momento.</p>') +
    '</div></section>';
}

function renderProgramme(settings) {
  const evolveUrl = webUrl(settings.evolve_url);
  return '<section class="ep-school-section ep-school-programme" aria-labelledby="englishpeak-programme-heading"><div class="ep-school-wrap ep-school-editorial">' +
    '<div><h2 id="englishpeak-programme-heading">Nuestro programa académico</h2>' +
      '<div class="ep-school-intro">' + paragraphs(settings.evolve_description) + '</div>' +
      (evolveUrl ? '<a class="ep-school-text-link" href="' + escapeHtml(evolveUrl) +
        '" target="_blank" rel="noopener noreferrer">Conoce el programa Evolve <span aria-hidden="true">↗</span></a>' : '') +
    '</div><aside class="ep-school-programme-note"><h3>Examen de colocación</h3>' +
      paragraphs(settings.placement_information) + '<p class="ep-school-meet">Clases en línea por Google Meet</p>' +
    '</aside></div></section>';
}

function renderSegments(name, legend, options, selected) {
  return '<fieldset class="ep-school-segments"><legend>' + legend + '</legend><div>' +
    options.map(([value, label]) => '<label><input type="radio" name="' + name + '" value="' + value + '"' +
      (value === selected ? ' checked' : '') + '><span>' + label + '</span></label>').join('') +
    '</div></fieldset>';
}

function renderFrequency(pricing, frequency) {
  const span = pricing.max - pricing.min;
  const labelInterval = Math.ceil(span / 6);
  const ticks = pricing.frequencies.map((count, index) => {
    const position = span ? index / span * 100 : 0;
    const showLabel = index === 0 || index === span || (index % labelInterval === 0 && index <= span - labelInterval);
    return '<span style="left:' + position + '%">' + (showLabel ? count : '') + '</span>';
  });
  return '<div class="ep-school-frequency"><div class="ep-school-frequency-heading">' +
    '<label for="englishpeak-frequency">Clases por semana</label><strong data-weekly-count aria-hidden="true">' + frequency + '</strong></div>' +
    '<input id="englishpeak-frequency" name="frequency" type="range" min="' + pricing.min + '" max="' + pricing.max +
    '" step="1" value="' + frequency + '"' + (span ? '' : ' disabled') + '>' +
    '<div class="ep-school-ticks" aria-hidden="true">' + ticks.join('') + '</div><p data-class-summary></p></div>';
}

function renderPricing(settings, pricing, selection, destination) {
  const calculator = pricing.formats.length
    ? '<form class="ep-school-calculator" aria-label="Calculadora de mensualidad">' +
        '<div class="ep-school-controls">' +
          renderSegments('currency', 'Moneda', [['MXN', 'MXN'], ['USD', 'USD']], selection.currency) +
          renderFrequency(pricing, selection.frequency) +
          renderSegments('format', 'Formato', pricing.formats.map(format => [format, formatLabels[format]]), selection.format) +
        '</div><output class="ep-school-estimate" aria-live="polite" aria-atomic="true"></output>' +
      '</form>'
    : '<p>Por el momento no hay formatos de clase disponibles.</p>';

  return '<section class="ep-school-section ep-school-tint" id="englishpeak-pricing" tabindex="-1" aria-labelledby="englishpeak-pricing-heading">' +
    '<div class="ep-school-wrap">' +
      '<h2 id="englishpeak-pricing-heading">Precios</h2>' +
      '<div class="ep-school-pricing-grid"><div>' + calculator + '</div>' +
        '<div class="ep-school-rates">' +
          '<button class="ep-school-rates-toggle" type="button" aria-expanded="false" aria-controls="englishpeak-rates-body">Ver todas las mensualidades</button>' +
          '<div id="englishpeak-rates-body"><h3>Mensualidad total estimada</h3>' + pricingTable(pricing) + '</div></div></div>' +
      '<p class="ep-school-disclaimer">' + escapeHtml(pricingDisclaimer(settings, pricing)) + '</p>' +
      '<div class="ep-school-payments"><div><h3>Formas de pago</h3>' +
        paragraphs(settings.payment_mexico) + paragraphs(settings.payment_international) +
        '<p class="ep-school-fee">' + escapeHtml(paymentSurchargeNotice(pricing)) + '</p></div>' +
        contactAction('Consulta disponibilidad', destination) + '</div>' +
    '</div></section>';
}

function renderTeam(teachers) {
  const cards = teachers.map(teacher => {
    const years = teacher.experience_years;
    const experience = years + (years === 1 ? ' año de experiencia' : ' años de experiencia');
    return '<article class="ep-school-teacher">' +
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
  return '<section class="ep-school-section ep-school-tint" id="englishpeak-faqs" tabindex="-1" aria-labelledby="englishpeak-faqs-heading">' +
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

function loadProfilePhoto(placeholder, teacher) {
  const casual = photoSource(teacher.casual_photo_path) || defaultCasualPhotoPath(teacher.slug);
  const professional = photoSource(teacher.photo_path);
  const source = casual || professional;
  if (!source) return;

  const image = new Image(360, 360);
  image.alt = 'Retrato de ' + teacher.display_name;
  image.decoding = 'async';
  image.addEventListener('load', () => {
    image.classList.add('is-loaded');
    placeholder.append(image);
  }, { once: true });
  image.addEventListener('error', () => {
    if (professional && professional !== source && placeholder.closest('dialog[open]')) {
      image.src = professional;
    }
  }, { once: true });
  image.src = source;
}

function openTeacher(dialog, teacher, opener) {
  const details = Object.entries(personalityFields).filter(([field]) => teacher[field] != null && teacher[field] !== '').map(([field, label]) => {
    const value = escapeHtml(teacher[field]);
    const emoji = profileEmojis[teacher.slug]?.[field];
    const decoration = emoji ? '<span aria-hidden="true">' + emoji + '</span>' : '';
    const answer = emoji === pizzaAndPineapple ? decoration + ' ' + value : [value, decoration].filter(Boolean).join(' ');
    return '<div><dt>' + label + '</dt><dd>' + answer + '</dd></div>';
  });
  const information = paragraphs(teacher.biography) +
    (teacher.specialisations ? '<h3>Especialidades</h3>' + paragraphs(teacher.specialisations) : '') +
    (details.length ? '<dl lang="en">' + details.join('') + '</dl>' : '');
  dialog.innerHTML = '<div class="ep-school-dialog-heading"><div><h2 id="englishpeak-profile-title">' +
    escapeHtml(teacher.display_name) + '</h2><p lang="en">' + escapeHtml(teacher.academic_title) + '</p></div>' +
    '<form method="dialog"><button class="ep-school-close" aria-label="Cerrar perfil" autofocus>×</button></form></div>' +
    '<div class="ep-school-dialog-body" tabindex="0"><div class="ep-portrait ep-school-dialog-photo">' +
      '<span aria-hidden="true">' + escapeHtml(initials(teacher.display_name)) + '</span></div>' +
      '<div class="ep-school-dialog-info">' + (information || '<p>No hay más información disponible.</p>') + '</div></div>';
  dialog.showModal();
  dialog.addEventListener('close', () => opener.focus({ preventScroll: true }), { once: true });
  loadProfilePhoto(dialog.querySelector('.ep-school-dialog-photo'), teacher);
}

function scrollToSection(section, smooth) {
  section.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
}

function trackQuickNav(root) {
  const nav = root.querySelector('.ep-school-quick-nav nav');
  const hero = root.querySelector('.ep-school-hero');
  const footer = root.querySelector('.ep-school-footer');
  const topbar = root.parentElement?.querySelector(':scope > .topbar');
  let frame = 0;

  function updateAppearance() {
    const floating = window.scrollY > 0;
    const { top, height } = nav.getBoundingClientRect();
    const center = top + height / 2;
    const overLightSection = hero.getBoundingClientRect().bottom <= center &&
      footer.getBoundingClientRect().top > center;
    nav.toggleAttribute('data-floating', floating);
    nav.toggleAttribute('data-light', floating && overLightSection);
  }

  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateAppearance();
    });
  }

  function updateLayout() {
    root.style.setProperty('--school-topbar-height', (topbar?.offsetHeight ?? 0) + 'px');
    root.style.setProperty('--school-nav-height', nav.offsetHeight + 'px');
    updateAppearance();
  }

  const resize = new ResizeObserver(updateLayout);
  resize.observe(nav);
  resize.observe(root);
  if (topbar) resize.observe(topbar);
  window.addEventListener('scroll', onScroll, { passive: true });
  updateLayout();

  return () => {
    resize.disconnect();
    window.removeEventListener('scroll', onScroll);
    cancelAnimationFrame(frame);
  };
}

export function mountEnglishPeak(root, { client, logoUrl }) {
  let request;
  let snapshot;
  let contactForm;
  let stopQuickNav;
  let teachers = [];
  let pricing;
  const selection = { currency: 'MXN', frequency: null, format: 'individual' };
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(changeChannel) : null;

  function updateEstimate(form) {
    const slider = form.elements.frequency;
    selection.currency = form.elements.currency.value;
    selection.frequency = Number(slider.value);
    selection.format = form.elements.format.value;
    const { currency, frequency, format } = selection;
    const pairs = format === 'pair';
    const { total, perPerson } = tuition(pricing, currency, frequency);
    const classesPerMonth = frequency * pricing.weeks / 100;
    const summary = classCount(frequency) + ' por semana · ' + classCount(classesPerMonth) + ' al mes';
    const span = pricing.max - pricing.min;
    const progress = span ? (frequency - pricing.min) / span * 100 : 0;
    slider.style.setProperty('--progress', progress + '%');
    slider.setAttribute('aria-valuetext', summary);
    form.querySelector('[data-weekly-count]').textContent = frequency;
    form.querySelector('[data-class-summary]').textContent = summary;
    form.querySelector('output').innerHTML = '<span class="ep-school-estimate-heading">' +
      '<span>Mensualidad estimada' + (pairs ? ' por persona' : '') + '</span><span>' + currency + '</span></span>' +
      '<strong class="ep-school-estimate-amount">' + money(pairs ? perPerson : total) + '</strong>' +
      '<span class="ep-school-estimate-details"><span>Tarifa por hora <b>' + money(pricing.rates[currency]) +
      '</b></span><span>Clases al mes <b>' + classesPerMonth + '</b></span></span>' +
      (pairs ? '<span class="ep-school-pair-total">Total para dos alumnos <b>' + money(total, currency) + '</b></span>' : '');

    const rates = form.closest('.ep-school-pricing-grid').querySelector('.ep-school-rates');
    rates.querySelector('h3').textContent = pairs ? 'Mensualidad total para ambos alumnos' : 'Mensualidad total estimada';
    const table = rates.querySelector('table');
    table.dataset.currentCurrency = currency;
    for (const current of table.querySelectorAll('[aria-current]')) current.removeAttribute('aria-current');
    table.querySelector('[data-frequency="' + frequency + '"]').setAttribute('aria-current', 'true');
    table.querySelector('th[data-currency="' + currency + '"]').setAttribute('aria-current', 'true');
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
      const focused = contactForm?.contains(document.activeElement) ? document.activeElement : null;
      stopQuickNav?.();
      root.innerHTML = renderQuickNav(settings) + renderHero(settings, destination) +
        renderCourses(courses) + renderProgramme(settings) +
        (settings.show_pricing ? renderPricing(settings, pricing, selection, destination) : '') +
        (settings.show_team ? renderTeam(teachers) : '') + renderFaqs(faqs, settings, pricing) +
        renderTestimonials(testimonials) + renderSchoolFooter(settings) +
        '<dialog class="ep-school-dialog" aria-labelledby="englishpeak-profile-title"></dialog>';
      const newForm = root.querySelector('[data-school-contact]');
      if (contactForm) newForm.replaceWith(contactForm);
      else contactForm = newForm;
      focused?.focus({ preventScroll: true });
      useSchoolLogoFallback(root, logoUrl);
      loadPortraits(root);
      root.querySelectorAll('.ep-school-course-media img').forEach(showLoadedImage);
      const calculator = root.querySelector('.ep-school-calculator');
      if (calculator) updateEstimate(calculator);
      stopQuickNav = trackQuickNav(root);
      const anchor = document.getElementById(location.hash === '#englishpeak-contact' ? 'contacto' : location.hash.slice(1));
      if (firstRender && anchor && root.contains(anchor)) scrollToSection(anchor, false);
    } catch (error) {
      if (signal.aborted || current.aborted) return;
      snapshot = null;
      stopQuickNav?.();
      console.warn('English Peak content could not be loaded.', error);
      root.innerHTML = '<div class="ep-school-state"><h1>English Peak</h1>' +
        '<p role="alert">No pudimos cargar la información de la escuela. Vuelve a intentarlo en un momento.</p>' +
        '<button class="ep-school-button ep-school-button--primary" type="button" data-retry>Volver a intentar</button></div>';
    }
  }

  root.addEventListener('input', event => {
    const form = event.target.closest('.ep-school-calculator');
    if (form) updateEstimate(form);
  }, { signal });

  root.addEventListener('submit', event => {
    if (event.target.matches('[data-school-contact]')) {
      event.preventDefault();
      submitSchoolContact(event.target, signal);
    } else if (event.target.matches('.ep-school-calculator')) event.preventDefault();
  }, { signal });

  root.addEventListener('click', event => {
    const ratesToggle = event.target.closest('.ep-school-rates-toggle');
    if (ratesToggle) {
      ratesToggle.setAttribute('aria-expanded', String(ratesToggle.getAttribute('aria-expanded') !== 'true'));
      return;
    }

    const profile = event.target.closest('[data-teacher]');
    if (profile) {
      const teacher = teachers.find(item => item.id === profile.dataset.teacher);
      if (teacher) openTeacher(root.querySelector('dialog'), teacher, profile);
      return;
    }

    if (event.target.closest('[data-retry]')) {
      refresh();
      return;
    }

    const link = event.target.closest('a[href^="#englishpeak-"], a[href="#contacto"]');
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
    stopQuickNav?.();
    root.replaceChildren();
  };
}
