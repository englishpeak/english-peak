// Server-only content. Each answer key belongs to this sentence. Comparison
// examples and other uses in the notes never expand the set of valid answers.
// A = single pattern, B = similar meanings, C = meaning changes, D = context-dependent.
/** @type {import('../../verbpatterns/session.js').VerbEntry[]} */
export const VERB_PATTERNS = [
  // A1
  {
    id: "like", verb: "like", level: "A1", category: "B",
    template: "I like ________ in the morning.",
    complement: "swim", answers: { gerund: "swimming", infinitive: "to swim" },
    note: "You can use either form after like. “Swimming” focuses on the activity you enjoy. “To swim” can emphasise your morning routine.",
  },
  {
    id: "love", verb: "love", level: "A1", category: "B",
    template: "She loves ________ Italian food.",
    complement: "cook", answers: { gerund: "cooking", infinitive: "to cook" },
    note: "Love takes either form here. “Cooking” highlights the pleasure of the activity. “To cook” can also describe something she regularly chooses to do.",
  },
  {
    id: "hate", verb: "hate", level: "A1", category: "B",
    template: "He hates ________ early.",
    complement: "wake up", answers: { gerund: "waking up", infinitive: "to wake up" },
    note: "Both forms work after hate. “Waking up” focuses on the unpleasant experience. “To wake up” can also refer to something he dislikes doing on particular occasions.",
  },
  {
    id: "want", verb: "want", level: "A1", category: "A",
    template: "I want ________ a new language.",
    complement: "learn", answers: { infinitive: "to learn" },
    note: "Use want + to-infinitive to say what you would like to do. Here, “to learn” tells us what you want.",
  },
  {
    id: "need", verb: "need", level: "A1", category: "D",
    template: "We need ________ some groceries.",
    complement: "buy", answers: { infinitive: "to buy" },
    note: "Use need + to-infinitive when the subject needs to do something. Here, we are the people who need to buy the groceries.",
    context: "Need + -ing can have a passive meaning. “The car needs washing” means someone needs to wash it. That reading does not fit this sentence.",
  },
  {
    id: "would-like", verb: "would like", level: "A1", category: "A",
    template: "I would like ________ a cup of tea.",
    complement: "have", answers: { infinitive: "to have" },
    note: "Use would like + to-infinitive for a polite request or wish. “I would like to have” is a polite way to say what you want.",
  },
  {
    id: "can", verb: "can", level: "A1", category: "A",
    template: "My sister can ________ the piano.",
    complement: "play", answers: { base: "play" },
    note: "Can is a modal verb. For an ability, put the base form directly after can, without “to”.",
  },
  {
    id: "must", verb: "must", level: "A1", category: "A",
    template: "You must ________ your passport.",
    complement: "bring", answers: { base: "bring" },
    note: "Must is a modal verb. Use the base form without “to” to say what someone is required to do.",
  },
  {
    id: "start", verb: "start", level: "A1", category: "B",
    template: "It started ________ around midnight.",
    complement: "rain", answers: { gerund: "raining", infinitive: "to rain" },
    note: "Start can take the -ing form or the to-infinitive. Both tell us when the rain began and mean much the same thing here.",
  },
  {
    id: "help", verb: "help", level: "A1", category: "B",
    template: "Could you help me ________ these boxes?",
    complement: "carry", answers: { base: "carry", infinitive: "to carry" },
    note: "After help, you can use the base form or the to-infinitive. Both work with an object such as “me”. You can also say “Could you help carry these boxes?”",
  },
  {
    id: "learn", verb: "learn", level: "A1", category: "A",
    template: "My daughter is learning ________ a bicycle.",
    complement: "ride", answers: { infinitive: "to ride" },
    note: "Use learn + to-infinitive for a new skill. “Is learning” describes her progress and “to ride” names the skill.",
  },
  {
    id: "hope", verb: "hope", level: "A1", category: "A",
    template: "I hope ________ you again soon.",
    complement: "see", answers: { infinitive: "to see" },
    note: "Use hope + to-infinitive when the speaker hopes to do something. Here, the speaker hopes to see the other person again.",
  },
  {
    id: "enjoy", verb: "enjoy", level: "A1", category: "A",
    template: "They enjoy ________ together.",
    complement: "travel", answers: { gerund: "travelling" },
    note: "When a verb follows enjoy directly, use the -ing form. The base form and the to-infinitive do not fit here.",
  },
  {
    id: "prefer", verb: "prefer", level: "A1", category: "B",
    template: "I prefer ________ at home.",
    complement: "eat", answers: { gerund: "eating", infinitive: "to eat" },
    note: "Prefer accepts both forms. “Eating” focuses on the activity you like better. “To eat” can highlight a habit or a choice in a particular situation.",
  },
  {
    id: "begin", verb: "begin", level: "A1", category: "B",
    template: "The baby began ________ suddenly.",
    complement: "cry", answers: { gerund: "crying", infinitive: "to cry" },
    note: "Begin can take either the -ing form or the to-infinitive. Both describe the moment the baby started crying.",
  },

  // A2
  {
    id: "continue", verb: "continue", level: "A2", category: "B",
    template: "She continued ________ even after all that happened.",
    complement: "work", answers: { gerund: "working", infinitive: "to work" },
    note: "Continue takes the -ing form or the to-infinitive with very little change in meaning. Both sentences say that she kept working.",
  },
  {
    id: "finish", verb: "finish", level: "A2", category: "A",
    template: "Have you finished ________ your room?",
    complement: "clean", answers: { gerund: "cleaning" },
    note: "Use finish + -ing to name the activity you complete. In this question, “finished” follows “have” and “cleaning” follows “finished”.",
  },
  {
    id: "decide", verb: "decide", level: "A2", category: "A",
    template: "They decided ________ abroad.",
    complement: "move", answers: { infinitive: "to move" },
    note: "Use decide + to-infinitive for the action you choose to take. Here, they chose to move abroad.",
  },
  {
    id: "plan", verb: "plan", level: "A2", category: "A",
    template: "We're planning ________ Italy next summer.",
    complement: "visit", answers: { infinitive: "to visit" },
    note: "Use plan + to-infinitive to say what you intend to do. The pattern stays the same in the continuous form, “we’re planning to visit”.",
  },
  {
    id: "promise", verb: "promise", level: "A2", category: "A",
    template: "He promised ________ me later.",
    complement: "call", answers: { infinitive: "to call" },
    note: "Use promise + to-infinitive when you give your word that you will do something. He is the person who will make the call.",
  },
  {
    id: "would-rather", verb: "would rather", level: "A2", category: "D",
    template: "I'd rather ________ at home tonight.",
    complement: "stay", answers: { base: "stay" },
    note: "Use would rather + base form when the same person has the preference and performs the action. “I’d” means “I would” here.",
  },
  {
    id: "should", verb: "should", level: "A2", category: "A",
    template: "You should ________ more water.",
    complement: "drink", answers: { base: "drink" },
    note: "Should is a modal verb. Use the base form without “to” after should to give advice.",
  },
  {
    id: "may", verb: "may", level: "A2", category: "A",
    template: "We may ________ a little late.",
    complement: "arrive", answers: { base: "arrive" },
    note: "May is a modal verb. Use may + base form, without “to”, to describe a possibility.",
  },
  {
    id: "agree", verb: "agree", level: "A2", category: "A",
    template: "She agreed ________ us at the restaurant.",
    complement: "meet", answers: { infinitive: "to meet" },
    note: "Use agree + to-infinitive when someone accepts a proposal to do something. She has agreed to meet us.",
  },
  {
    id: "forget", verb: "forget", level: "A2", category: "C",
    template: "Don't forget ________ your umbrella tomorrow.",
    complement: "bring", answers: { infinitive: "to bring" },
    note: "The word “tomorrow” tells us the action is still in the future. Use the to-infinitive to remind someone to do it.",
    comparison: [
      { pattern: "Forget + to-infinitive", meaning: "Fail to remember to do something.", example: "I forgot to call her." },
      { pattern: "Forget + -ing", meaning: "Lose the memory of a past experience or action.", example: "I'll never forget meeting her." },
    ],
  },
  {
    id: "remember", verb: "remember", level: "A2", category: "C",
    template: "I remembered ________ the front door.",
    complement: "lock", answers: { gerund: "locking", infinitive: "to lock" },
    note: "Both forms fit. With “locking”, I recalled the action later. With “to lock”, I remembered what I needed to do and did it.",
    comparison: [
      { pattern: "Remember + to-infinitive", meaning: "Remember a task in time to carry it out.", example: "I remembered to lock the door." },
      { pattern: "Remember + -ing", meaning: "Recall an action that has already happened.", example: "I remember locking the door." },
    ],
  },
  {
    id: "stop", verb: "stop", level: "A2", category: "C",
    template: "During the journey, we stopped ________ for a few minutes.",
    complement: "talk", answers: { gerund: "talking", infinitive: "to talk" },
    note: "Both readings are possible. We either fell silent for a few minutes or paused our journey so we could talk.",
    comparison: [
      { pattern: "Stop + -ing", meaning: "Discontinue an activity.", example: "He stopped smoking." },
      { pattern: "Stop + to-infinitive", meaning: "Interrupt one activity in order to do something else.", example: "He stopped to smoke." },
    ],
  },
  {
    id: "try", verb: "try", level: "A2", category: "C",
    template: "If the door won't open, try ________ it again.",
    complement: "push", answers: { gerund: "pushing", infinitive: "to push" },
    note: "Both forms fit. “Pushing” suggests a possible solution. “To push” focuses on the effort it takes.",
    comparison: [
      { pattern: "Try + -ing", meaning: "Experiment with a possible solution.", example: "Try restarting the computer. It might solve the problem." },
      { pattern: "Try + to-infinitive", meaning: "Make an effort to do something.", example: "I tried to restart the computer, but I couldn't." },
    ],
  },
  {
    id: "avoid", verb: "avoid", level: "A2", category: "A",
    template: "He avoids ________ during rush hour.",
    complement: "drive", answers: { gerund: "driving" },
    note: "Use avoid + -ing for an activity you deliberately stay away from. Here, it is driving at a particular time.",
  },
  {
    id: "let", verb: "let", level: "A2", category: "D",
    template: "My parents let me ________ my own decisions.",
    complement: "make", answers: { base: "make" },
    note: "Use let + object + base form to give permission. “Me” is the object and “make” is the action. Compare “She let me borrow her car.”",
  },

  // B1
  {
    id: "suggest", verb: "suggest", level: "B1", category: "A",
    template: "She suggested ________ a different approach.",
    complement: "try", answers: { gerund: "trying" },
    note: "Use suggest + -ing to propose an action, as in “She suggested leaving early.” You can also use a that-clause, as in “She suggested that we leave early.” A to-infinitive cannot follow suggest directly here.",
  },
  {
    id: "mind", verb: "mind", level: "B1", category: "A",
    template: "Would you mind ________ the window?",
    complement: "close", answers: { gerund: "closing" },
    note: "Use mind + -ing to ask whether something would bother someone. “Would you mind closing …?” is a polite request.",
  },
  {
    id: "consider", verb: "consider", level: "B1", category: "A",
    template: "We're considering ________ to a smaller apartment.",
    complement: "move", answers: { gerund: "moving" },
    note: "Use consider + -ing to talk about a possible action you are thinking about. Here, moving is still an option.",
  },
  {
    id: "imagine", verb: "imagine", level: "B1", category: "A",
    template: "Can you imagine ________ without the internet?",
    complement: "live", answers: { gerund: "living" },
    note: "Use imagine + -ing to picture yourself doing or experiencing something. Use the base form “imagine” after “can”, then “living” after “imagine”.",
  },
  {
    id: "keep", verb: "keep", level: "B1", category: "A",
    template: "He kept ________ the same mistake.",
    complement: "make", answers: { gerund: "making" },
    note: "Keep + -ing describes an action that continues or happens repeatedly. Here, he made the mistake more than once.",
  },
  {
    id: "practice", verb: "practice", level: "B1", category: "A",
    template: "You should practice ________ English every day.",
    complement: "speak", answers: { gerund: "speaking" },
    note: "Use practice + -ing for a skill you repeat to improve. The verb is spelled “practice” in American English and “practise” in British English.",
  },
  {
    id: "miss", verb: "miss", level: "B1", category: "A",
    template: "I miss ________ time with my old friends.",
    complement: "spend", answers: { gerund: "spending" },
    note: "Use miss + -ing to name an activity you feel sad about no longer doing.",
  },
  {
    id: "offer", verb: "offer", level: "B1", category: "A",
    template: "She offered ________ me to the airport.",
    complement: "drive", answers: { infinitive: "to drive" },
    note: "Use offer + to-infinitive when you volunteer to do something for someone. She volunteered to do the driving.",
  },
  {
    id: "refuse", verb: "refuse", level: "B1", category: "A",
    template: "He refused ________ responsibility.",
    complement: "accept", answers: { infinitive: "to accept" },
    note: "Use refuse + to-infinitive to say which action someone is unwilling to take.",
  },
  {
    id: "manage", verb: "manage", level: "B1", category: "A",
    template: "We managed ________ the problem ourselves.",
    complement: "solve", answers: { infinitive: "to solve" },
    note: "Manage + to-infinitive means you succeeded in doing something, often despite some difficulty.",
  },
  {
    id: "expect", verb: "expect", level: "B1", category: "A",
    template: "I expect ________ from them tomorrow.",
    complement: "hear", answers: { infinitive: "to hear" },
    note: "Use expect + to-infinitive when the subject expects to do or experience something. “Hear from” means to receive a message or call.",
  },
  {
    id: "make", verb: "make", level: "B1", category: "D",
    template: "The film made me ________.",
    complement: "cry", answers: { base: "cry" },
    note: "In the active voice, use make + object + base form. “They made him apologise.” The object “him” is the person who apologised.",
    context: "In the passive voice, use the to-infinitive. “He was made to apologise.”",
  },
  {
    id: "have", verb: "have", level: "B1", category: "D",
    template: "The coach had us ________ laps for twenty minutes.",
    complement: "run", answers: { base: "run", gerund: "running" },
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
    complement: "tell", answers: { gerund: "telling", infinitive: "to tell" },
    note: "The choice depends on when the news is shared. “Telling” looks back at an earlier conversation. “To tell” introduces the news now.",
    comparison: [
      { pattern: "Regret + -ing", meaning: "Feel sorry about a previous action.", example: "I regret telling him the truth." },
      { pattern: "Regret + to-infinitive", meaning: "Formally express regret about news you are about to give.", example: "We regret to inform you that your application was unsuccessful." },
    ],
  },
  {
    id: "mean", verb: "mean", level: "B1", category: "C",
    template: "Accepting this job means ________ abroad.",
    complement: "live", answers: { gerund: "living" },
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
    complement: "lose", answers: { gerund: "losing" },
    definition: "To expose yourself or something valuable to possible harm or loss.",
    note: "Use risk + -ing to describe a possible unwanted outcome of an action. Here, the thing that might happen is losing everything.",
  },
  {
    id: "deny", verb: "deny", level: "B2", category: "A",
    template: "The employee denied ________ the documents.",
    complement: "take", answers: { gerund: "taking" },
    definition: "To say that something is untrue.",
    note: "Use deny + -ing to reject a claim about what you did. The employee says they did not take the documents.",
  },
  {
    id: "admit", verb: "admit", level: "B2", category: "A",
    template: "She admitted ________ a serious mistake.",
    complement: "make", answers: { gerund: "making" },
    definition: "To acknowledge that something is true, often reluctantly.",
    note: "Admit can take the -ing form directly. You can also say “admitted to making” with the preposition “to” followed by the -ing form.",
  },
  {
    id: "afford", verb: "afford", level: "B2", category: "A",
    template: "We can't afford ________ another employee.",
    complement: "hire", answers: { infinitive: "to hire" },
    definition: "To have enough money or time for something.",
    note: "Use afford + to-infinitive to talk about whether you have the resources to do something. “Can’t” takes the base form “afford”.",
  },
  {
    id: "go-on", verb: "go on", level: "B2", category: "C",
    template: "After the interruption, she went on ________ about her research.",
    complement: "talk", answers: { gerund: "talking", infinitive: "to talk" },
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
    complement: "be treated", answers: { gerund: "being treated" },
    definition: "To feel angry or hurt about something you consider unfair.",
    note: "When an action follows resent directly, use the -ing form. Here, “being treated” is passive because she receives the treatment.",
  },
  {
    id: "contemplate", verb: "contemplate", level: "C1", category: "A",
    template: "The government is contemplating ________ the existing regulations.",
    complement: "revise", answers: { gerund: "revising" },
    definition: "To consider a possibility carefully.",
    note: "Use contemplate + -ing for an action under serious consideration. The government has yet to decide whether to revise the regulations.",
  },
  {
    id: "cease", verb: "cease", level: "C1", category: "B",
    template: "The organisation ceased ________ independently.",
    complement: "operate", answers: { gerund: "operating", infinitive: "to operate" },
    definition: "To stop doing something or come to an end.",
    note: "Cease is more formal than stop. Both forms here mean that independent operation ended. With cease, the to-infinitive does not normally introduce the purpose of a pause as it can with stop.",
  },
  {
    id: "undertake", verb: "undertake", level: "C1", category: "A",
    template: "The company undertook ________ the affected customers.",
    complement: "compensate", answers: { infinitive: "to compensate" },
    definition: "To accept responsibility for doing something.",
    note: "Use undertake + to-infinitive to express a formal commitment. The company has committed itself to compensating the customers.",
  },
  {
    id: "recall", verb: "recall", level: "C1", category: "A",
    template: "I don't recall ________ such an agreement.",
    complement: "sign", answers: { gerund: "signing" },
    definition: "To bring a past event back to mind.",
    note: "Use recall + -ing for a previous experience or action. The speaker has no memory of signing the agreement.",
  },

  // C2
  {
    id: "deign", verb: "deign", level: "C2", category: "A",
    template: "He didn't even deign ________ to their allegations.",
    complement: "respond", answers: { infinitive: "to respond" },
    definition: "To agree, often reluctantly, to do something you consider beneath you.",
    note: "Use deign + to-infinitive to name the action someone considers beneath them. The negative “didn’t even deign” conveys disapproval of his attitude.",
  },
  {
    id: "begrudge", verb: "begrudge", level: "C2", category: "A",
    template: "She begrudged ________ so much for such mediocre service.",
    complement: "pay", answers: { gerund: "paying" },
    definition: "To resent having to give or spend something.",
    note: "Use begrudge + -ing for an action or sacrifice someone resents. Here, she felt the service was too poor to justify the cost.",
  },
  {
    id: "eschew", verb: "eschew", level: "C2", category: "A",
    template: "The organisation eschews ________ sensationalist language.",
    complement: "use", answers: { gerund: "using" },
    definition: "To deliberately avoid or abstain from something.",
    note: "Use eschew + -ing to identify an activity deliberately avoided. This formal verb often describes a matter of policy or principle.",
  },
  {
    id: "relish", verb: "relish", level: "C2", category: "A",
    template: "He relished ________ the conventional wisdom.",
    complement: "challenge", answers: { gerund: "challenging" },
    definition: "To take considerable pleasure in something.",
    note: "Use relish + -ing for an activity someone particularly enjoys. Here, he enjoyed questioning widely accepted ideas.",
  },
  {
    id: "abhor", verb: "abhor", level: "C2", category: "A",
    template: "She abhors ________ dishonestly in professional settings.",
    complement: "behave", answers: { gerund: "behaving" },
    definition: "To dislike something very strongly, often on moral grounds.",
    note: "Use abhor + -ing to name an activity someone detests. Abhor is a formal, emphatic way of expressing intense dislike.",
  },
];
