import { queryData, webUrl } from '../englishpeak/data.js';

export const pageTitle = 'Teacher Alfred Group';
export const publicPageUrl = 'https://epeak.app/teacheralfred';
export const settingsTable = 'teacher_alfred_settings';
export const linksTable = 'teacher_alfred_links';
export const assetBucket = 'teacheralfred-assets';
export const maxImageBytes = 4 * 1024 * 1024;
export const maxLinks = 500;
export const assetFields = {
  logo: { column: 'logo_path', label: 'Logo', fallback: '/images/teacheralfred/logo.png' },
  profile: { column: 'profile_path', label: 'Profile photograph', fallback: '/images/teacheralfred/profile.jpg' }
};

export const defaultAppearance = {
  intro_text: 'Ofrecemos soluciones completas para el aprendizaje de inglés, desde contenido gratuito hasta cursos personalizados y programas empresariales.',
  background_color: '#05052f',
  text_color: '#ffffff',
  button_background_color: '#ffffff',
  button_text_color: '#05052f'
};

export const colorFields = {
  background_color: 'Background colour',
  text_color: 'Main text colour',
  button_background_color: 'Button background colour',
  button_text_color: 'Button text colour'
};

export const settingsColumns = 'id,logo_path,profile_path,intro_text,background_color,text_color,button_background_color,button_text_color,updated_at';
const linkColumns = 'id,label,destination_url,is_active,display_order,open_in_new_tab';

export function readSettings(client) {
  return queryData(client.from(settingsTable).select(settingsColumns).eq('id', 1).single());
}

export function readLinks(client, { published = false } = {}) {
  let query = client.from(linksTable).select(linkColumns).order('display_order').order('id').limit(maxLinks);
  if (published) query = query.eq('is_active', true).not('destination_url', 'is', null);
  return queryData(query);
}

export function destinationUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  const url = webUrl(value.trim());
  return url.length <= 2048 ? url : '';
}

export function brandingUrl(client, path) {
  return client.storage.from(assetBucket).getPublicUrl(path).data.publicUrl;
}
