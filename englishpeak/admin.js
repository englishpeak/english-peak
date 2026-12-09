import {
  changeChannel, defaultCasualPhotoPath, emailAddress, escapeHtml, faqAnswer, loadPortraits, paragraphs, photoSource, pricingDisclaimer,
  pricingModel, pricingTable, queryData, readSection, readSettings, saveRecord, sections, showLoadedImage, teacherPortrait, webUrl
} from './data.js';
import { internationalNumber, socialPlatforms, socialProfileUrl } from './contact.js';
import { mountContactInbox } from './contact-inbox.js';

const field = (name, label, type = 'text', options = {}) => ({ name, label, type, ...options });
const required = { required: true };
const integer = { required: true, min: 0, step: 1 };
const weekly = { ...integer, min: 1, max: 30 };
const price = { required: true, min: 0, max: 999999.99, step: .01 };
const visibility = (label = 'Active') => field('is_active', label, 'checkbox');
const displayOrder = field('display_order', 'Display order', 'number', { ...integer, max: 2147483647 });
const socialFields = Object.entries(socialPlatforms).flatMap(([platform, [label]]) => [
  field(platform + '_url', label + ' URL', 'url', { maxlength: 2048 }),
  field(platform + '_enabled', 'Show ' + label, 'checkbox')
]);

const settingsForms = {
  pricing: {
    heading: 'Tuition and payment',
    fields: [
      field('hourly_mxn', 'Hourly rate (MXN)', 'number', price),
      field('hourly_usd', 'Hourly rate (USD)', 'number', price),
      field('estimated_weeks', 'Estimated weeks per month', 'number', { ...price, min: .01, max: 5 }),
      field('min_weekly_classes', 'Minimum classes per week', 'number', weekly),
      field('max_weekly_classes', 'Maximum classes per week', 'number', weekly),
      field('paypal_surcharge', 'PayPal and Stripe surcharge (%)', 'number', { ...price, max: 100 }),
      field('allow_individual', 'Offer individual classes (1×1)', 'checkbox'),
      field('allow_pairs', 'Offer classes in pairs (2×1)', 'checkbox'),
      field('pricing_disclaimer', 'Pricing disclaimer', 'textarea', { ...required, help: 'Use {weeks} to insert the current estimated weeks per month.' }),
      field('payment_mexico', 'Payment information for Mexico', 'textarea', required),
      field('payment_international', 'Payment information outside Mexico', 'textarea', required)
    ]
  },
  content: {
    heading: 'School page copy',
    fields: [
      field('hero_headline', 'Hero headline', 'text', required),
      field('hero_description', 'Hero supporting text', 'textarea', required),
      field('evolve_description', 'Cambridge Evolve programme description', 'textarea', required)
    ]
  },
  faqs: {
    heading: 'Policies and course information',
    fields: [
      field('cancellation_notice_hours', 'Minimum cancellation notice (hours)', 'number', { ...integer, max: 32767 }),
      field('rescheduling_policy', 'Rescheduling policy', 'textarea', { ...required, help: 'The minimum notice is displayed automatically before this text.' }),
      field('placement_information', 'Placement test information', 'textarea', required),
      field('duration_information', 'Course duration information', 'textarea', required)
    ]
  },
  settings: {
    heading: 'Contact and visibility',
    fields: [
      field('contact_url', 'Main contact or booking URL', 'url', { help: 'The main button uses this URL first, followed by WhatsApp and email.' }),
      field('contact_email', 'Contact email', 'email'),
      field('evolve_url', 'Official Cambridge Evolve URL', 'url'),
      field('primary_cta_label', 'Primary call-to-action label', 'text', required),
      field('secondary_cta_label', 'Hero team button label', 'text', required),
      field('show_testimonials', 'Show published testimonials', 'checkbox'),
      field('show_team', 'Show the teaching team', 'checkbox'),
      field('show_pricing', 'Show the pricing section', 'checkbox')
    ]
  },
  social: {
    heading: 'Social Media & Contact',
    fields: [
      ...socialFields,
      field('whatsapp_number', 'WhatsApp number', 'tel', { maxlength: 40, help: 'Include the country code.' }),
      field('footer_description', 'Footer description', 'textarea', { ...required, maxlength: 500 }),
      field('contact_form_heading', 'Contact form heading', 'text', { ...required, maxlength: 100 }),
      field('contact_form_description', 'Contact form supporting text', 'textarea', { ...required, maxlength: 500 })
    ]
  }
};

