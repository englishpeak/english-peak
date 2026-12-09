import { escapeHtml } from './data.js';
import { contactEndpoint, internationalNumber, normalizeContact, socialPlatforms, socialProfileUrl } from './contact.js';
import { socialPaths } from './social-icons.js';

const errorMessage = 'No pudimos enviar tu mensaje. Por favor, inténtalo nuevamente.';
const successMessage = '¡Gracias por contactarnos! Hemos recibido tu mensaje y te responderemos lo antes posible.';

function renderSocialLinks(settings) {
  const links = Object.entries(socialPlatforms).flatMap(([platform, [label]]) => {
    const address = settings[platform + '_enabled'] && socialProfileUrl(platform, settings[platform + '_url']);
    if (!address) return [];
    return '<a href="' + escapeHtml(address) + '" target="_blank" rel="noopener noreferrer" aria-label="' + label + '">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
      '<path d="' + socialPaths[platform] + '"/></svg></a>';
  });
  return links.length ? '<nav class="ep-school-social-links" aria-label="Redes sociales de English Peak">' + links.join('') + '</nav>' : '';
}

export function renderSchoolFooter(settings) {
  const whatsapp = internationalNumber(settings.whatsapp_number);
  return '<footer class="ep-school-footer" aria-label="English Peak"><div class="ep-school-wrap">' +
    '<div class="ep-school-footer-grid"><div class="ep-school-footer-identity">' +
    '<h2 lang="en">English Peak</h2><p class="ep-school-footer-slogan" lang="en">Speak The Right Way.</p>' +
    '<p>' + escapeHtml(settings.footer_description) + '</p>' + renderSocialLinks(settings) +
    (whatsapp ? '<a class="ep-school-footer-whatsapp" href="https://wa.me/' + whatsapp.slice(1) +
      '" target="_blank" rel="noopener noreferrer">Envíanos un WhatsApp</a>' : '') +
    '</div><section id="contacto" tabindex="-1" aria-labelledby="ep-school-contact-form-heading">' +
    '<h2 id="ep-school-contact-form-heading">' + escapeHtml(settings.contact_form_heading) + '</h2>' +
    '<p>' + escapeHtml(settings.contact_form_description) + '</p>' +
    '<form class="ep-school-contact-form" data-school-contact aria-labelledby="ep-school-contact-form-heading">' +
    '<fieldset><div class="ep-school-contact-fields">' +
    '<label>Nombre<input name="name" autocomplete="name" maxlength="100" placeholder="Tu nombre" required></label>' +
    '<label>Correo electrónico<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="Tu correo electrónico" required></label>' +
    '<label class="ep-school-contact-wide">WhatsApp<input name="whatsapp" type="tel" autocomplete="tel" maxlength="40" placeholder="Tu número de WhatsApp (opcional)"></label>' +
    '<label class="ep-school-contact-wide">Mensaje<textarea name="message" rows="4" maxlength="2000" placeholder="¿Cómo podemos ayudarte?" required></textarea></label>' +
    '</div><div class="ep-school-contact-trap" aria-hidden="true"><label>Sitio web<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<p class="ep-school-contact-privacy" id="ep-school-contact-privacy">Usaremos tus datos para responder a tu consulta.</p>' +
    '<button class="ep-school-button ep-school-button--primary" type="submit" aria-describedby="ep-school-contact-privacy">Enviar mensaje</button>' +
    '</fieldset><p data-contact-feedback role="status" class="ep-school-contact-feedback"></p></form>' +
    '</section></div><p class="ep-school-copyright">© ' + new Date().getFullYear() +
    ' English Peak. Todos los derechos reservados.</p></div></footer>';
}

export async function submitSchoolContact(form, signal) {
  if (form.getAttribute('aria-busy') === 'true') return;
  const values = Object.fromEntries(new FormData(form));
  const feedback = form.querySelector('[data-contact-feedback]');
  if (!normalizeContact(values)) {
    feedback.textContent = 'Revisa los datos del formulario. Incluye el código de país si proporcionas un número de WhatsApp.';
    return;
  }

  const fields = form.querySelector('fieldset');
  const button = form.querySelector('button[type="submit"]');
  form.setAttribute('aria-busy', 'true');
  fields.disabled = true;
  button.textContent = 'Enviando…';
  feedback.textContent = '';
  const request = new AbortController();
  const cancel = () => request.abort();
  const timeout = setTimeout(cancel, 20000);
  signal.addEventListener('abort', cancel, { once: true });

  try {
    const response = await fetch(contactEndpoint, {
      method: 'POST',
      signal: request.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, action: 'submit' })
    });
    if (!response.ok || (await response.json()).accepted !== true) throw new Error();
    form.reset();
    feedback.textContent = successMessage;
  } catch {
    if (!signal.aborted) feedback.textContent = errorMessage;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
    form.removeAttribute('aria-busy');
    fields.disabled = false;
    button.textContent = 'Enviar mensaje';
  }
}
