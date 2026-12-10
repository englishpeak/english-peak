import { escapeHtml } from '../englishpeak/data.js';
import { assetFields, colorFields, defaultAppearance, destinationUrl, pageTitle, publicPageUrl } from './data.js';

function renderImage(kind, settings, assetUrl, draftImages) {
  const { column, fallback } = assetFields[kind];
  const savedPath = settings[column];
  const draft = draftImages?.[kind];
  const source = draft?.url || (draft === null || !savedPath ? fallback : assetUrl(savedPath));
  return `<img class="ta-image" src="${escapeHtml(source)}" alt="" data-ta-fallback="${fallback}">`;
}

function renderLinks(links, preview) {
  return links.filter(link => link.is_active).map(link => {
    const url = destinationUrl(link.destination_url);
    const label = escapeHtml(link.label);
    if (preview) return `<li><span class="ta-link">${label}</span></li>`;
    if (!url) return '';
    const target = link.open_in_new_tab ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<li><a class="ta-link" href="${escapeHtml(url)}"${target}>${label}</a></li>`;
  }).join('');
}

export function renderLanding(settings = {}, links = [], { assetUrl, draftImages } = {}) {
  const preview = Boolean(draftImages);
  const container = preview ? 'div' : 'main';
  const heading = preview ? 'div' : 'h1';
  const colors = Object.keys(colorFields).map(key => {
    const value = /^#[0-9a-f]{6}$/i.test(settings[key]) ? settings[key] : defaultAppearance[key];
    return `--ta-${key.replaceAll('_', '-')}:${value}`;
  }).join(';');
  const items = renderLinks(links, preview);
  const list = items ? `<ul class="ta-links" role="list">${items}</ul>` : '';

  return `<${container} class="ta-landing" style="${colors}">
    <${heading} class="ta-logo" ${preview ? '' : `aria-label="${pageTitle}"`}>
      <span class="ta-logo-text" aria-hidden="true">${pageTitle}</span>
      ${renderImage('logo', settings, assetUrl, draftImages)}
    </${heading}>
    <div class="ta-profile" role="img" aria-label="Teacher Alfred">
      <span aria-hidden="true">TA</span>
      ${renderImage('profile', settings, assetUrl, draftImages)}
    </div>
    <p class="ta-intro">${escapeHtml(settings.intro_text ?? defaultAppearance.intro_text)}</p>
    ${list && (preview ? list : `<nav class="ta-navigation" aria-label="Enlaces de ${pageTitle}">${list}</nav>`)}
  </${container}>`;
}

export function renderPage(settings, links, assetUrl) {
  const description = escapeHtml(settings.intro_text ?? defaultAppearance.intro_text);
  const imagePath = settings.logo_path || settings.profile_path;
  const artwork = imagePath ? assetUrl(imagePath) : new URL(assetFields.logo.fallback, publicPageUrl).href;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${publicPageUrl}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${publicPageUrl}">
  <meta property="og:image" content="${escapeHtml(artwork)}">
  <meta name="twitter:card" content="summary">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400&display=swap">
  <link rel="stylesheet" href="/teacheralfred/styles.css">
  <script type="module" src="/teacheralfred/images.js"></script>
</head>
<body class="ta-page">
  ${renderLanding(settings, links, { assetUrl })}
</body>
</html>`;
}
