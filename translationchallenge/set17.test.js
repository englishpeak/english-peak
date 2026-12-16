import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
const originalSet = vm.runInNewContext(`${script.slice(
  script.indexOf("const sets="), script.indexOf("// Build out common, fully equivalent forms")
)}\nsets.find(({ id }) => id === 17)`);
const app = vm.runInNewContext(`${script.slice(0, script.lastIndexOf("render();"))}
  ({ sets, state, entry, currentUserAnswer, normalizeAnswer, stripPunctuationWords, valid })
`, {
  document: { getElementById: () => ({ addEventListener() {} }), addEventListener() {} }
});
const set = app.sets.find(({ id }) => id === 17);
const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");

test("Set 17 preserves the reviewed content and the original 16 sets", () => {
  assert.equal(set.title, "Set 17");
  assert.deepEqual(Array.from(app.sets.slice(0, 17), ({ id, sentences }) => [id, sentences.length]),
    Array.from({ length: 17 }, (_, index) => [index + 1, index < 9 ? 30 : 24]));
  assert.deepEqual(Array.from(set.sentences, ({ id }) => id), Array.from({ length: 24 }, (_, index) => index + 1));
  const counts = Object.fromEntries(["A1", "A2", "B1", "B2", "C1", "C2"].map(level =>
    [level, set.sentences.filter(sentence => sentence.level === level).length]));
  assert.deepEqual(counts, { A1: 4, A2: 4, B1: 6, B2: 6, C1: 4, C2: 0 });
  assert.equal(digest(app.sets.slice(0, 16)), "7b46103dd80c736235f093340e5f331cbee9ab48cc33aa2da7b6c5183ab96207");
  assert.equal(digest(originalSet.sentences), "205daa103f890f741b6d5978396bd980fcdcbeff74d40e1244f2c97e516b1c19");
  for (const [index, sentence] of set.sentences.entries()) {
    const original = originalSet.sentences[index];
    const originalContent = {
      ...sentence,
      acceptedAnswers: sentence.acceptedAnswers.slice(0, original.acceptedAnswers.length)
    };
    assert.equal(JSON.stringify(originalContent), JSON.stringify(original), `Original content for item ${sentence.id}`);
  }

  for (const [id, spanish, english] of [
    [2, "abrelatas", "can opener"], [3, "paraguas", "umbrella"], [9, "cosquillas", "tickle"],
    [10, "rechina", "creak"], [11, "jalar la cadena", "flush the toilet"]
  ]) {
    const sentence = set.sentences[id - 1];
    assert.ok(sentence.spanish.includes(spanish));
    assert.ok(sentence.primaryAnswer.toLowerCase().includes(english));
    assert.ok(sentence.note.toLowerCase().includes(english));
  }
});

test("Every Set 17 prompt gains alternatives, with more coverage for longer prompts", () => {
  for (const [index, sentence] of set.sentences.entries()) {
    const additions = sentence.acceptedAnswers.slice(originalSet.sentences[index].acceptedAnswers.length);
    const isLongerPrompt = sentence.spanish.split(/\s+/).length >= 10;
    assert.ok(additions.length >= (isLongerPrompt ? 24 : 12), `Hard alternatives for item ${sentence.id}`);

    const opening = sentence.mediumPrompt.slice(0, -3);
    const mediumAdditions = additions.filter(answer => answer.startsWith(`${opening} `));
    assert.ok(mediumAdditions.length >= 5, `Medium alternatives for item ${sentence.id}`);
  }
});

test("Hard accepts every reviewed Set 17 answer with existing normalization", () => {
  for (const sentence of set.sentences) {
    const answers = [sentence.primaryAnswer, ...sentence.acceptedAnswers];
    assert.equal(new Set(answers.map(app.normalizeAnswer)).size, answers.length, `Item ${sentence.id}`);
    for (const answer of answers) {
      assert.ok(app.valid(answer, sentence, "Hard"), answer);
      const variant = `  ${answer.toUpperCase().replaceAll("'", "’").replaceAll(" ", "  ")}!!  `;
      assert.ok(app.valid(variant, sentence, "Hard"), variant);
    }
  }
  assert.ok(app.valid("Someone forgot to flush the toilet, again.", set.sentences[10], "Hard"));
});

test("Set 17 primary translations work with Easy tiles and the supplied Medium openings", () => {
  app.state.setId = set.id;
  for (const [index, sentence] of set.sentences.entries()) {
    app.state.index = index;
    app.state.difficulty = "Easy";
    app.entry().chosen = app.stripPunctuationWords(sentence.primaryAnswer).map(word => ({ word }));
    assert.ok(app.valid(app.currentUserAnswer(), sentence), `Easy item ${sentence.id}`);

    app.state.difficulty = "Medium";
    const opening = sentence.mediumPrompt.slice(0, -3);
    assert.match(sentence.mediumPrompt, /^\S+(?: \S+){1,2}\.{3}$/);
    assert.ok(sentence.primaryAnswer.startsWith(`${opening} `), `Medium opening for item ${sentence.id}`);
    for (const answer of [sentence.primaryAnswer, ...sentence.acceptedAnswers]) {
      if (answer.startsWith(`${opening} `)) {
        app.entry().typed = answer.slice(opening.length + 1);
        assert.equal(app.currentUserAnswer(), answer);
        assert.ok(app.valid(app.currentUserAnswer(), sentence), `Medium item ${sentence.id}: ${answer}`);
      }
    }
  }
});

test("Set 17 rejects incorrect grammar, changes in meaning, and flagged alternatives", () => {
  for (const [id, answer] of [
    [1, "What you going to do this weekend?"],
    [4, "I'd arranged to meet up with some friends, but our plans got cancel at the last minute."],
    [7, "How long had you been waiting here?"],
    [10, "With that door creaking so loudly, there's no way to sneak without in someone noticing."],
    [10, "With all the noise that door makes, it's impossible to sneak in without anyone noticing."],
    [11, "Someone forgot to flush the sink again."],
    [11, "The toilet wasn't flushed again because someone forgot."],
    [16, "She seemed more disappointed than angry, and that's what hurt me the most."],
    [16, "It wasn't so much anger as disappointment, and that's what hurt me the most."],
    [24, "Do you know how does this app work?"]
  ]) {
    assert.equal(app.valid(answer, set.sentences[id - 1], "Hard"), false, answer);
  }
});
