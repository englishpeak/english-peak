// List published numbers only. Protected content is registered in api/_lib/workouts.js.
export const workouts = [{ number: 1 }, { number: 2 }, { number: 3 }, { number: 4 }];

export const levels = ['A2', 'B1', 'B2', 'C1'];
export const sections = [
  { type: 'choice', name: 'Multiple Choice', count: 10, instruction: 'Choose the best answer.' },
  { type: 'error', name: 'Error Detection', count: 5, instruction: 'Select the underlined part that contains the error.' },
  { type: 'cloze', name: 'Open Cloze', count: 5, instruction: 'Complete the sentence with ONE word.' },
];
export const total = sections.reduce((sum, section) => sum + section.count, 0);

export const twoDigits = number => String(number).padStart(2, '0');
export const workoutName = number => 'Workout ' + twoDigits(number);
export const formatTime = seconds => twoDigits(Math.floor(seconds / 60)) + ':' + twoDigits(seconds % 60);

export function prepareQuestions(set) {
  return sections.flatMap((section, part) => set[section.type].map(question => {
    const q = { ...question, section, part: part + 1 };
    if (section.type === 'error') {
      // Mark the four spans in place so repeated words and punctuation stay unambiguous.
      q.parts = q.text.split(/\[([^\]]+)\]/);
      q.options = q.parts.filter((_, index) => index % 2);
      q.text = q.parts.join('');
      const corrected = [...q.parts];
      corrected[2 * q.answer + 1] = q.correction;
      q.completed = corrected.join('');
    } else {
      q.completed = q.text.replace(/_+/, q.accepted?.[0] ?? q.options[q.answer]);
    }
    return q;
  }));
}

const normalize = word => word.trim().replace(/[‘’ʼ]/g, "'").toLowerCase();

export function createAttempt(questions, now = Date.now) {
  const started = now();
  const answers = questions.map(() => null);
  let result = null;

  return {
    questions,
    answers,
    get elapsed() {
      return result?.seconds ?? Math.floor((now() - started) / 1000);
    },
    get remaining() {
      return answers.filter(answer => !answer).length;
    },
    submit(index, value) {
      if (result || answers[index]) return;
      const q = questions[index];
      if (q.section.type === 'cloze') {
        const word = normalize(value);
        if (!word || /\s/.test(word)) return;
        answers[index] = { value: value.trim(), correct: q.accepted.some(option => normalize(option) === word) };
      } else {
        if (!Number.isInteger(value) || !q.options[value]) return;
        answers[index] = { value, correct: value === q.answer };
      }
      return answers[index];
    },
    finish() {
      if (result) return result;
      const score = answers.filter(answer => answer?.correct).length;
      function breakdown(label, matches) {
        let correct = 0;
        let count = 0;
        questions.forEach((q, index) => {
          if (!matches(q)) return;
          count++;
          if (answers[index]?.correct) correct++;
        });
        return { label, correct, count };
      }
      result = {
        score,
        maxScore: questions.length,
        percentage: Math.round(100 * score / questions.length),
        incorrect: questions.length - score - this.remaining,
        unanswered: this.remaining,
        seconds: this.elapsed,
        bySection: sections.map(section => breakdown(section.name, q => q.section === section)),
        byLevel: levels.map(level => breakdown(level, q => q.level === level)),
      };
      return result;
    },
  };
}

export const palette = ['#EAE5FA', '#E0EFFB', '#E3EDE4', '#FBE5D6', '#F5E1E8', '#FFF2CC', '#DBF1ED', '#F1E4F5'];

// The wand uses the original eight pastels. The extra shades give each question a distinct background.
export const questionPalette = [
  ...palette,
  '#D5E1FC', '#FBD7D9', '#E9F3CE', '#D1F0F8', '#FFDEB9', '#DFD5F7',
  '#D2F1D8', '#F8D7EE', '#F4EACD', '#D6E5ED', '#F9EBD9', '#C9E9E2',
];

export function pickQuestionColour(assigned, previous) {
  const available = questionPalette.filter(colour => colour !== previous && !assigned.includes(colour));
  return available[Math.floor(Math.random() * available.length)];
}

export function nextAppearance({ mode, colour }) {
  if (mode === 'white') {
    const available = palette.filter(value => value !== colour);
    return { mode: 'colour', colour: available[Math.floor(Math.random() * available.length)] };
  }
  return { mode: mode === 'colour' ? 'dark' : 'white', colour };
}