const collections = {
  teachers: {
    heading: 'Teaching team',
    singular: 'teacher',
    name: 'display_name',
    fields: [
      field('display_name', 'Display name', 'text', required),
      field('slug', 'Unique slug', 'text', { ...required, pattern: '[a-z0-9]+(?:-[a-z0-9]+)*', help: 'Use lowercase letters, numbers and hyphens.' }),
      field('academic_title', 'Academic title', 'text', required),
      field('experience_years', 'Years of experience', 'number', { ...integer, max: 32767 }),
      field('photo_path', 'Photo path', 'text', { help: 'Enter a site path beginning with / or an absolute web URL.' }),
      field('casual_photo_path', 'Casual photo path', 'text', { help: 'Leave blank to use the suggested path. Enter a site path beginning with / or an absolute web URL to override it.' }),
      field('biography', 'Biography', 'textarea'),
      field('specialisations', 'Teaching specialisations', 'textarea'),
      field('favourite_artist', 'Favourite band or artist'),
      field('favourite_colour', 'Favourite colour'),
      field('favourite_snack', 'Favourite snack'),
      field('pineapple_answer', 'Pineapple on pizza answer'),
      field('favourite_word', 'Favourite word'),
      field('pronunciation', 'Pronunciation'),
      displayOrder, visibility()
    ]
  },
  courses: {
    heading: 'Course modalities',
    singular: 'course',
    name: 'title',
    fields: [
      field('title', 'Course title', 'text', required),
      field('description', 'Course description', 'textarea', required),
      field('audience', 'Audience or proficiency level'),
      field('thumbnail_path', 'Thumbnail image path', 'text', { help: 'Use a site path beginning with / or an HTTP or HTTPS URL.' }),
      displayOrder, visibility('Available')
    ]
  },
  faqs: {
    heading: 'Frequently asked questions',
    singular: 'question',
    name: 'question',
    fields: [
      field('question', 'Question', 'text', required), field('answer', 'Answer', 'textarea', required),
      displayOrder, visibility()
    ]
  },
  testimonials: {
    heading: 'Student testimonials',
    singular: 'testimonial',
    name: 'display_name',
    fields: [
      field('display_name', 'Student name or initials', 'text', required),
      field('quote', 'Testimonial', 'textarea', required),
      field('testimonial_date', 'Date', 'date', { min: '0001-01-01', max: '9999-12-31' }),
      field('source', 'Source'),
      displayOrder, visibility('Published')
    ]
  }
};

const tabs = [
  ['teachers', 'Teachers'],
  ['pricing', 'Pricing'],
  ['content', 'Page content'],
  ['faqs', 'FAQs & policies'],
  ['testimonials', 'Testimonials'],
  ['settings', 'Settings'],
  ['social', 'Social Media & Contact'],
  ['inbox', 'Contact Inbox']
];

const settingsFeedback = {
  pricing: 'Pricing saved.',
  content: 'Page content saved.',
  faqs: 'Policies saved.',
  settings: 'Settings saved.',
  social: 'Social media and contact settings saved.'
};

const fieldAttributes = ['min', 'max', 'step', 'pattern', 'maxlength'];

