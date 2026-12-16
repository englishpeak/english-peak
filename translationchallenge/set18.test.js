import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
const originalSet = vm.runInNewContext(`${script.slice(
  script.indexOf("const sets="), script.indexOf("// Build out common, fully equivalent forms")
)}
sets.find(({ id }) => id === 18)`);
const app = vm.runInNewContext(`${script.slice(0, script.lastIndexOf("render();"))}
  ({ sets, state, entry, currentUserAnswer, normalizeAnswer, stripPunctuationWords, valid })
`, {
  document: { getElementById: () => ({ addEventListener() {} }), addEventListener() {} }
});
const set = app.sets.find(({ id }) => id === 18);
const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");

test("Set 18 preserves the supplied content in order and leaves Sets 1–17 unchanged", () => {
  assert.equal(set.title, "Set 18");
  assert.deepEqual(Array.from(app.sets.slice(0, 18), ({ id, sentences }) => [id, sentences.length]),
    Array.from({ length: 18 }, (_, i) => [i + 1, i < 9 ? 30 : 24]));
  assert.equal(digest(app.sets.slice(0, 17)), "465cf2230c1f03a33a46bdff01b49d9a45300f3cc3a2be4b846ebb3d22d24306");
  assert.equal(digest(originalSet.sentences), "128279e6aab5aaa30915371cf9d7ce1b7d8c1bd034d732dc0b8e24f0e1128881");
  assert.deepEqual(Array.from(set.sentences, s => s.id), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.deepEqual(Array.from(set.sentences, s => s.level),
    "B1 B2 A1 B1 C1 A1 B2 A2 B1 C1 B1 B1 A1 B2 A2 B2 C1 A1 B2 B2 A2 C1 A2 B1".split(" "));
  assert.equal(originalSet.sentences.reduce((total, s) => total + s.acceptedAnswers.length, 0), 199);
  for (const [index, sentence] of set.sentences.entries()) {
    const original = originalSet.sentences[index];
    const acceptedAnswers = sentence.acceptedAnswers.slice(0, original.acceptedAnswers.length);
    assert.equal(JSON.stringify({ ...sentence, acceptedAnswers }), JSON.stringify(original), `Item ${sentence.id}`);
  }
  for (const [id, target, form = target] of [
    [3, "shoelace"], [8, "stapler"], [11, "get tangled up", "got tangled up"],
    [16, "strainer"], [17, "haggle", "haggling"]
  ]) {
    const sentence = set.sentences[id - 1];
    assert.ok(sentence.primaryAnswer.includes(form));
    assert.ok(sentence.note.toLowerCase().includes(target));
  }
});

test("Every Set 18 prompt gains Medium and Hard alternatives, especially longer prompts", () => {
  for (const [index, sentence] of set.sentences.entries()) {
    const additions = sentence.acceptedAnswers.slice(originalSet.sentences[index].acceptedAnswers.length);
    const longer = sentence.spanish.split(/\s+/).length >= 10;
    assert.ok(additions.length >= (longer ? 52 : 22), `Hard alternatives for item ${sentence.id}`);
    const opening = sentence.mediumPrompt.slice(0, -3);
    const completions = additions.filter(answer => answer.startsWith(`${opening} `));
    assert.ok(completions.length >= (longer ? 16 : 8), `Medium completions for item ${sentence.id}`);
  }
});

test("Set 18 accepts every primary and curated Hard answer with existing normalization", () => {
  for (const sentence of set.sentences) {
    const answers = [sentence.primaryAnswer, ...sentence.acceptedAnswers];
    assert.ok(sentence.note.trim());
    assert.equal(new Set(answers.map(app.normalizeAnswer)).size, answers.length, `Item ${sentence.id}`);
    for (const answer of answers) {
      assert.ok(app.valid(answer, sentence, "Hard"), answer);
      const variant = answer.toUpperCase().replaceAll("'", "’").replaceAll(" ", "  ").replace(/[.!?]$/, "");
      assert.ok(app.valid(`  ${variant}!!  `, sentence, "Hard"), variant);
    }
  }
});

test("Set 18 can be solved using only the Easy tiles and each locked Medium opening", () => {
  app.state.setId = set.id;
  for (const [index, sentence] of set.sentences.entries()) {
    app.state.index = index;
    app.state.difficulty = "Easy";
    app.entry().chosen = app.stripPunctuationWords(sentence.primaryAnswer).map((word, id) => ({ word, id }));
    assert.ok(app.valid(app.currentUserAnswer(), sentence), `Easy item ${sentence.id}`);
    assert.equal(app.valid(sentence.acceptedAnswers[0], sentence), false);

    app.state.difficulty = "Medium";
    const opening = sentence.mediumPrompt.slice(0, -3);
    assert.match(sentence.mediumPrompt, /^\S+(?: \S+){1,2}\.{3}$/);
    assert.ok(sentence.primaryAnswer.startsWith(`${opening} `));
    for (const answer of [sentence.primaryAnswer, ...sentence.acceptedAnswers]) {
      if (!answer.startsWith(`${opening} `)) continue;
      app.entry().typed = answer.slice(opening.length + 1);
      assert.equal(app.currentUserAnswer(), answer);
      assert.ok(app.valid(app.currentUserAnswer(), sentence), answer);
    }
  }
});

test("Set 18 rejects errors in auxiliaries, word order, tense, conditionals, phrasal verbs and meaning", () => {
  for (const [id, original, incorrect] of [
    [1, "where you left", "where did you leave"],
    [4, "did it take", "it take"],
    [7, "wants me to submit", "wants to me submit"],
    [9, "has been delayed", "will delay"],
    [10, "live up to", "live down to"],
    [15, "went", "go"],
    [17, "Had I known", "If I would have known"],
    [18, "two dogs", "two cats"],
    [20, "not counting", "including"]
  ]) {
    const sentence = set.sentences[id - 1];
    const answer = sentence.primaryAnswer.replace(original, incorrect);
    assert.equal(app.valid(answer, sentence, "Hard"), false, answer);
  }
});

test("Set 18 paraphrases retain key details and grammatical constraints", () => {
  for (const [id, answer, phrase, error] of [
    [1, "Can you recall where you left the car keys?", "where you left", "where did you leave"],
    [5, "She said it as a joke, but it landed badly and nobody knew where to look.", "badly", "well"],
    [7, "My boss wants me to submit the report by the end of the day, which is impossible.", "by", "after"],
    [9, "I just found out my flight is two hours late.", "late", "early"],
    [9, "I've just found out my flight is running two hours late.", "late", "early"],
    [12, "Have you bought all your presents yet, or are you waiting until the last minute?", "bought", "buy"],
    [16, "Without a strainer, you'll have to drain the pasta using the pot lid. Be careful not to burn yourself.", "not to", "to"],
    [17, "I would've paid full price from the start if I'd known how exhausting haggling would be.", "if I'd known", "if I would've known"],
    [17, "I would have paid full price from the start if I had known how exhausting haggling was.", "had known", "would have known"],
    [20, "Excluding superhero movies, what's the best movie you've seen this year?", "Excluding", "Including"],
    [20, "Superhero movies aside, what's the best movie you've seen this year?", "aside", "included"],
    [22, "We're already going stir-crazy after three straight days of rain.", "days", "weeks"]
  ]) {
    const sentence = set.sentences[id - 1];
    assert.ok(app.valid(answer, sentence, "Hard"), answer);
    assert.equal(app.valid(answer.replace(phrase, error), sentence, "Hard"), false);
  }
});
