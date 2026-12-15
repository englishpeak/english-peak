// Server-only content. Each answer key belongs to this sentence. Comparison
// examples and other uses in the notes never expand the set of valid answers.

/**
 * Keep the exact wording on every button and in the completed sentence in sync.
 * @param {import('../../verbpatterns/session.js').VerbEntry['forms']} forms
 * @param {import('../../verbpatterns/session.js').Pattern[]} validPatterns
 */
function choices(forms, validPatterns) {
  const answers = Object.fromEntries(validPatterns.map(pattern => [pattern, forms[pattern]]));
  return { complement: forms.base, forms, answers };
}

// A = single pattern, B = similar meanings, C = meaning changes, D = context-dependent.
/** @type {import('../../verbpatterns/session.js').VerbEntry[]} */
export const VERB_PATTERNS = [
  // A1
  {
    id: "like", verb: "like", level: "A1", category: "B",
    template: "I like ________ in the morning.",
    ...choices({ base: "swim", infinitive: "to swim", gerund: "swimming" }, ["gerund", "infinitive"]),
    note: "You can use either form after like. “Swimming” focuses on the activity you enjoy. “To swim” can emphasise your morning routine.",
  },
  {
    id: "love", verb: "love", level: "A1", category: "B",
    template: "She loves ________ Italian food.",
    ...choices({ base: "cook", infinitive: "to cook", gerund: "cooking" }, ["gerund", "infinitive"]),
    note: "Love takes either form here. “Cooking” highlights the pleasure of the activity. “To cook” can also describe something she regularly chooses to do.",
  },
  {
    id: "hate", verb: "hate", level: "A1", category: "B",
    template: "He hates ________ early.",
    ...choices({ base: "wake up", infinitive: "to wake up", gerund: "waking up" }, ["gerund", "infinitive"]),
    note: "Both forms work after hate. “Waking up” focuses on the unpleasant experience. “To wake up” can also refer to something he dislikes doing on particular occasions.",
  },
  {
    id: "want", verb: "want", level: "A1", category: "A",
    template: "I want ________ a new language.",
    ...choices({ base: "learn", infinitive: "to learn", gerund: "learning" }, ["infinitive"]),
    note: "Use want + to-infinitive to say what you would like to do. Here, “to learn” tells us what you want.",
  },
  {
    id: "need", verb: "need", level: "A1", category: "D",
    template: "We need ________ some groceries.",
    ...choices({ base: "buy", infinitive: "to buy", gerund: "buying" }, ["infinitive"]),
    note: "Use need + to-infinitive when the subject needs to do something. Here, we are the people who need to buy the groceries.",
    context: "Need + -ing can have a passive meaning. “The car needs washing” means someone needs to wash it. That reading does not fit this sentence.",
  },
  {
    id: "would-like", verb: "would like", level: "A1", category: "A",
    template: "I would like ________ a cup of tea.",
    ...choices({ base: "have", infinitive: "to have", gerund: "having" }, ["infinitive"]),
    note: "Use would like + to-infinitive for a polite request or wish. “I would like to have” is a polite way to say what you want.",
  },
  {
    id: "can", verb: "can", level: "A1", category: "A",
    template: "My sister can ________ the piano.",
    ...choices({ base: "play", infinitive: "to play", gerund: "playing" }, ["base"]),
    note: "Can is a modal verb. For an ability, put the base form directly after can, without “to”.",
  },
  {
    id: "must", verb: "must", level: "A1", category: "A",
    template: "You must ________ your passport.",
    ...choices({ base: "bring", infinitive: "to bring", gerund: "bringing" }, ["base"]),
    note: "Must is a modal verb. Use the base form without “to” to say what someone is required to do.",
  },
  {
    id: "start", verb: "start", level: "A1", category: "B",
    template: "It started ________ around midnight.",
    ...choices({ base: "rain", infinitive: "to rain", gerund: "raining" }, ["gerund", "infinitive"]),
    note: "Start can take the -ing form or the to-infinitive. Both tell us when the rain began and mean much the same thing here.",
  },
  {
    id: "help", verb: "help", level: "A1", category: "B",
    template: "Could you help me ________ these boxes?",
    ...choices({ base: "carry", infinitive: "to carry", gerund: "carrying" }, ["base", "infinitive"]),
    note: "After help, you can use the base form or the to-infinitive. Both work with an object such as “me”. You can also say “Could you help carry these boxes?”",
  },
  {
    id: "learn", verb: "learn", level: "A1", category: "A",
    template: "My daughter is learning ________ a bicycle.",
    ...choices({ base: "ride", infinitive: "to ride", gerund: "riding" }, ["infinitive"]),
    note: "Use learn + to-infinitive for a new skill. “Is learning” describes her progress and “to ride” names the skill.",
  },
  {
    id: "hope", verb: "hope", level: "A1", category: "A",
    template: "I hope ________ you again soon.",
    ...choices({ base: "see", infinitive: "to see", gerund: "seeing" }, ["infinitive"]),
    note: "Use hope + to-infinitive when the speaker hopes to do something. Here, the speaker hopes to see the other person again.",
  },
  {
    id: "enjoy", verb: "enjoy", level: "A1", category: "A",
    template: "They enjoy ________ together.",
    ...choices({ base: "travel", infinitive: "to travel", gerund: "travelling" }, ["gerund"]),
    note: "When a verb follows enjoy directly, use the -ing form. The base form and the to-infinitive do not fit here.",
  },
  {
    id: "prefer", verb: "prefer", level: "A1", category: "B",
    template: "I prefer ________ at home.",
    ...choices({ base: "eat", infinitive: "to eat", gerund: "eating" }, ["gerund", "infinitive"]),
    note: "Prefer accepts both forms. “Eating” focuses on the activity you like better. “To eat” can highlight a habit or a choice in a particular situation.",
  },
  {
    id: "begin", verb: "begin", level: "A1", category: "B",
    template: "The baby began ________ suddenly.",
    ...choices({ base: "cry", infinitive: "to cry", gerund: "crying" }, ["gerund", "infinitive"]),
    note: "Begin can take either the -ing form or the to-infinitive. Both describe the moment the baby started crying.",
  },

  // A2
  {
    id: "continue", verb: "continue", level: "A2", category: "B",
    template: "She continued ________ even after all that happened.",
    ...choices({ base: "work", infinitive: "to work", gerund: "working" }, ["gerund", "infinitive"]),
    note: "Continue takes the -ing form or the to-infinitive with very little change in meaning. Both sentences say that she kept working.",
  },
  {
    id: "finish", verb: "finish", level: "A2", category: "A",
    template: "Have you finished ________ your room?",
    ...choices({ base: "clean", infinitive: "to clean", gerund: "cleaning" }, ["gerund"]),
    note: "Use finish + -ing to name the activity you complete. In this question, “finished” follows “have” and “cleaning” follows “finished”.",
  },
  {
    id: "decide", verb: "decide", level: "A2", category: "A",
    template: "They decided ________ abroad.",
    ...choices({ base: "move", infinitive: "to move", gerund: "moving" }, ["infinitive"]),
    note: "Use decide + to-infinitive for the action you choose to take. Here, they chose to move abroad.",
  },
  {
    id: "plan", verb: "plan", level: "A2", category: "A",
    template: "We're planning ________ Italy next summer.",
    ...choices({ base: "visit", infinitive: "to visit", gerund: "visiting" }, ["infinitive"]),
    note: "Use plan + to-infinitive to say what you intend to do. The pattern stays the same in the continuous form, “we’re planning to visit”.",
  },
  {
    id: "promise", verb: "promise", level: "A2", category: "A",
    template: "He promised ________ me later.",
    ...choices({ base: "call", infinitive: "to call", gerund: "calling" }, ["infinitive"]),
    note: "Use promise + to-infinitive when you give your word that you will do something. He is the person who will make the call.",
  },
  {
    id: "would-rather", verb: "would rather", level: "A2", category: "D",
    template: "I'd rather ________ at home tonight.",
    ...choices({ base: "stay", infinitive: "to stay", gerund: "staying" }, ["base"]),
    note: "Use would rather + base form when the same person has the preference and performs the action. “I’d” means “I would” here.",
  },
  {
    id: "should", verb: "should", level: "A2", category: "A",
    template: "You should ________ more water.",
    ...choices({ base: "drink", infinitive: "to drink", gerund: "drinking" }, ["base"]),
    note: "Should is a modal verb. Use the base form without “to” after should to give advice.",
  },
  {
    id: "may", verb: "may", level: "A2", category: "A",
    template: "We may ________ a little late.",
    ...choices({ base: "arrive", infinitive: "to arrive", gerund: "arriving" }, ["base"]),
    note: "May is a modal verb. Use may + base form, without “to”, to describe a possibility.",
  },
  {
    id: "agree", verb: "agree", level: "A2", category: "A",
    template: "She agreed ________ us at the restaurant.",
    ...choices({ base: "meet", infinitive: "to meet", gerund: "meeting" }, ["infinitive"]),
    note: "Use agree + to-infinitive when someone accepts a proposal to do something. She has agreed to meet us.",
  },
  {
    id: "forget", verb: "forget", level: "A2", category: "C",
    template: "Don't forget ________ your umbrella tomorrow.",
    ...choices({ base: "bring", infinitive: "to bring", gerund: "bringing" }, ["infinitive"]),
    note: "The word “tomorrow” tells us the action is still in the future. Use the to-infinitive to remind someone to do it.",
    comparison: [
      { pattern: "Forget + to-infinitive", meaning: "Fail to remember to do something.", example: "I forgot to call her." },
      { pattern: "Forget + -ing", meaning: "Lose the memory of a past experience or action.", example: "I'll never forget meeting her." },
    ],
  },
  {
    id: "remember", verb: "remember", level: "A2", category: "C",
    template: "I remembered ________ the front door.",
    ...choices({ base: "lock", infinitive: "to lock", gerund: "locking" }, ["gerund", "infinitive"]),
    note: "Both forms fit. With “locking”, I recalled the action later. With “to lock”, I remembered what I needed to do and did it.",
    comparison: [
      { pattern: "Remember + to-infinitive", meaning: "Remember a task in time to carry it out.", example: "I remembered to lock the door." },
      { pattern: "Remember + -ing", meaning: "Recall an action that has already happened.", example: "I remember locking the door." },
    ],
  },
  {
    id: "stop", verb: "stop", level: "A2", category: "C",
    template: "During the journey, we stopped ________ for a few minutes.",
    ...choices({ base: "talk", infinitive: "to talk", gerund: "talking" }, ["gerund", "infinitive"]),
    note: "Both readings are possible. We either fell silent for a few minutes or paused our journey so we could talk.",
    comparison: [
      { pattern: "Stop + -ing", meaning: "Discontinue an activity.", example: "He stopped smoking." },
      { pattern: "Stop + to-infinitive", meaning: "Interrupt one activity in order to do something else.", example: "He stopped to smoke." },
    ],
  },
  {
    id: "try", verb: "try", level: "A2", category: "C",
    template: "If the door won't open, try ________ it again.",
    ...choices({ base: "push", infinitive: "to push", gerund: "pushing" }, ["gerund", "infinitive"]),
    note: "Both forms fit. “Pushing” suggests a possible solution. “To push” focuses on the effort it takes.",
    comparison: [
      { pattern: "Try + -ing", meaning: "Experiment with a possible solution.", example: "Try restarting the computer. It might solve the problem." },
      { pattern: "Try + to-infinitive", meaning: "Make an effort to do something.", example: "I tried to restart the computer, but I couldn't." },
    ],
  },
  {
    id: "avoid", verb: "avoid", level: "A2", category: "A",
    template: "He avoids ________ during rush hour.",
    ...choices({ base: "drive", infinitive: "to drive", gerund: "driving" }, ["gerund"]),
    note: "Use avoid + -ing for an activity you deliberately stay away from. Here, it is driving at a particular time.",
  },
  {
    id: "let", verb: "let", level: "A2", category: "D",
    template: "My parents let me ________ my own decisions.",
    ...choices({ base: "make", infinitive: "to make", gerund: "making" }, ["base"]),
    note: "Use let + object + base form to give permission. “Me” is the object and “make” is the action. Compare “She let me borrow her car.”",
  },

  // B1
  {
    id: "suggest", verb: "suggest", level: "B1", category: "A",
    template: "She suggested ________ a different approach.",
    ...choices({ base: "try", infinitive: "to try", gerund: "trying" }, ["gerund"]),
    note: "Use suggest + -ing to propose an action, as in “She suggested leaving early.” You can also use a that-clause, as in “She suggested that we leave early.” A to-infinitive cannot follow suggest directly here.",
  },
  {
    id: "mind", verb: "mind", level: "B1", category: "A",
    template: "Would you mind ________ the window?",
    ...choices({ base: "close", infinitive: "to close", gerund: "closing" }, ["gerund"]),
    note: "Use mind + -ing to ask whether something would bother someone. “Would you mind closing …?” is a polite request.",
  },
  {
    id: "consider", verb: "consider", level: "B1", category: "A",
    template: "We're considering ________ to a smaller apartment.",
    ...choices({ base: "move", infinitive: "to move", gerund: "moving" }, ["gerund"]),
    note: "Use consider + -ing to talk about a possible action you are thinking about. Here, moving is still an option.",
  },
  {
    id: "imagine", verb: "imagine", level: "B1", category: "A",
    template: "Can you imagine ________ without the internet?",
    ...choices({ base: "live", infinitive: "to live", gerund: "living" }, ["gerund"]),
    note: "Use imagine + -ing to picture yourself doing or experiencing something. Use the base form “imagine” after “can”, then “living” after “imagine”.",
  },
  {
    id: "keep", verb: "keep", level: "B1", category: "A",
    template: "He kept ________ the same mistake.",
    ...choices({ base: "make", infinitive: "to make", gerund: "making" }, ["gerund"]),
    note: "Keep + -ing describes an action that continues or happens repeatedly. Here, he made the mistake more than once.",
  },
  {
    id: "practice", verb: "practice", level: "B1", category: "A",
    template: "You should practice ________ English every day.",
    ...choices({ base: "speak", infinitive: "to speak", gerund: "speaking" }, ["gerund"]),
    note: "Use practice + -ing for a skill you repeat to improve. The verb is spelled “practice” in American English and “practise” in British English.",
  },
  {
    id: "miss", verb: "miss", level: "B1", category: "A",
    template: "I miss ________ time with my old friends.",
    ...choices({ base: "spend", infinitive: "to spend", gerund: "spending" }, ["gerund"]),
    note: "Use miss + -ing to name an activity you feel sad about no longer doing.",
  },
  {
    id: "offer", verb: "offer", level: "B1", category: "A",
    template: "She offered ________ me to the airport.",
    ...choices({ base: "drive", infinitive: "to drive", gerund: "driving" }, ["infinitive"]),
    note: "Use offer + to-infinitive when you volunteer to do something for someone. She volunteered to do the driving.",
  },
  {
    id: "refuse", verb: "refuse", level: "B1", category: "A",
    template: "He refused ________ responsibility.",
    ...choices({ base: "accept", infinitive: "to accept", gerund: "accepting" }, ["infinitive"]),
    note: "Use refuse + to-infinitive to say which action someone is unwilling to take.",
  },
  {
    id: "manage", verb: "manage", level: "B1", category: "A",
    template: "We managed ________ the problem ourselves.",
    ...choices({ base: "solve", infinitive: "to solve", gerund: "solving" }, ["infinitive"]),
    note: "Manage + to-infinitive means you succeeded in doing something, often despite some difficulty.",
  },
  {
    id: "expect", verb: "expect", level: "B1", category: "A",
    template: "I expect ________ from them tomorrow.",
    ...choices({ base: "hear", infinitive: "to hear", gerund: "hearing" }, ["infinitive"]),
    note: "Use expect + to-infinitive when the subject expects to do or experience something. “Hear from” means to receive a message or call.",
  },
  {
    id: "make", verb: "make", level: "B1", category: "D",
    template: "The film made me ________.",
    ...choices({ base: "cry", infinitive: "to cry", gerund: "crying" }, ["base"]),
    note: "In the active voice, use make + object + base form. “They made him apologise.” The object “him” is the person who apologised.",
    context: "In the passive voice, use the to-infinitive. “He was made to apologise.”",
  },
  {
    id: "have", verb: "have", level: "B1", category: "D",
    template: "The coach had us ________ laps for twenty minutes.",
    ...choices({ base: "run", infinitive: "to run", gerund: "running" }, ["base", "gerund"]),
    note: "Both forms work with the object “us”. “Run” presents the laps as an assigned task. “Running” emphasises the activity continuing for twenty minutes.",
    context: "Have to + base form expresses obligation. “We have to run” means that running is required.",
    comparison: [
      { pattern: "Have + object + base form", meaning: "Arrange for or instruct someone to perform an action.", example: "The coach had us run laps." },
      { pattern: "Have + object + -ing", meaning: "Cause or keep someone doing something over a period of time.", example: "The coach had us running laps." },
    ],
  },
  {
    id: "regret", verb: "regret", level: "B1", category: "C",
    template: "I regret ________ you that the event has been cancelled.",
    ...choices({ base: "tell", infinitive: "to tell", gerund: "telling" }, ["gerund", "infinitive"]),
    note: "The choice depends on when the news is shared. “Telling” looks back at an earlier conversation. “To tell” introduces the news now.",
    comparison: [
      { pattern: "Regret + -ing", meaning: "Feel sorry about a previous action.", example: "I regret telling him the truth." },
      { pattern: "Regret + to-infinitive", meaning: "Formally express regret about news you are about to give.", example: "We regret to inform you that your application was unsuccessful." },
    ],
  },
  {
    id: "mean", verb: "mean", level: "B1", category: "C",
    template: "Accepting this job means ________ abroad.",
    ...choices({ base: "live", infinitive: "to live", gerund: "living" }, ["gerund"]),
    note: "Living abroad is a consequence of taking the job. The sentence describes what the job involves. Only the -ing form fits here.",
    comparison: [
      { pattern: "Mean + -ing", meaning: "Involve or entail something.", example: "Moving abroad means leaving everything behind." },
      { pattern: "Mean + to-infinitive", meaning: "Intend to do something.", example: "I meant to call you yesterday." },
    ],
  },

  // B2
  {
    id: "risk", verb: "risk", level: "B2", category: "A",
    template: "You risk ________ everything you've worked for.",
    ...choices({ base: "lose", infinitive: "to lose", gerund: "losing" }, ["gerund"]),
    definition: "To expose yourself or something valuable to possible harm or loss.",
    note: "Use risk + -ing to describe a possible unwanted outcome of an action. Here, the thing that might happen is losing everything.",
  },
  {
    id: "deny", verb: "deny", level: "B2", category: "A",
    template: "The employee denied ________ the documents.",
    ...choices({ base: "take", infinitive: "to take", gerund: "taking" }, ["gerund"]),
    definition: "To say that something is untrue.",
    note: "Use deny + -ing to reject a claim about what you did. The employee says they did not take the documents.",
  },
  {
    id: "admit", verb: "admit", level: "B2", category: "A",
    template: "She admitted ________ a serious mistake.",
    ...choices({ base: "make", infinitive: "to make", gerund: "making" }, ["gerund"]),
    definition: "To acknowledge that something is true, often reluctantly.",
    note: "Admit can take the -ing form directly. You can also say “admitted to making” with the preposition “to” followed by the -ing form.",
  },
  {
    id: "afford", verb: "afford", level: "B2", category: "A",
    template: "We can't afford ________ another employee.",
    ...choices({ base: "hire", infinitive: "to hire", gerund: "hiring" }, ["infinitive"]),
    definition: "To have enough money or time for something.",
    note: "Use afford + to-infinitive to talk about whether you have the resources to do something. “Can’t” takes the base form “afford”.",
  },
  {
    id: "go-on", verb: "go on", level: "B2", category: "C",
    template: "After the interruption, she went on ________ about her research.",
    ...choices({ base: "talk", infinitive: "to talk", gerund: "talking" }, ["gerund", "infinitive"]),
    definition: "To continue or move to the next activity.",
    note: "The interruption leaves two possibilities. She resumed talking about her research, or she moved on to her research as the next topic.",
    comparison: [
      { pattern: "Go on + -ing", meaning: "Continue the same activity.", example: "Despite the interruption, he went on talking." },
      { pattern: "Go on + to-infinitive", meaning: "Proceed to a different or subsequent activity.", example: "After discussing the results, he went on to explain their implications." },
    ],
  },

  // C1
  {
    id: "resent", verb: "resent", level: "C1", category: "A",
    template: "She resented ________ as though she were inexperienced.",
    ...choices({ base: "be treated", infinitive: "to be treated", gerund: "being treated" }, ["gerund"]),
    definition: "To feel angry or hurt about something you consider unfair.",
    note: "When an action follows resent directly, use the -ing form. Here, “being treated” is passive because she receives the treatment.",
  },
  {
    id: "contemplate", verb: "contemplate", level: "C1", category: "A",
    template: "The government is contemplating ________ the existing regulations.",
    ...choices({ base: "revise", infinitive: "to revise", gerund: "revising" }, ["gerund"]),
    definition: "To consider a possibility carefully.",
    note: "Use contemplate + -ing for an action under serious consideration. The government has yet to decide whether to revise the regulations.",
  },
  {
    id: "cease", verb: "cease", level: "C1", category: "B",
    template: "The organisation ceased ________ independently.",
    ...choices({ base: "operate", infinitive: "to operate", gerund: "operating" }, ["gerund", "infinitive"]),
    definition: "To stop doing something or come to an end.",
    note: "Cease is more formal than stop. Both forms here mean that independent operation ended. With cease, the to-infinitive does not normally introduce the purpose of a pause as it can with stop.",
  },
  {
    id: "undertake", verb: "undertake", level: "C1", category: "A",
    template: "The company undertook ________ the affected customers.",
    ...choices({ base: "compensate", infinitive: "to compensate", gerund: "compensating" }, ["infinitive"]),
    definition: "To accept responsibility for doing something.",
    note: "Use undertake + to-infinitive to express a formal commitment. The company has committed itself to compensating the customers.",
  },
  {
    id: "recall", verb: "recall", level: "C1", category: "A",
    template: "I don't recall ________ such an agreement.",
    ...choices({ base: "sign", infinitive: "to sign", gerund: "signing" }, ["gerund"]),
    definition: "To bring a past event back to mind.",
    note: "Use recall + -ing for a previous experience or action. The speaker has no memory of signing the agreement.",
  },

  // C2
  {
    id: "deign", verb: "deign", level: "C2", category: "A",
    template: "He didn't even deign ________ to their allegations.",
    ...choices({ base: "respond", infinitive: "to respond", gerund: "responding" }, ["infinitive"]),
    definition: "To agree, often reluctantly, to do something you consider beneath you.",
    note: "Use deign + to-infinitive to name the action someone considers beneath them. The negative “didn’t even deign” conveys disapproval of his attitude.",
  },
  {
    id: "begrudge", verb: "begrudge", level: "C2", category: "A",
    template: "She begrudged ________ so much for such mediocre service.",
    ...choices({ base: "pay", infinitive: "to pay", gerund: "paying" }, ["gerund"]),
    definition: "To resent having to give or spend something.",
    note: "Use begrudge + -ing for an action or sacrifice someone resents. Here, she felt the service was too poor to justify the cost.",
  },
  {
    id: "eschew", verb: "eschew", level: "C2", category: "A",
    template: "The organisation eschews ________ sensationalist language.",
    ...choices({ base: "use", infinitive: "to use", gerund: "using" }, ["gerund"]),
    definition: "To deliberately avoid or abstain from something.",
    note: "Use eschew + -ing to identify an activity deliberately avoided. This formal verb often describes a matter of policy or principle.",
  },
  {
    id: "relish", verb: "relish", level: "C2", category: "A",
    template: "He relished ________ the conventional wisdom.",
    ...choices({ base: "challenge", infinitive: "to challenge", gerund: "challenging" }, ["gerund"]),
    definition: "To take considerable pleasure in something.",
    note: "Use relish + -ing for an activity someone particularly enjoys. Here, he enjoyed questioning widely accepted ideas.",
  },
  {
    id: "abhor", verb: "abhor", level: "C2", category: "A",
    template: "She abhors ________ dishonestly in professional settings.",
    ...choices({ base: "behave", infinitive: "to behave", gerund: "behaving" }, ["gerund"]),
    definition: "To dislike something very strongly, often on moral grounds.",
    note: "Use abhor + -ing to name an activity someone detests. Abhor is a formal, emphatic way of expressing intense dislike.",
  },
];