function renderField(definition, values) {
  const { name, label, type, required: mandatory, help } = definition;
  const value = values[name];
  if (type === 'checkbox') {
    return '<label class="ep-admin-check"><input type="checkbox" name="' + name + '"' + (value ? ' checked' : '') +
      '> <span>' + escapeHtml(label) + '</span></label>';
  }

  const id = 'ep-admin-field-' + name;
  const attributes = ' id="' + id + '" name="' + name + '"' +
    fieldAttributes.filter(attribute => definition[attribute] !== undefined).map(attribute =>
      ' ' + attribute + '="' + escapeHtml(definition[attribute]) + '"'
    ).join('') + (mandatory ? ' required' : '') + (help ? ' aria-describedby="' + id + '-help"' : '');
  const helpMarkup = help ? '<small id="' + id + '-help">' + escapeHtml(help) + '</small>' : '';
  const control = type === 'textarea'
    ? '<textarea rows="3"' + attributes + '>' + escapeHtml(value) + '</textarea>'
    : '<input type="' + type + '" value="' + escapeHtml(value) + '"' + attributes + '>';
  return '<div class="ep-admin-field' + (type === 'textarea' ? ' ep-admin-wide' : '') + '"><label for="' + id + '">' +
    escapeHtml(label) + '</label>' + control + helpMarkup + '</div>';
}

function readFields(form, fields) {
  return Object.fromEntries(fields.map(definition => {
    const { name, type, label, required: mandatory } = definition;
    const input = form.elements.namedItem(name);
    if (type === 'checkbox') return [name, input.checked];
    const value = input.value.trim();
    if (mandatory && !value) throw new Error(label + ' is required.');
    return [name, value || null];
  }));
}

function suggestCasualPhotoPath(form) {
  form.elements.casual_photo_path.placeholder = defaultCasualPhotoPath(form.elements.slug.value.trim());
}

function updateCourseThumbnailPreview(form) {
  const source = photoSource(form.elements.thumbnail_path.value.trim());
  const preview = form.querySelector('.ep-admin-course-thumbnail');
  preview.replaceChildren();
  if (!source) return;
  const image = new Image();
  image.alt = 'Course thumbnail preview';
  image.src = source;
  preview.append(image);
  showLoadedImage(image);
}

function editorFields(section, record) {
  const fields = collections[section].fields;
  if (section === 'teachers' && !record) {
    return fields.map(definition => definition === displayOrder ? {
      ...definition,
      required: false,
      help: 'Leave blank to place this teacher before Teacher Alfred if he is last, or at the end of the list.'
    } : definition);
  }
  if (section !== 'faqs' || !record || record.answer_kind === 'text') return fields;
  return fields.map(definition => definition.name === 'answer' ?
    field('answer', 'Additional answer text', 'textarea', { help: 'The answer above is included automatically.' }) : definition);
}

function messageFor(error) {
  if (error.code === '23505') return 'That slug is already in use. Enter a different slug.';
  if (error.code === 'PGRST116') return 'The record could not be saved. Refresh and confirm your admin access before trying again.';
  return error.message || 'Something went wrong. Try again.';
}

function collectionRecordMeta(section, row) {
  if (section === 'teachers') {
    const years = row.experience_years;
    return row.academic_title + ' · ' + years + (years === 1 ? ' year' : ' years');
  }
  if (section === 'courses') return row.audience;
  if (section === 'testimonials') return row.testimonial_date;
  return '';
}

function orderedRows(rows) {
  return rows.sort((first, second) => first.display_order - second.display_order || first.id.localeCompare(second.id));
}

