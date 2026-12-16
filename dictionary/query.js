// Shared by the URL router, search form and public API. Keep provider spelling for display.
export const maxLength = 100;

export function cleanWord(value) {
  if (typeof value !== 'string' || value.length > 512) return '';
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ')
    .replace(/[‘’ʼ]/g, "'").replace(/[‐‑]/g, '-');
}

export function validWord(word) {
  return word.length <= maxLength && /[\p{L}\p{N}]/u.test(word)
    && /^[\p{L}\p{M}\p{N} .,'&!?()+:–-]+$/u.test(word);
}

export function entryPath(word) {
  return word ? '/dictionary?word=' + encodeURIComponent(word) : '/dictionary';
}
