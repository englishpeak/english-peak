import { escapeHtml, queryData, saveRecord } from '../englishpeak/data.js';
import {
  assetBucket, assetFields, brandingUrl, colorFields, destinationUrl, linksTable, maxImageBytes,
  maxLinks, readLinks, readSettings, settingsColumns, settingsTable
} from './data.js';
import { loadBrandImages } from './images.js';
import { renderLanding } from './page.js';

const appearanceFields = ['intro_text', ...Object.keys(colorFields)];

const assetControls = Object.entries(assetFields).map(([kind, { label }]) => `
  <div class="ta-admin-upload">
    <label>${label}<input type="file" data-asset="${kind}" accept="image/png,image/jpeg,image/webp"></label>
    <p data-file-status="${kind}"></p>
    <button type="button" class="btn btn-ghost btn-sm" data-remove-asset="${kind}">Remove ${label.toLowerCase()}</button>
  </div>`).join('');

const adminMarkup = `
  <header class="section-hdr">
    <h2>Teacher Alfred</h2>
    <a href="/teacheralfred" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">Open public page</a>
  </header>
  <div class="ta-admin-tabs" role="tablist" aria-label="Teacher Alfred settings">
    <button type="button" id="ta-tab-links" role="tab" aria-controls="ta-links-panel" aria-selected="true">Links</button>
    <button type="button" id="ta-tab-appearance" role="tab" aria-controls="ta-appearance-panel" aria-selected="false" tabindex="-1">Appearance</button>
  </div>
  <p class="ta-admin-status" role="status"></p>
  <button type="button" class="btn btn-ghost" data-retry hidden>Reload settings</button>
  <section id="ta-links-panel" role="tabpanel" aria-labelledby="ta-tab-links">
    <div class="ta-admin-toolbar"><button type="button" class="btn btn-primary" data-add-link disabled>Add link</button></div>
    <form class="ta-admin-form ta-link-form" hidden>
      <fieldset>
        <legend></legend>
        <label>Button label<input name="label" required maxlength="160"></label>
        <label>Destination URL<input name="destination_url" type="url" placeholder="https://" maxlength="2048"></label>
        <label class="ta-admin-check"><input name="is_active" type="checkbox" checked> Active</label>
        <label class="ta-admin-check"><input name="open_in_new_tab" type="checkbox"> Open in a new tab</label>
        <div class="ta-admin-actions">
          <button type="submit" class="btn btn-primary">Save link</button>
          <button type="button" class="btn btn-ghost" data-cancel-link>Cancel</button>
        </div>
      </fieldset>
    </form>
    <p data-empty-links hidden>No links yet.</p>
    <ol class="ta-admin-links" aria-label="Link order" role="list"></ol>
  </section>
  <section id="ta-appearance-panel" role="tabpanel" aria-labelledby="ta-tab-appearance" hidden>
    <div class="ta-admin-appearance">
      <form class="ta-admin-form ta-appearance-form">
        <fieldset disabled>
          <p class="ta-upload-help">PNG, JPG or WebP up to 4 MB per image.</p>
          ${assetControls}
          <label>Introductory paragraph<textarea name="intro_text" rows="4" maxlength="1200" required></textarea></label>
          <div class="ta-admin-colors">
            ${Object.entries(colorFields).map(([name, label]) => `<label>${label}<input name="${name}" type="color"></label>`).join('')}
          </div>
          <button class="btn btn-primary" type="submit">Save changes</button>
        </fieldset>
      </form>
      <div class="ta-admin-preview" lang="es">
        <h3 lang="en">Live preview</h3>
        <div data-preview></div>
      </div>
    </div>
  </section>`;

