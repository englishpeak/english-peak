/**
 * @typedef {'base'|'infinitive'|'gerund'} Pattern
 * @typedef {{ pattern: string, meaning: string, example: string }} Comparison
 * @typedef {object} VerbEntry
 * @property {string} id
 * @property {string} verb
 * @property {string} level
 * @property {'A'|'B'|'C'|'D'} category
 * @property {string} template
 * @property {string} complement
 * @property {Record<Pattern, string>} forms All three choices shown to the learner.
 * @property {Partial<Record<Pattern, string>>} answers Exact completions for this particular template.
 * @property {string} note
 * @property {string} [definition]
 * @property {string} [context]
 * @property {Comparison[]} [comparison]
 */

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const PATTERNS = { base: 'Base form', infinitive: 'To-infinitive', gerund: '-ing form' };

function shuffled(entries) {
  const order = [...entries];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Attempts belong to entries, so hiding a level or revisiting a verb never
// erases a miss, counts a second point or changes the chosen completion.
export class PracticeSession {
  /** @param {VerbEntry[]} entries @param {string[]} [selected] */
  constructor(entries, selected = LEVELS) {
    this.available = LEVELS.filter(level => entries.some(entry => entry.level === level));
    if (!this.available.length) throw new Error('No accessible verbs');
    this.levels = this.available.filter(level => selected.includes(level));
    if (!this.levels.length) this.levels = [...this.available];
    this.order = shuffled(entries);
    /** @type {Map<string, Pattern>} */
    this.answered = new Map();
    this.missed = new Set();
    /** @type {VerbEntry[]} */
    this.history = [];
    this.current = this.pool[0];
    this.seen = new Set([this.current.id]);
  }

  get pool() {
    return this.order.filter(entry => this.levels.includes(entry.level));
  }

  get remaining() {
    return this.pool.filter(entry => !this.answered.has(entry.id));
  }

  // A manual jump can leave a prompt unresolved. Return to skipped prompts
  // only after giving every unseen one in the selection a turn.
  get nextEntry() {
    const others = this.remaining.filter(entry => entry !== this.current);
    return others.find(entry => !this.seen.has(entry.id)) ?? others[0];
  }

  get mistakes() {
    return this.pool.filter(entry => this.missed.has(entry.id) && this.answered.has(entry.id));
  }

  get summary() {
    const total = this.pool.length - this.remaining.length;
    const retries = this.mistakes.length;
    const first = total - retries;
    return { total, first, retries, accuracy: total ? Math.round(100 * first / total) : 0 };
  }

  toggle(level) {
    if (!this.available.includes(level)) return false;
    if (this.levels.includes(level)) {
      if (this.levels.length === 1) return false;
      this.levels = this.levels.filter(item => item !== level);
    } else {
      this.levels = this.available.filter(item => item === level || this.levels.includes(item));
    }
    this.history = this.history.filter(entry => this.levels.includes(entry.level));
    if (!this.levels.includes(this.current.level)) {
      this.current = this.nextEntry ?? this.pool[0];
      this.seen.add(this.current.id);
    }
    return true;
  }

  jump(id) {
    const entry = this.pool.find(item => item.id === id);
    if (!entry || entry === this.current) return;
    this.history.push(this.current);
    this.current = entry;
    this.seen.add(entry.id);
  }

  previous() {
    this.current = this.history.pop() ?? this.current;
  }

  next() {
    const next = this.nextEntry;
    if (this.answered.has(this.current.id) && next) this.jump(next.id);
  }

  shuffle() {
    this.order = shuffled(this.order);
    const next = this.nextEntry;
    if (next) this.jump(next.id);
  }

  /** @param {Pattern} pattern */
  answer(pattern) {
    const { id, answers } = this.current;
    if (this.answered.has(id) || !Object.hasOwn(PATTERNS, pattern)) return false;
    if (!Object.hasOwn(answers, pattern)) {
      this.missed.add(id);
      return false;
    }
    this.answered.set(id, pattern);
    return true;
  }

  review() {
    return this.mistakes.length ? new PracticeSession(this.mistakes) : null;
  }
}
