import { contactDestination, escapeHtml, queryData } from './data.js';
import { contactEndpoint } from './contact.js';

const table = 'english_peak_contact_messages';
const pageSize = 25;
const statuses = { new: 'New (unread)', read: 'Read', replied: 'Replied', resolved: 'Resolved', archived: 'Archived' };
const emailStatuses = { pending: 'Pending', accepted: 'Accepted by provider', failed: 'Failed' };
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const detailColumns = 'id,name,email,whatsapp,message,status,admin_notes,email_delivery_status,email_error,email_attempt_count,created_at,read_at,resolved_at';

function statusOptions(selected) {
  return Object.entries(statuses).map(([key, label]) =>
    '<option value="' + key + '"' + (key === selected ? ' selected' : '') + '>' + label + '</option>'
  ).join('');
}

function entryCard(entry) {
  return '<li class="ep-admin-inbox-record"><div><strong>' + escapeHtml(entry.name) + '</strong>' +
    '<div>' + escapeHtml(entry.email) + (entry.whatsapp ? ' · ' + escapeHtml(entry.whatsapp) : '') + '</div>' +
    '<p>' + escapeHtml(entry.preview) + (entry.preview.length === 120 ? '…' : '') + '</p></div>' +
    '<div class="ep-admin-inbox-meta"><time datetime="' + escapeHtml(entry.created_at) + '">' +
    dateFormat.format(new Date(entry.created_at)) + '</time><span>' + statuses[entry.status] +
    '</span><span>Email ' + emailStatuses[entry.email_delivery_status].toLowerCase() + '</span></div>' +
    '<button type="button" class="btn btn-ghost btn-sm" data-inbox-open="' + entry.id +
    '" aria-label="Open message from ' + escapeHtml(entry.name) + '">Open</button></li>';
}

function emailLabel(entry) {
  const details = {
    configuration: 'Email delivery is not configured.',
    provider: 'The provider declined the request.',
    unconfirmed: 'The provider did not confirm acceptance.'
  };
  return emailStatuses[entry.email_delivery_status] + ' · ' + entry.email_attempt_count +
    (entry.email_attempt_count === 1 ? ' attempt' : ' attempts') +
    (entry.email_error ? ' · ' + details[entry.email_error] : '');
}