function linkRows(links) {
  return links.map((link, index) => {
    const label = escapeHtml(link.label);
    const url = destinationUrl(link.destination_url);
    return `<li class="ta-admin-link" data-link-id="${link.id}">
      <span class="ta-drag-handle" draggable="true" aria-hidden="true" title="Drag to reorder">⠿</span>
      <div class="ta-link-details">
        <strong>${label}</strong>
        ${url ? `<span>${escapeHtml(url)}</span>` : '<span>No destination</span>'}
      </div>
      <span class="ta-link-status" data-active="${link.is_active}">${link.is_active ? 'Active' : 'Inactive'}</span>
      <div class="ta-admin-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-action="up" aria-label="Move ${label} up" ${index ? '' : 'disabled'}>↑</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="down" aria-label="Move ${label} down" ${index + 1 < links.length ? '' : 'disabled'}>↓</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="edit" aria-label="Edit ${label}">Edit</button>
        <button class="btn btn-danger btn-sm" type="button" data-action="delete" aria-label="Delete ${label}">Delete</button>
      </div>
    </li>`;
  }).join('');
}

export function mountTeacherAlfredAdmin(panel, client) {
  const view = document.createElement('div');
  view.innerHTML = adminMarkup;
  panel.replaceChildren(view);
  const listeners = new AbortController();
  const find = selector => view.querySelector(selector);
  const listen = (element, event, callback) => element.addEventListener(event, callback, { signal: listeners.signal });
  const tabs = [...view.querySelectorAll('[role="tab"]')];
  const list = find('.ta-admin-links');
  const addButton = find('[data-add-link]');
  const retryButton = find('[data-retry]');
  const linkForm = find('.ta-link-form');
  const appearanceForm = find('.ta-appearance-form');
  const status = find('.ta-admin-status');
  const preview = find('[data-preview]');
  const draftImages = {};
  let settings;
  let links = [];
  let editingId = null;
  let draggedId = null;
  let dropTarget = null;
  let busy = false;

  function say(message, error = false) {
    status.textContent = message;
    status.classList.toggle('ta-admin-error', error);
  }

  function selectTab(tab) {
    for (const item of tabs) {
      const active = item === tab;
      item.setAttribute('aria-selected', active);
      item.tabIndex = active ? 0 : -1;
      find('#' + item.getAttribute('aria-controls')).hidden = !active;
    }
  }

  for (const tab of tabs) {
    listen(tab, 'click', () => selectTab(tab));
    listen(tab, 'keydown', event => {
      const target = { ArrowLeft: tabs.find(item => item !== tab), ArrowRight: tabs.find(item => item !== tab), Home: tabs[0], End: tabs.at(-1) }[event.key];
      if (!target) return;
      event.preventDefault();
      selectTab(target);
      target.focus();
    });
  }

  function renderPreview() {
    const values = Object.fromEntries(appearanceFields.map(field => [field, appearanceForm.elements[field].value]));
    preview.innerHTML = renderLanding({ ...settings, ...values }, links, {
      assetUrl: path => brandingUrl(client, path), draftImages
    });
    loadBrandImages(preview);
  }

  function renderLinks() {
    list.innerHTML = linkRows(links);
    find('[data-empty-links]').hidden = links.length > 0;
    addButton.disabled = !settings || links.length >= maxLinks;
    renderPreview();
  }

  function showAsset(kind) {
    const saved = settings[assetFields[kind].column];
    const draft = draftImages[kind];
    const message = draft === null ? 'Removal pending' : draft?.file.name ?? (saved ? 'Uploaded image' : 'Using the default fallback');
    find(`[data-file-status="${kind}"]`).textContent = message;
    find(`[data-remove-asset="${kind}"]`).disabled = draft === null || (!draft && !saved);
  }

  function stageImage(kind, draft) {
    if (draftImages[kind]?.url) URL.revokeObjectURL(draftImages[kind].url);
    draftImages[kind] = draft;
    showAsset(kind);
    renderPreview();
  }

  async function run(action, failureMessage, pendingMessage = 'Saving…') {
    if (busy) return;
    busy = true;
    say(pendingMessage);
    view.setAttribute('aria-busy', 'true');
    linkForm.querySelector('fieldset').disabled = true;
    appearanceForm.querySelector('fieldset').disabled = true;
    try {
      await action();
    } catch (error) {
      say(failureMessage(error), true);
    } finally {
      busy = false;
      view.removeAttribute('aria-busy');
      linkForm.querySelector('fieldset').disabled = false;
      appearanceForm.querySelector('fieldset').disabled = !settings;
    }
  }

  function load() {
    return run(async () => {
      [settings, links] = await Promise.all([readSettings(client), readLinks(client)]);
      for (const field of appearanceFields) appearanceForm.elements[field].value = settings[field];
      for (const kind of Object.keys(assetFields)) {
        if (draftImages[kind]?.url) URL.revokeObjectURL(draftImages[kind].url);
        delete draftImages[kind];
        showAsset(kind);
      }
      renderLinks();
      retryButton.hidden = true;
      say('');
    }, () => {
      retryButton.hidden = false;
      return 'Teacher Alfred settings could not be loaded.';
    }, 'Loading Teacher Alfred settings…');
  }

  function openLinkForm(link) {
    editingId = link?.id ?? null;
    linkForm.reset();
    linkForm.querySelector('legend').textContent = link ? 'Edit link' : 'Add link';
    if (link) {
      linkForm.elements.label.value = link.label;
      linkForm.elements.destination_url.value = link.destination_url ?? '';
      linkForm.elements.is_active.checked = link.is_active;
      linkForm.elements.open_in_new_tab.checked = link.open_in_new_tab;
    }
    linkForm.hidden = false;
    linkForm.elements.label.focus();
  }

  function focusAction(id, action = 'edit') {
    const row = list.querySelector(`[data-link-id="${id}"]`);
    (row?.querySelector(`[data-action="${action}"]:enabled`) || row?.querySelector('[data-action="edit"]') || addButton).focus();
  }

  listen(retryButton, 'click', load);
  listen(addButton, 'click', () => { if (!busy) openLinkForm(); });
  listen(find('[data-cancel-link]'), 'click', () => {
    linkForm.hidden = true;
    focusAction(editingId);
  });
  listen(linkForm, 'submit', event => {
    event.preventDefault();
    const fields = linkForm.elements;
    const label = fields.label.value.trim();
    const value = fields.destination_url.value.trim();
    const url = destinationUrl(value);
    if (!label || (value && !url)) return say('Enter a button label and, if supplied, a valid HTTP or HTTPS URL.', true);
    const values = {
      label, destination_url: url || null, is_active: fields.is_active.checked,
      open_in_new_tab: fields.open_in_new_tab.checked
    };
    return run(async () => {
      const record = await saveRecord(client, linksTable, values, editingId ?? undefined);
      links = await readLinks(client);
      linkForm.hidden = true;
      renderLinks();
      focusAction(record.id);
      say('Link saved.');
    }, error => error?.code === '23514' ? `Check the link fields and the ${maxLinks}-link limit.` : 'The link could not be saved.');
  });

  function moveLink(id, to, action) {
    const from = links.findIndex(link => link.id === id);
    if (from < 0 || to < 0 || to >= links.length || to === from) return;
    const reordered = [...links];
    reordered.splice(to, 0, ...reordered.splice(from, 1));
    return run(async () => {
      const { error } = await client.rpc('teacher_alfred_reorder_links', { ordered_ids: reordered.map(link => link.id) });
      if (error) {
        links = await readLinks(client);
        renderLinks();
        throw error;
      }
      links = reordered;
      renderLinks();
      if (action) focusAction(id, action);
      say('Link order saved.');
    }, () => 'The link order could not be saved. The latest available order is shown.');
  }

  listen(list, 'click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || busy) return;
    const index = links.findIndex(link => link.id === button.closest('[data-link-id]').dataset.linkId);
    const link = links[index];
    const { action } = button.dataset;
    if (action === 'edit') return openLinkForm(link);
    if (action === 'up' || action === 'down') return moveLink(link.id, index + (action === 'up' ? -1 : 1), action);
    if (!confirm(`Permanently delete “${link.label}”?`)) return;
    return run(async () => {
      await queryData(client.from(linksTable).delete().eq('id', link.id).select('id').single());
      links = await readLinks(client);
      if (editingId === link.id) linkForm.hidden = true;
      renderLinks();
      focusAction(links[Math.min(index, links.length - 1)]?.id);
      say('Link deleted.');
    }, () => 'The link could not be deleted.');
  });

  function clearDropTarget() {
    dropTarget?.classList.remove('ta-drag-target');
    dropTarget = null;
  }

  listen(list, 'dragstart', event => {
    if (busy || !event.target.matches('.ta-drag-handle')) return event.preventDefault();
    draggedId = event.target.closest('[data-link-id]').dataset.linkId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', draggedId);
  });
  listen(list, 'dragover', event => {
    const row = event.target.closest('[data-link-id]');
    if (!draggedId || !row) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dropTarget !== row) {
      clearDropTarget();
      dropTarget = row;
      row.classList.add('ta-drag-target');
    }
  });
  listen(list, 'drop', event => {
    const row = event.target.closest('[data-link-id]');
    if (!draggedId || !row) return;
    event.preventDefault();
    const id = draggedId;
    draggedId = null;
    clearDropTarget();
    return moveLink(id, links.findIndex(link => link.id === row.dataset.linkId));
  });
  listen(list, 'dragend', () => { draggedId = null; clearDropTarget(); });

  for (const kind of Object.keys(assetFields)) {
    const input = find(`[data-asset="${kind}"]`);
    listen(input, 'change', () => {
      const [file] = input.files;
      input.value = '';
      if (!file) return;
      if (!file.size || file.size > maxImageBytes) return say('Choose an image of 4 MB or less.', true);
      if (file.type && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        return say('Choose a PNG, JPG or WebP image.', true);
      }
      stageImage(kind, { file, url: URL.createObjectURL(file) });
      say('');
    });
    listen(find(`[data-remove-asset="${kind}"]`), 'click', () => stageImage(kind, null));
  }
  listen(appearanceForm, 'input', renderPreview);

  async function uploadImage(kind, file) {
    const { data } = await client.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error('Sign in again to upload branding images.');
    const response = await fetch('/api/teacher-alfred-image?kind=' + kind, {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/octet-stream' }, body: file
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.path) throw new Error(result.error || 'The image could not be uploaded.');
    return result.path;
  }

  async function removeImages(paths) {
    if (paths.length) await queryData(client.storage.from(assetBucket).remove(paths));
  }

  listen(appearanceForm, 'submit', event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(appearanceForm));
    values.intro_text = values.intro_text?.trim();
    if (!values.intro_text) return say('Enter an introductory paragraph.', true);
    return run(async () => {
      const uploaded = [];
      const replaced = [];
      let saved;
      try {
        for (const [kind, draft] of Object.entries(draftImages)) {
          const { column } = assetFields[kind];
          if (settings[column]) replaced.push(settings[column]);
          values[column] = draft ? await uploadImage(kind, draft.file) : null;
          if (values[column]) uploaded.push(values[column]);
        }
        saved = await queryData(client.from(settingsTable).update(values).eq('id', 1)
          .eq('updated_at', settings.updated_at).select(settingsColumns).maybeSingle());
        if (!saved) {
          retryButton.hidden = false;
          throw new Error('Appearance changed in another session. Reload settings before saving again.');
        }
      } catch (error) {
        // Storage rejects deletion if a successful but unacknowledged save references the file.
        await removeImages(uploaded).catch(() => {});
        throw error;
      }
      settings = saved;
      for (const kind of Object.keys(draftImages)) {
        if (draftImages[kind]?.url) URL.revokeObjectURL(draftImages[kind].url);
        delete draftImages[kind];
        showAsset(kind);
      }
      renderPreview();
      const cleanup = await removeImages(replaced).then(() => true, () => false);
      say(cleanup ? 'Appearance saved.' : 'Appearance saved. An unused image could not be removed from Storage.', !cleanup);
    }, error => error instanceof Error ? error.message : 'Appearance could not be saved.');
  });

  load();
  return () => {
    listeners.abort();
    for (const draft of Object.values(draftImages)) if (draft?.url) URL.revokeObjectURL(draft.url);
    view.remove();
  };
}
