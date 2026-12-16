import { cleanWord, validWord } from './query.js';

const key = 'ep-dictionary-history';

export function recentSearches() {
  let words = [];
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(stored)) {
      for (const value of stored) {
        const word = cleanWord(value);
        if (validWord(word) && !matches(word)) words.push(word);
        if (words.length === 20) break;
      }
    }
  } catch { /* Keep history in memory when storage is blocked. */ }

  function matches(word) {
    return words.some(value => value.toLowerCase() === word.toLowerCase());
  }

  function save(next) {
    words = next;
    try {
      if (words.length) localStorage.setItem(key, JSON.stringify(words));
      else localStorage.removeItem(key);
    } catch {}
  }

  const except = word => words.filter(value => value.toLowerCase() !== word.toLowerCase());
  return {
    latest: () => words.slice(0, 5),
    add: word => save([word, ...except(word)].slice(0, 20)),
    remove: word => save(except(word)),
    clear: () => save([]),
  };
}