export function mountEnglishPeakAdmin(root, client) {
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(changeChannel) : null;
  const pendingRows = new Set();
  let state;
  let teacherFilter = 'all';
  let dialog;
  let editedRow;
  let refreshInbox;

  function notice(message, error = false, target = root.querySelector('[data-notice]')) {
    target.textContent = message;
    target.classList.toggle('ep-admin-error', error);
  }

  function writeResult(section, row) {
    state[section] = orderedRows([...state[section].filter(record => record.id !== row.id), row]);
    renderCollection(section);
    channel?.postMessage('updated');
  }

  function renderCollection(section) {
    const collection = collections[section];
    const list = root.querySelector('[data-list="' + section + '"]');
    const rows = state[section].filter(row => section !== 'teachers' || teacherFilter === 'all' ||
      row.is_active === (teacherFilter === 'active'));
    list.innerHTML = '<div class="ep-admin-list-header"><div><h3>' + collection.heading + '</h3>' +
      '<p>Lower display numbers appear first.</p></div><div class="ep-admin-list-actions">' +
      (section === 'teachers' ? '<label>Status <select name="teacher-filter">' +
        '<option value="all">All teachers</option><option value="active">Active</option>' +
        '<option value="inactive">Inactive</option></select></label>' : '') +
      (section === 'courses' ? '' : '<button type="button" class="btn btn-primary" data-add="' + section + '">Add ' +
        collection.singular + '</button>') + '</div></div>' +
      (rows.length ? '<ul class="ep-admin-records">' + rows.map(row => {
        const label = escapeHtml(row[collection.name]);
        const meta = collectionRecordMeta(section, row);
        const id = escapeHtml(row.id);
        const status = section === 'testimonials'
          ? (row.is_active ? 'Published' : 'Unpublished')
          : (row.is_active ? 'Active' : 'Inactive');
        const toggleVerb = section === 'testimonials'
          ? (row.is_active ? 'Unpublish' : 'Publish')
          : (row.is_active ? 'Deactivate' : 'Activate');
        return '<li class="ep-admin-record" data-id="' + id + '"><div class="ep-admin-record-title">' +
          (section === 'teachers' ? teacherPortrait(row, true) : '') +
          '<div><strong>' + label + '</strong>' + (meta ? '<small>' + escapeHtml(meta) + '</small>' : '') + '</div></div>' +
          '<span class="ep-admin-status' + (row.is_active ? ' is-active' : '') + '">' + status + '</span>' +
          '<form class="ep-admin-order" data-order="' + section + '">' +
            '<label>Order<input aria-label="Display order for ' + label + '" name="position" type="number" min="0" max="2147483647" step="1" value="' +
            row.display_order + '" required></label><button class="btn btn-ghost btn-sm" aria-label="Save display order for ' + label +
            '">Save order</button></form>' +
          '<div class="ep-admin-record-actions"><button type="button" class="btn btn-ghost btn-sm" data-edit="' + section +
            '" aria-label="Edit ' + label + '">Edit</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-toggle="' + section + '" aria-label="' + toggleVerb + ' ' +
            label + '">' + toggleVerb + '</button></div></li>';
      }).join('') + '</ul>' : '<p class="ep-admin-empty">No ' + (section === 'teachers' ? 'teachers match this filter.' :
        section === 'testimonials' ? 'testimonials have been added.' : 'records are available.') + '</p>');
    const filter = list.querySelector('[name="teacher-filter"]');
    if (filter) filter.value = teacherFilter;
    loadPortraits(list);
  }

  function socialVisibility() {
    return Object.entries(socialPlatforms).map(([platform, [label]]) => {
      const visible = state.settings[platform + '_enabled'] && socialProfileUrl(platform, state.settings[platform + '_url']);
      return '<li><strong>' + label + '</strong><span>' + (visible ? 'Visible' : 'Hidden') + '</span></li>';
    }).join('');
  }

  function settingsForm(tab) {
    const { heading, fields } = settingsForms[tab];
    const values = state.settings;
    const preview = tab === 'pricing' ? '<section class="ep-admin-wide ep-admin-preview" aria-labelledby="ep-admin-preview-heading">' +
      '<h4 id="ep-admin-preview-heading">Live tuition preview</h4><div data-pricing-preview></div></section>' : '';
    const social = tab === 'social' ? '<section class="ep-admin-wide"><h4>Public visibility</h4>' +
      '<ul class="ep-admin-social-visibility" data-social-visibility>' + socialVisibility() + '</ul></section>' : '';
    return '<form class="ep-admin-card" data-config="' + tab + '"><h3>' + heading + '</h3><div class="ep-admin-fields">' +
      fields.map(definition => renderField(definition, values)).join('') + preview + social +
      '</div><div class="ep-admin-save"><button class="btn btn-primary">Save ' + (tab === 'faqs' ? 'policies' : tab === 'social' ? 'changes' : tab) +
      '</button><p class="ep-admin-notice" data-form-notice role="status"></p></div></form>';
  }

  function showPreview() {
    const form = root.querySelector('[data-config="pricing"]');
    const preview = form.querySelector('[data-pricing-preview]');
    try {
      const draft = readFields(form, settingsForms.pricing.fields);
      const model = pricingModel(draft);
      if (!model) throw new Error();
      preview.innerHTML = '<p>Estimated monthly tuition' + (model.formats.includes('pair') ? ' and cost per person in pairs' : '') +
        '.</p>' + pricingTable(model, model.formats.includes('pair')) + '<p lang="es-MX">' +
        escapeHtml(pricingDisclaimer(draft, model)) + '</p>';
    } catch {
      preview.textContent = 'Enter valid rates, weeks and class counts to see the estimate.';
    }
  }

  function selectTab(tab, moveFocus = false) {
    for (const button of root.querySelectorAll('[data-tab]')) {
      const selected = button.dataset.tab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      root.querySelector('#' + button.getAttribute('aria-controls')).hidden = !selected;
      if (selected && moveFocus) button.focus();
    }
    if (tab === 'inbox') refreshInbox?.();
  }

  function render() {
    root.innerHTML = '<header class="section-hdr ep-admin-header"><div><h2>English Peak</h2>' +
      '<p>Manage the online school page.</p></div>' +
      '<a class="btn btn-ghost" href="/englishpeak" target="_blank" rel="noopener">Open public page</a></header>' +
      '<div class="ep-admin-tabs" role="tablist" aria-label="English Peak administration">' + tabs.map(([tab, title]) =>
        '<button type="button" role="tab" data-tab="' + tab + '" id="ep-admin-tab-' + tab + '" aria-controls="ep-admin-panel-' + tab +
        '" aria-selected="false" tabindex="-1">' + escapeHtml(title) + '</button>'
      ).join('') + '</div><p class="ep-admin-notice" data-notice role="status"></p>' +
      tabs.map(([tab]) => {
        const collection = tab === 'content' ? 'courses' : tab;
        return '<div role="tabpanel" id="ep-admin-panel-' + tab + '" aria-labelledby="ep-admin-tab-' + tab + '" hidden>' +
          (settingsForms[tab] ? settingsForm(tab) : '') +
          (collections[collection] ? '<section class="ep-admin-card" data-list="' + collection + '"></section>' : '') +
          '</div>';
      }).join('') + '<dialog class="ep-admin-dialog" aria-labelledby="ep-admin-editor-title"></dialog>';
    dialog = root.querySelector('dialog');
    dialog.addEventListener('cancel', event => {
      if (dialog.querySelector('form')?.getAttribute('aria-busy') === 'true') event.preventDefault();
    }, { signal });
    for (const section of Object.keys(collections)) renderCollection(section);
    refreshInbox = mountContactInbox(root.querySelector('#ep-admin-panel-inbox'), client,
      root.querySelector('#ep-admin-tab-inbox'), signal);
    showPreview();
    selectTab('teachers');
  }

  async function load() {
    root.innerHTML = '<p class="loading" role="status">Loading English Peak…</p>';
    try {
      const isAdmin = await queryData(client.rpc('ep_is_admin'));
      if (signal.aborted) return;
      if (isAdmin !== true) {
        root.innerHTML = '<p class="ep-admin-error" role="alert">An administrator account is required.</p>';
        return;
      }
      const [settings, teachers, courses, faqs, testimonials] = await Promise.all([
        readSettings(client, signal), readSection(client, 'teachers', { signal }), readSection(client, 'courses', { signal }),
        readSection(client, 'faqs', { signal }), readSection(client, 'testimonials', { signal })
      ]);
      if (signal.aborted) return;
      state = { settings, teachers, courses, faqs, testimonials };
      render();
    } catch (error) {
      if (signal.aborted) return;
      root.innerHTML = '<p class="ep-admin-error" role="alert">Unable to load English Peak. Verify that the school migration is applied and try again.</p>' +
        '<p>' + escapeHtml(error.message) + '</p><button type="button" class="btn btn-ghost" data-retry>Try again</button>';
    }
  }

  function openEditor(section, row) {
    const collection = collections[section];
    const lastOrder = state[section].at(-1)?.display_order ?? 0;
    const data = row ?? (section === 'teachers' ? {} : { display_order: Math.min(lastOrder + 10, 2147483647) });
    editedRow = row;
    const automaticAnswer = section === 'faqs' && row && row.answer_kind !== 'text' ?
      '<div class="ep-admin-faq-preview"><strong>Automatic answer</strong><div lang="es-MX">' +
      paragraphs(faqAnswer({ ...row, answer: '' }, state.settings, pricingModel(state.settings))) + '</div></div>' : '';
    dialog.innerHTML = '<h3 id="ep-admin-editor-title">' + (row ? 'Edit ' : 'Add ') + collection.singular + '</h3>' +
      automaticAnswer + '<form data-editor="' + section + '"><div class="ep-admin-fields">' +
      editorFields(section, row).map(definition => renderField(definition, data)).join('') +
      '</div>' + (section === 'courses' ? '<div class="ep-admin-course-thumbnail"></div>' : '') +
      '<p class="ep-admin-notice" role="alert"></p><div class="ep-admin-dialog-actions">' +
      '<button type="button" class="btn btn-ghost" data-close>Cancel</button>' +
      '<button class="btn btn-primary">Save ' + collection.singular + '</button></div></form>';
    if (section === 'teachers') suggestCasualPhotoPath(dialog.querySelector('form'));
    if (section === 'courses') updateCourseThumbnailPreview(dialog.querySelector('form'));
    dialog.showModal();
  }

  async function saveSettings(form) {
    const tab = form.dataset.config;
    const values = readFields(form, settingsForms[tab].fields);
    if (tab === 'pricing') {
      if (!pricingModel(values)) throw new Error('Check the rates, weeks and weekly class range.');
      if (!values.pricing_disclaimer.includes('{weeks}')) throw new Error('Include {weeks} in the disclaimer to show the current weeks per month.');
    }

    if (tab === 'faqs') values.cancellation_notice_hours = Number(values.cancellation_notice_hours);

    if (tab === 'settings') {
      for (const key of ['contact_url', 'evolve_url']) {
        if (!values[key]) continue;
        const url = webUrl(values[key]);
        if (!url) throw new Error('Enter a valid HTTP or HTTPS URL.');
        values[key] = url;
      }
      if (values.contact_email && !emailAddress(values.contact_email)) throw new Error('Enter a valid contact email.');
    }

    if (tab === 'social') {
      for (const [platform, [label]] of Object.entries(socialPlatforms)) {
        const key = platform + '_url';
        if (!values[key]) continue;
        const url = socialProfileUrl(platform, values[key]);
        if (!url) throw new Error('Enter a valid HTTPS profile URL for ' + label + '.');
        values[key] = url;
      }
      if (values.whatsapp_number) {
        const phone = internationalNumber(values.whatsapp_number);
        if (!phone) throw new Error('Enter a WhatsApp number with its country code and 8–15 digits.');
        values.whatsapp_number = phone.slice(1);
      }
    }

    await saveRecord(client, 'english_peak_settings', values, state.settings.id);
    if (signal.aborted) return;
    Object.assign(state.settings, values);
    if (tab === 'social') form.querySelector('[data-social-visibility]').innerHTML = socialVisibility();
    channel?.postMessage('updated');
    notice(settingsFeedback[tab], false, form.querySelector('[data-form-notice]'));
  }

  async function saveCollection(section, values, id) {
    const { table, columns } = sections[section];
    const row = await saveRecord(client, table, values, id, columns);
    if (signal.aborted) return;
    writeResult(section, row);
    return row.id;
  }

  async function saveEditor(form) {
    const section = form.dataset.editor;
    const values = readFields(form, editorFields(section, editedRow));
    const editingId = editedRow?.id;
    if (section === 'teachers') {
      for (const field of ['photo_path', 'casual_photo_path']) {
        if (!values[field]) continue;
        const path = photoSource(values[field]);
        if (!path) throw new Error('Enter a site path beginning with / or a valid HTTP or HTTPS URL for each photo.');
        values[field] = path;
      }
    }
    if (section === 'courses' && values.thumbnail_path) {
      const path = photoSource(values.thumbnail_path);
      if (!path) throw new Error('Enter a site path beginning with / or a valid HTTP or HTTPS URL for the thumbnail.');
      values.thumbnail_path = path;
    }
    if (section === 'faqs' && values.answer === null) values.answer = '';
    const id = await saveCollection(section, values, editingId);
    if (signal.aborted) return;
    let feedback = 'Saved.';
    if (section === 'teachers' && values.display_order === null) {
      try {
        const teachers = await readSection(client, section, { signal });
        if (signal.aborted) return;
        state.teachers = teachers;
        renderCollection(section);
      } catch {
        if (signal.aborted) return;
        feedback = 'Teacher saved. Reload the page to see the latest display order.';
      }
    }
    dialog.close();
    focusRow(id, '[data-edit]', section);
    notice(feedback);
  }

  function focusRow(id, selector, section) {
    const list = root.querySelector('[data-list="' + section + '"]');
    const row = list.querySelector('[data-id="' + id + '"]');
    (row?.querySelector(selector) ?? list.querySelector('select, button'))?.focus();
  }

  async function mutate(control, action, feedback, id) {
    if (control.getAttribute('aria-busy') === 'true' || (id && pendingRows.has(id))) return;
    if (id) pendingRows.add(id);
    control.setAttribute('aria-busy', 'true');
    const buttons = control.matches('button') ? [control] : [...control.querySelectorAll('button')];
    buttons.forEach(button => { button.disabled = true; });
    try {
      await action();
    } catch (error) {
      if (!signal.aborted) notice(messageFor(error), true, feedback);
    } finally {
      if (id) pendingRows.delete(id);
      control.removeAttribute('aria-busy');
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { tab, add, edit, toggle } = button.dataset;
    if (tab) return selectTab(tab);
    if ('retry' in button.dataset) return load();
    if (add) return openEditor(add);
    if ('close' in button.dataset) return dialog.close();
    if (edit || toggle) {
      const section = edit || toggle;
      const { id } = button.closest('[data-id]').dataset;
      if (pendingRows.has(id)) return;
      const row = state[section].find(item => item.id === id);
      if (edit) return openEditor(section, row);
      mutate(button, async () => {
        await saveCollection(section, { is_active: !row.is_active }, id);
        if (signal.aborted) return;
        notice('Publication status saved.');
        focusRow(id, '[data-toggle]', section);
      }, undefined, id);
    }
  }, { signal });

  root.addEventListener('change', event => {
    if (event.target.name === 'teacher-filter') {
      teacherFilter = event.target.value;
      renderCollection('teachers');
      root.querySelector('[name="teacher-filter"]').focus();
    }
  }, { signal });

  root.addEventListener('input', event => {
    if (event.target.matches('[data-editor="teachers"] input[name="slug"]')) suggestCasualPhotoPath(event.target.form);
    if (event.target.matches('[data-editor="courses"] input[name="thumbnail_path"]')) updateCourseThumbnailPreview(event.target.form);
    if (event.target.closest('[data-config="pricing"]')) showPreview();
  }, { signal });

  root.addEventListener('submit', event => {
    const form = event.target;
    event.preventDefault();
    if (form.dataset.config) {
      mutate(form, () => saveSettings(form), form.querySelector('[data-form-notice]'));
    } else if (form.dataset.editor) {
      mutate(form, () => saveEditor(form), form.querySelector('[role="alert"]'), editedRow?.id);
    } else if (form.dataset.order) {
      const section = form.dataset.order;
      const { id } = form.closest('[data-id]').dataset;
      const position = Number(form.elements.namedItem('position').value);
      mutate(form, async () => {
        await saveCollection(section, { display_order: position }, id);
        if (signal.aborted) return;
        notice('Display order saved.');
        focusRow(id, '[data-order] button', section);
      }, undefined, id);
    }
  }, { signal });

  root.addEventListener('keydown', event => {
    if (!event.target.matches('[role="tab"]')) return;
    const index = tabs.findIndex(([tab]) => tab === event.target.dataset.tab);
    const next = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next][0], true);
  }, { signal });

  load();
  return () => {
    lifecycle.abort();
    channel?.close();
    root.replaceChildren();
  };
}