function editMessage(entry) {
  const reply = contactDestination({ contact_email: entry.email });
  const whatsapp = contactDestination({ whatsapp_number: entry.whatsapp?.slice(1) });
  return '<div class="ep-admin-inbox-dialog-header"><h3 id="ep-admin-inbox-title">' + escapeHtml(entry.name) + '</h3>' +
    '<button type="button" class="btn btn-ghost" data-inbox-close autofocus>Close</button></div>' +
    '<p>' + escapeHtml(entry.email) + (entry.whatsapp ? ' · ' + escapeHtml(entry.whatsapp) : '') +
    ' · ' + dateFormat.format(new Date(entry.created_at)) + '</p>' +
    '<p class="ep-admin-inbox-message">' + escapeHtml(entry.message) + '</p>' +
    '<div class="ep-admin-inbox-actions">' +
    (reply ? '<a class="btn btn-ghost" href="' + escapeHtml(reply) + '">Reply via Email</a>' : '') +
    (whatsapp ? '<a class="btn btn-ghost" href="' + escapeHtml(whatsapp) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' : '') +
    '</div><p data-inbox-email>' + emailLabel(entry) + '</p>' +
    '<form data-inbox-edit><div class="ep-admin-fields">' +
    '<label class="ep-admin-field">Enquiry status<select name="status">' + statusOptions(entry.status) + '</select></label>' +
    '<label class="ep-admin-field ep-admin-wide">Private notes<textarea rows="3" name="notes" maxlength="5000">' +
    escapeHtml(entry.admin_notes) + '</textarea></label></div>' +
    '<div class="ep-admin-inbox-actions"><button class="btn btn-primary" type="submit">Save enquiry</button>' +
    '<button type="button" class="btn btn-ghost" data-inbox-retry' + (entry.email_delivery_status === 'accepted' ? ' hidden' : '') +
    '>Retry email</button><button type="button" class="btn btn-ghost" data-inbox-delete>Delete enquiry</button></div>' +
    '<p data-inbox-dialog-feedback role="status" class="ep-admin-notice"></p></form>';
}

export function mountContactInbox(panel, client, tab, signal) {
  panel.innerHTML = '<section class="ep-admin-card"><form class="ep-admin-inbox-filters" data-inbox-search>' +
    '<label class="ep-admin-field">Search by name or email<input type="search" name="search" maxlength="254"></label>' +
    '<label class="ep-admin-field">Enquiry status<select name="status"><option value="">All statuses</option>' +
    statusOptions() + '</select></label><button class="btn btn-ghost" type="submit">Search</button>' +
    '<button class="btn btn-ghost" type="button" data-inbox-refresh>Refresh</button></form>' +
    '<p class="ep-admin-notice" data-inbox-status role="status"></p><div data-inbox-results></div>' +
    '<div class="ep-admin-inbox-actions" data-inbox-pages hidden>' +
    '<button class="btn btn-ghost" type="button" data-inbox-page="-1">Previous</button>' +
    '<button class="btn btn-ghost" type="button" data-inbox-page="1">Next</button></div></section>' +
    '<dialog class="ep-admin-dialog ep-admin-inbox-dialog" aria-labelledby="ep-admin-inbox-title"></dialog>';

  const filters = panel.querySelector('[data-inbox-search]');
  const results = panel.querySelector('[data-inbox-results]');
  const status = panel.querySelector('[data-inbox-status]');
  const pages = panel.querySelector('[data-inbox-pages]');
  const dialog = panel.querySelector('dialog');
  let page = 0;
  let listLoad = 0;
  let countLoad = 0;
  let entry;
  let busy = false;

  async function refreshCount() {
    const version = ++countLoad;
    const { count, error } = await client.from(table).select('id', { head: true, count: 'exact' }).eq('status', 'new');
    if (!error && !signal.aborted && version === countLoad) tab.textContent = 'Contact Inbox (' + (count ?? 0) + ')';
  }

  async function refresh() {
    const version = ++listLoad;
    status.textContent = 'Loading enquiries…';
    pages.hidden = true;
    refreshCount();
    try {
      const entries = await queryData(client.rpc('english_peak_contact_inbox', {
        p_search: filters.elements.search.value.trim(),
        p_status: filters.elements.status.value || null,
        p_offset: page * pageSize
      }));
      if (signal.aborted || version !== listLoad) return;
      if (!entries.length && page) { page -= 1; return refresh(); }
      results.innerHTML = entries.length ? '<ul class="ep-admin-inbox-list">' + entries.slice(0, pageSize).map(entryCard).join('') + '</ul>' :
        '<p>No enquiries match this view.</p>';
      status.textContent = '';
      pages.hidden = page === 0 && entries.length <= pageSize;
      pages.querySelector('[data-inbox-page="-1"]').disabled = page === 0;
      pages.querySelector('[data-inbox-page="1"]').disabled = entries.length <= pageSize;
    } catch {
      if (!signal.aborted && version === listLoad) status.textContent = 'Could not load enquiries. Try refreshing.';
    }
  }

  async function open(id) {
    const row = await queryData(client.from(table).select(detailColumns).eq('id', id).single());
    if (signal.aborted || panel.hidden) return;
    entry = row;
    dialog.innerHTML = editMessage(row);
    dialog.showModal();
  }

  async function save(form) {
    const nextStatus = form.elements.status.value;
    const now = new Date().toISOString();
    const changes = {
      status: nextStatus,
      read_at: nextStatus === 'new' ? null : entry.read_at || now,
      resolved_at: nextStatus === 'resolved' ? entry.resolved_at || now : null,
      admin_notes: form.elements.notes.value.trim()
    };
    const saved = await queryData(client.from(table).update(changes).eq('id', entry.id)
      .eq('status', entry.status).eq('admin_notes', entry.admin_notes).select('id').maybeSingle());
    if (!saved) throw new Error('This enquiry changed. Close it and reopen the latest version.');
    if (!signal.aborted) { dialog.close(); await refresh(); }
  }

  async function resendEmail() {
    const session = await queryData(client.auth.getSession());
    if (!session?.session?.access_token) throw new Error('Sign in again to retry the notification.');
    const response = await fetch(contactEndpoint, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.session.access_token },
      body: JSON.stringify({ action: 'retry', id: entry.id })
    });
    if (!response.ok) throw new Error(response.status === 409
      ? 'The notification is in progress, already accepted, or outside its safe retry window.'
      : 'Could not retry the notification.');
    const saved = await queryData(client.from(table)
      .select('email_delivery_status,email_error,email_attempt_count').eq('id', entry.id).single());
    if (signal.aborted) return;
    dialog.querySelector('[data-inbox-email]').textContent = emailLabel(saved);
    dialog.querySelector('[data-inbox-retry]').hidden = saved.email_delivery_status === 'accepted';
    await refresh();
  }

  async function deleteEntry() {
    const deleted = await queryData(client.from(table).delete().eq('id', entry.id).select('id').maybeSingle());
    if (!deleted) throw new Error('The enquiry could not be deleted.');
    if (!signal.aborted) { dialog.close(); await refresh(); }
  }

  async function act(action, feedback, control = dialog) {
    if (busy) return;
    busy = true;
    feedback.textContent = '';
    const buttons = control.matches('button') ? [control] : [...control.querySelectorAll('button')];
    for (const button of buttons) button.disabled = true;
    try {
      await action();
    } catch (error) {
      if (!signal.aborted) feedback.textContent = error instanceof Error ? error.message : 'Could not complete this action.';
    } finally {
      busy = false;
      for (const button of buttons) button.disabled = false;
    }
  }

  panel.addEventListener('submit', event => {
    event.preventDefault();
    if (event.target === filters) { page = 0; refresh(); }
    else if (event.target.matches('[data-inbox-edit]')) {
      act(() => save(event.target), dialog.querySelector('[data-inbox-dialog-feedback]'));
    }
  }, { signal });
  filters.elements.status.addEventListener('change', () => { page = 0; refresh(); }, { signal });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); }, { signal });
  dialog.addEventListener('close', () => {
    if (panel.contains(document.activeElement)) return;
    (panel.querySelector('[data-inbox-open="' + entry.id + '"]') ?? filters.elements.search).focus({ preventScroll: true });
  }, { signal });
  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || busy) return;
    if (button.hasAttribute('data-inbox-refresh')) { refresh(); return; }
    if (button.dataset.inboxPage) { page += Number(button.dataset.inboxPage); refresh(); return; }
    if (button.dataset.inboxOpen) { act(() => open(button.dataset.inboxOpen), status, button); return; }
    if (button.hasAttribute('data-inbox-close')) { dialog.close(); return; }
    const feedback = dialog.querySelector('[data-inbox-dialog-feedback]');
    if (button.hasAttribute('data-inbox-retry')) act(resendEmail, feedback);
    if (button.hasAttribute('data-inbox-delete') && window.confirm('Permanently delete this enquiry?')) act(deleteEntry, feedback);
  }, { signal });
  refreshCount();
  return refresh;
}
