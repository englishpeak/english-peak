import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
const originalSet = vm.runInNewContext(`${script.slice(
  script.indexOf("const sets="), script.indexOf("// Build out common, fully equivalent forms")
)}\nsets.find(({ id }) => id === 16)`);
const app = vm.runInNewContext(`${script.slice(0, script.lastIndexOf("render();"))}
  ({ sets, state, entry, currentUserAnswer, normalizeAnswer, stripPunctuationWords, valid })
`, {
  document: { getElementById: () => ({ addEventListener() {} }), addEventListener() {} }
});
const set = app.sets.find(({ id }) => id === 16);

test("Set 16 registers the exact reviewed dataset and keeps the existing set lengths", () => {
  assert.equal(set.title, "Set 16");
  assert.deepEqual(Array.from(app.sets.slice(0, 16), ({ id, sentences }) => [id, sentences.length]),
    Array.from({ length: 16 }, (_, index) => [index + 1, index < 9 ? 30 : 24]));
  assert.deepEqual(Array.from(set.sentences, ({ id }) => id), Array.from({ length: 24 }, (_, index) => index + 1));
  const counts = Object.fromEntries(["A1", "A2", "B1", "B2", "C1", "C2"].map(level =>
    [level, set.sentences.filter(sentence => sentence.level === level).length]));
  assert.deepEqual(counts, { A1: 4, A2: 4, B1: 6, B2: 6, C1: 4, C2: 0 });
  const digest = createHash("sha256").update(JSON.stringify(originalSet.sentences)).digest("hex");
  assert.equal(digest, "4d8030b5cc3d93bcaf3a0cebd3c81b1956b8cb8cb1a75138d090c2688a921fb0");
  for (const [index, sentence] of set.sentences.entries()) {
    const original = originalSet.sentences[index];
    const originalContent = {
      ...sentence,
      acceptedAnswers: sentence.acceptedAnswers.slice(0, original.acceptedAnswers.length)
    };
    assert.equal(JSON.stringify(originalContent), JSON.stringify(original), `Original content for item ${sentence.id}`);
  }

  for (const [id, spanish, english] of [
    [1, "control remoto", "remote control"], [3, "rasguño", "scratch"],
    [6, "ampolla", "blister"], [9, "desagüe", "drain"], [10, "cojea", "wobble"]
  ]) {
    const sentence = set.sentences[id - 1];
    assert.ok(sentence.spanish.includes(spanish));
    assert.ok(sentence.note.toLowerCase().includes(english));
  }
});

test("Every Set 16 prompt gains alternatives, with more coverage for complex prompts", () => {
  const minimumByLevel = { A1: 8, A2: 8, B1: 10, B2: 16, C1: 22 };
  for (const [index, sentence] of set.sentences.entries()) {
    const additions = sentence.acceptedAnswers.slice(originalSet.sentences[index].acceptedAnswers.length);
    assert.ok(additions.length >= minimumByLevel[sentence.level], `Hard alternatives for item ${sentence.id}`);

    const opening = sentence.mediumPrompt.slice(0, -3);
    const mediumAdditions = additions.filter(answer => answer.startsWith(`${opening} `));
    assert.ok(mediumAdditions.length >= 4, `Medium alternatives for item ${sentence.id}`);
  }
});

test("Set 16 primary answers work in all three modes and every approved alternative passes Hard", () => {
  app.state.setId = set.id;
  for (const [index, sentence] of set.sentences.entries()) {
    app.state.index = index;
    const answers = [sentence.primaryAnswer, ...sentence.acceptedAnswers];
    assert.equal(new Set(answers.map(app.normalizeAnswer)).size, answers.length, `Item ${sentence.id}`);
    for (const answer of answers) {
      const normalizedVariant = `  ${answer.toUpperCase().replaceAll("'", "’").replaceAll(" ", "  ")}!!  `;
      assert.ok(app.valid(answer, sentence, "Hard"), answer);
      assert.ok(app.valid(normalizedVariant, sentence, "Hard"), normalizedVariant);
    }

    app.state.difficulty = "Easy";
    app.entry().chosen = app.stripPunctuationWords(sentence.primaryAnswer).map(word => ({ word }));
    assert.ok(app.valid(app.currentUserAnswer(), sentence), `Easy item ${sentence.id}`);

    app.state.difficulty = "Medium";
    const opening = sentence.mediumPrompt.slice(0, -3);
    assert.match(sentence.mediumPrompt, /^\S+(?: \S+){1,2}\.{3}$/);
    assert.ok(sentence.primaryAnswer.startsWith(`${opening} `), `Medium opening for item ${sentence.id}`);
    for (const answer of answers.filter(answer => answer.startsWith(`${opening} `))) {
      app.entry().typed = answer.slice(opening.length + 1);
      assert.equal(app.currentUserAnswer(), answer);
      assert.ok(app.valid(app.currentUserAnswer(), sentence), `Medium item ${sentence.id}: ${answer}`);
    }
  }
});

test("Set 16 Hard rejects errors and the five supplied alternatives flagged for meaning", () => {
  for (const [id, answer] of [
    [2, "Would you accepted the job if they'd offered you less money?"],
    [2, "Would you have accepted the job if they would have offered you less money?"],
    [8, "Have you ever try Thai food?"],
    [9, "The drain in the shower is clogged, and now the water isn't draining properly."],
    [10, "The table has been wobbling since we put together it, and even propping it up with cardboard doesn't keep it steady anymore."],
    [15, "Do you remember where did we park the car?"],
    [16, "He was way out of line with that remark, and he didn't even apologize."],
    [16, "She was way out of line with that remark, and she didn't even apologize."],
    [22, "Why don't we try factory resetting the router before calling the technician?"],
    [23, "By the time I arrived at the party, almost everyone had already gone."],
    [23, "By the time I got to the party, nearly everyone had already left."]
  ]) {
    assert.equal(app.valid(answer, set.sentences[id - 1], "Hard"), false, answer);
  }
});
