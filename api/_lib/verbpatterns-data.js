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

  // Additional practice

  // A1
  {
    id: "will", verb: "will", level: "A1", category: "A",
    template: "I will ________ you after school.",
    ...choices({ base: "call", infinitive: "to call", gerund: "calling" }, ["base"]),
    note: "Use the base form after will. “Will call” tells us what the speaker plans to do later.",
  },
  {
    id: "could", verb: "could", level: "A1", category: "A",
    template: "When I was six, I could ________ a bike.",
    ...choices({ base: "ride", infinitive: "to ride", gerund: "riding" }, ["base"]),
    note: "Could describes an ability in the past here. Follow it with the base form “ride”.",
  },
  {
    id: "would", verb: "would", level: "A1", category: "A",
    template: "Would you ________ the window, please?",
    ...choices({ base: "open", infinitive: "to open", gerund: "opening" }, ["base"]),
    note: "In a polite request with “Would you…?”, use the base form after “you”.",
  },
  {
    id: "ask", verb: "ask", level: "A1", category: "A",
    template: "I asked Ben ________ me a glass of water.",
    ...choices({ base: "bring", infinitive: "to bring", gerund: "bringing" }, ["infinitive"]),
    note: "Use ask + person + to-infinitive for a request. Ben is the person who will bring the water.",
  },
  {
    id: "tell", verb: "tell", level: "A1", category: "A",
    template: "Mum told us ________ our hands before lunch.",
    ...choices({ base: "wash", infinitive: "to wash", gerund: "washing" }, ["infinitive"]),
    note: "Use tell + person + to-infinitive to give an instruction. “Us” tells you who should wash their hands.",
  },
  {
    id: "wait", verb: "wait", level: "A1", category: "A",
    template: "I can’t wait ________ you again!",
    ...choices({ base: "see", infinitive: "to see", gerund: "seeing" }, ["infinitive"]),
    note: "Use can’t wait + to-infinitive to show excitement about a future event. The speaker is very happy about seeing this person again.",
  },
  {
    id: "teach", verb: "teach", level: "A1", category: "A",
    template: "My dad taught me ________ my shoes.",
    ...choices({ base: "tie", infinitive: "to tie", gerund: "tying" }, ["infinitive"]),
    note: "Use teach + person + to-infinitive for a skill. “Me” names the learner and “to tie my shoes” names the skill.",
  },
  {
    id: "spend", verb: "spend", level: "A1", category: "A",
    template: "We spent an hour ________ in the park.",
    ...choices({ base: "play", infinitive: "to play", gerund: "playing" }, ["gerund"]),
    note: "Use spend + time + -ing. “An hour” tells us how long, and “playing” tells us what we did.",
  },
  {
    id: "see", verb: "see", level: "A1", category: "C",
    template: "I saw a cat ________ the road.",
    ...choices({ base: "cross", infinitive: "to cross", gerund: "crossing" }, ["base", "gerund"]),
    note: "Both forms work after “saw a cat”. “Cross” suggests you saw the whole trip across the road. “Crossing” puts the cat in the middle of the action.",
    comparison: [
      { pattern: "See + object + base form", meaning: "Present the event as a whole.", example: "I saw a cat cross the road." },
      { pattern: "See + object + -ing", meaning: "Focus on the action in progress.", example: "I saw a cat crossing the road." },
    ],
  },
  {
    id: "hear", verb: "hear", level: "A1", category: "C",
    template: "We heard Mia ________ a song.",
    ...choices({ base: "sing", infinitive: "to sing", gerund: "singing" }, ["base", "gerund"]),
    note: "After hear + person, “sing” presents the song as a whole. “Singing” means we heard Mia while she was singing.",
    comparison: [
      { pattern: "Hear + object + base form", meaning: "Present the event as a whole.", example: "We heard Mia sing a song." },
      { pattern: "Hear + object + -ing", meaning: "Focus on the action in progress.", example: "We heard Mia singing a song." },
    ],
  },

  // A2
  {
    id: "watch", verb: "watch", level: "A2", category: "C",
    template: "We watched the children ________ a sandcastle.",
    ...choices({ base: "build", infinitive: "to build", gerund: "building" }, ["base", "gerund"]),
    note: "“Build” suggests we watched the whole activity. “Building” focuses on what the children were doing as we watched.",
    comparison: [
      { pattern: "Watch + object + base form", meaning: "Present the event as a whole.", example: "We watched the children build a sandcastle." },
      { pattern: "Watch + object + -ing", meaning: "Focus on the action in progress.", example: "We watched the children building a sandcastle." },
    ],
  },
  {
    id: "might", verb: "might", level: "A2", category: "A",
    template: "It might ________ tonight, so take a coat.",
    ...choices({ base: "snow", infinitive: "to snow", gerund: "snowing" }, ["base"]),
    note: "Might means the speaker thinks snow is possible. Use the base form directly after might.",
  },
  {
    id: "invite", verb: "invite", level: "A2", category: "A",
    template: "Sam invited us ________ at his house for the weekend.",
    ...choices({ base: "stay", infinitive: "to stay", gerund: "staying" }, ["infinitive"]),
    note: "Use invite + person + to-infinitive. Sam made the invitation, and we are the people who might stay.",
  },
  {
    id: "choose", verb: "choose", level: "A2", category: "A",
    template: "We chose ________ home along the river.",
    ...choices({ base: "walk", infinitive: "to walk", gerund: "walking" }, ["infinitive"]),
    note: "Use choose + to-infinitive to say which action you decided on. Here, the group decided to walk.",
  },
  {
    id: "look-forward-to", verb: "look forward to", level: "A2", category: "A",
    template: "I'm looking forward to ________ your family.",
    ...choices({ base: "meet", infinitive: "to meet", gerund: "meeting" }, ["gerund"]),
    note: "The word “to” is a preposition in look forward to. Follow it with a noun or an -ing form, as in “your visit” or “meeting your family”.",
  },
  {
    id: "give-up", verb: "give up", level: "A2", category: "A",
    template: "My brother gave up ________ sugar in his tea.",
    ...choices({ base: "put", infinitive: "to put", gerund: "putting" }, ["gerund"]),
    note: "Use give up + -ing for a habit you stop. He used to put sugar in his tea.",
  },
  {
    id: "seem", verb: "seem", level: "A2", category: "A",
    template: "These shoes seem ________ me well.",
    ...choices({ base: "fit", infinitive: "to fit", gerund: "fitting" }, ["infinitive"]),
    note: "Use seem + to-infinitive to give an impression. “Seem to fit” means the shoes appear to be the right size.",
  },
  {
    id: "send", verb: "send", level: "A2", category: "A",
    template: "Dad sent me ________ some bread from the shop.",
    ...choices({ base: "get", infinitive: "to get", gerund: "getting" }, ["infinitive"]),
    note: "Use send + person + to-infinitive to give someone a task. Dad sent me, and my task was to get bread.",
  },
  {
    id: "pay", verb: "pay", level: "A2", category: "A",
    template: "We paid a neighbour ________ our cat while we were away.",
    ...choices({ base: "feed", infinitive: "to feed", gerund: "feeding" }, ["infinitive"]),
    note: "Use pay + person + to-infinitive to name the job someone does for money. Our neighbour fed the cat.",
  },
  {
    id: "arrange", verb: "arrange", level: "A2", category: "A",
    template: "We arranged ________ outside the cinema at six.",
    ...choices({ base: "meet", infinitive: "to meet", gerund: "meeting" }, ["infinitive"]),
    note: "Use arrange + to-infinitive for a plan you make with someone. Here, you have agreed on a time and place to meet.",
  },

  // B1
  {
    id: "remind", verb: "remind", level: "B1", category: "A",
    template: "Please remind me ________ the library books tomorrow.",
    ...choices({ base: "return", infinitive: "to return", gerund: "returning" }, ["infinitive"]),
    note: "Use remind + person + to-infinitive for a task someone might forget. The books are still due back tomorrow.",
  },
  {
    id: "encourage", verb: "encourage", level: "B1", category: "A",
    template: "Our teacher encouraged us ________ the school choir.",
    ...choices({ base: "join", infinitive: "to join", gerund: "joining" }, ["infinitive"]),
    note: "Use encourage + person + to-infinitive. “Us” names the people the teacher wanted to give confidence to.",
  },
  {
    id: "advise", verb: "advise", level: "B1", category: "D",
    template: "The guide advised us ________ plenty of water.",
    ...choices({ base: "pack", infinitive: "to pack", gerund: "packing" }, ["infinitive"]),
    note: "With the people receiving the advice named, use advise + object + to-infinitive. The guide wants us to pack water.",
    context: "Without a personal object, you can say “The guide advised packing plenty of water”.",
  },
  {
    id: "recommend", verb: "recommend", level: "B1", category: "A",
    template: "The hotel staff recommended ________ the early ferry.",
    ...choices({ base: "take", infinitive: "to take", gerund: "taking" }, ["gerund"]),
    note: "Use recommend + -ing when the suggestion comes straight after the verb. “Taking the early ferry” is the suggested action.",
  },
  {
    id: "allow", verb: "allow", level: "B1", category: "D",
    template: "The museum allows visitors ________ the exhibits.",
    ...choices({ base: "photograph", infinitive: "to photograph", gerund: "photographing" }, ["infinitive"]),
    note: "Use allow + person + to-infinitive when you name the person with permission. Here, the visitors can photograph the exhibits.",
    context: "Without a personal object, use allow + -ing, as in “We allow photography here, but we don’t allow filming”.",
  },
  {
    id: "fail", verb: "fail", level: "B1", category: "A",
    template: "My alarm failed ________ off this morning.",
    ...choices({ base: "go", infinitive: "to go", gerund: "going" }, ["infinitive"]),
    note: "Use fail + to-infinitive when something expected does not happen. The alarm never rang.",
  },
  {
    id: "prepare", verb: "prepare", level: "B1", category: "A",
    template: "The band is preparing ________ its first album.",
    ...choices({ base: "record", infinitive: "to record", gerund: "recording" }, ["infinitive"]),
    note: "Use prepare + to-infinitive when you are getting ready for an action. Recording the album is the next step.",
  },
  {
    id: "pretend", verb: "pretend", level: "B1", category: "A",
    template: "Leo pretended ________ asleep when I came in.",
    ...choices({ base: "be", infinitive: "to be", gerund: "being" }, ["infinitive"]),
    note: "Use pretend + to-infinitive for something someone wants others to believe. Leo was awake but acted as if he was asleep.",
  },
  {
    id: "put-off", verb: "put off", level: "B1", category: "A",
    template: "I kept putting off ________ my bedroom until the weekend.",
    ...choices({ base: "paint", infinitive: "to paint", gerund: "painting" }, ["gerund"]),
    note: "Use put off + -ing for a task you move to a later time. The speaker delayed painting the room.",
  },
  {
    id: "feel-like", verb: "feel like", level: "B1", category: "A",
    template: "Do you feel like ________ out tonight?",
    ...choices({ base: "eat", infinitive: "to eat", gerund: "eating" }, ["gerund"]),
    note: "Use feel like + -ing to ask what someone would enjoy doing now or soon. The speaker is suggesting a meal out.",
  },

  // B2
  {
    id: "notice", verb: "notice", level: "B2", category: "C",
    template: "Did you notice anyone ________ the building during the break?",
    ...choices({ base: "leave", infinitive: "to leave", gerund: "leaving" }, ["base", "gerund"]),
    definition: "To become aware of someone or something.",
    note: "Both forms work after “notice anyone”. “Leave” presents the departure as a complete event. “Leaving” focuses on someone in the process of going out.",
    comparison: [
      { pattern: "Notice + object + base form", meaning: "Present the event as a whole.", example: "Did you notice anyone leave the building during the break?" },
      { pattern: "Notice + object + -ing", meaning: "Focus on the action in progress.", example: "Did you notice anyone leaving the building during the break?" },
    ],
  },
  {
    id: "persuade", verb: "persuade", level: "B2", category: "A",
    template: "I finally persuaded my sister ________ for the scholarship.",
    ...choices({ base: "apply", infinitive: "to apply", gerund: "applying" }, ["infinitive"]),
    definition: "To get someone to agree to do something by giving them reasons.",
    note: "Use persuade + person + to-infinitive. The sister changed her mind and agreed to apply.",
  },
  {
    id: "warn", verb: "warn", level: "B2", category: "A",
    template: "The lifeguard warned us ________ away from the rocks.",
    ...choices({ base: "stay", infinitive: "to stay", gerund: "staying" }, ["infinitive"]),
    definition: "To alert someone to a possible danger or problem.",
    note: "Use warn + person + to-infinitive to give a safety instruction. Here, “stay away” tells us how to avoid the danger.",
  },
  {
    id: "delay", verb: "delay", level: "B2", category: "A",
    template: "The airline delayed ________ passengers until the storm had passed.",
    ...choices({ base: "board", infinitive: "to board", gerund: "boarding" }, ["gerund"]),
    definition: "To make something happen later than planned.",
    note: "Use delay + -ing for the action that starts later than planned. Here, the airline waited until the storm was over to let passengers on board.",
  },
  {
    id: "postpone", verb: "postpone", level: "B2", category: "A",
    template: "We postponed ________ a date until everyone had checked their calendars.",
    ...choices({ base: "set", infinitive: "to set", gerund: "setting" }, ["gerund"]),
    definition: "To arrange for something to happen at a later time.",
    note: "Use postpone + -ing to name the activity you put off. The group delayed the decision about the date.",
  },
  {
    id: "fancy", verb: "fancy", level: "B2", category: "A",
    template: "Do you fancy ________ a game of chess after lunch?",
    ...choices({ base: "play", infinitive: "to play", gerund: "playing" }, ["gerund"]),
    definition: "To feel like doing something.",
    note: "In informal British English, fancy + -ing is a common way to suggest an activity. Here, the speaker is inviting someone to play chess.",
  },
  {
    id: "involve", verb: "involve", level: "B2", category: "A",
    template: "Does the new role involve ________ a team of volunteers?",
    ...choices({ base: "lead", infinitive: "to lead", gerund: "leading" }, ["gerund"]),
    definition: "To include something as a necessary part of an activity.",
    note: "Use involve + -ing to ask whether an activity is part of a job. The speaker wants to know if the role includes team leadership.",
  },
  {
    id: "intend", verb: "intend", level: "B2", category: "B",
    template: "I intend ________ for a refund.",
    ...choices({ base: "ask", infinitive: "to ask", gerund: "asking" }, ["infinitive", "gerund"]),
    definition: "To have a plan or purpose in mind.",
    note: "“Intend to ask” and “intend asking” express the same plan. The to-infinitive is more common, especially in American English.",
  },
  {
    id: "appear", verb: "appear", level: "B2", category: "A",
    template: "The two witnesses appear ________ on the sequence of events.",
    ...choices({ base: "agree", infinitive: "to agree", gerund: "agreeing" }, ["infinitive"]),
    definition: "To seem to be a certain way.",
    note: "Use appear + to-infinitive to report an impression. The accounts sound consistent, but the speaker leaves room for doubt.",
  },
  {
    id: "prevent", verb: "prevent", level: "B2", category: "D",
    template: "A power cut prevented us from ________ the match live.",
    ...choices({ base: "watch", infinitive: "to watch", gerund: "watching" }, ["gerund"]),
    definition: "To make it impossible for someone to do something.",
    note: "Use prevent + person + from + -ing. The power cut made it impossible for us to watch the match as it happened.",
    context: "In British English, you can also leave out “from” and say “prevented us watching the match”.",
  },

  // C1
  {
    id: "dread", verb: "dread", level: "C1", category: "A",
    template: "After a fortnight away, I dreaded ________ my work inbox.",
    ...choices({ base: "open", infinitive: "to open", gerund: "opening" }, ["gerund"]),
    definition: "To feel anxious about something that may happen.",
    note: "Use dread + -ing for a future task that makes you anxious. The speaker was worried about the messages waiting after two weeks away.",
  },
  {
    id: "escape", verb: "escape", level: "C1", category: "A",
    template: "The misprint somehow escaped ________ by three different editors.",
    ...choices({ base: "be noticed", infinitive: "to be noticed", gerund: "being noticed" }, ["gerund"]),
    definition: "To avoid something or pass unnoticed.",
    note: "Use escape + -ing for an outcome that did not happen. The passive form “being noticed” puts the misprint in the subject position while the editors do the noticing.",
  },
  {
    id: "resist", verb: "resist", level: "C1", category: "A",
    template: "I couldn't resist ________ a look at the last page.",
    ...choices({ base: "take", infinitive: "to take", gerund: "taking" }, ["gerund"]),
    definition: "To hold back from doing something tempting.",
    note: "Use resist + -ing for the temptation you are trying to overcome. “Couldn’t resist” suggests the reader did look at the last page.",
  },
  {
    id: "anticipate", verb: "anticipate", level: "C1", category: "A",
    template: "We anticipate ________ the first results by the end of June.",
    ...choices({ base: "receive", infinitive: "to receive", gerund: "receiving" }, ["gerund"]),
    definition: "To expect something to happen.",
    note: "Follow anticipate directly with an -ing form for an expected event. With expect, the same prediction would be “We expect to receive the first results”.",
  },
  {
    id: "acknowledge", verb: "acknowledge", level: "C1", category: "A",
    template: "The editor acknowledged ________ a key detail from the report.",
    ...choices({ base: "omit", infinitive: "to omit", gerund: "omitting" }, ["gerund"]),
    definition: "To accept or admit that something is true.",
    note: "Use acknowledge + -ing to accept responsibility for a past action. The editor accepts that the report left out an important detail.",
  },
  {
    id: "claim", verb: "claim", level: "C1", category: "A",
    template: "Several firms claim ________ the lowest fees on the market.",
    ...choices({ base: "charge", infinitive: "to charge", gerund: "charging" }, ["infinitive"]),
    definition: "To state that something is true without necessarily providing proof.",
    note: "Use claim + to-infinitive when the same subject makes the claim and performs the action. The speaker leaves the firms’ claims unverified.",
  },
  {
    id: "strive", verb: "strive", level: "C1", category: "A",
    template: "The translators strive ________ the humour of the original text.",
    ...choices({ base: "preserve", infinitive: "to preserve", gerund: "preserving" }, ["infinitive"]),
    definition: "To make a determined effort to achieve something.",
    note: "Use strive + to-infinitive to identify the goal of a sustained effort. The translators want the jokes to work in another language.",
  },
  {
    id: "pledge", verb: "pledge", level: "C1", category: "A",
    template: "The council pledged ________ every tree lost in the storm.",
    ...choices({ base: "replace", infinitive: "to replace", gerund: "replacing" }, ["infinitive"]),
    definition: "To make a serious or public promise.",
    note: "Use pledge + to-infinitive for a firm commitment to act. Here, the council has publicly promised to replace the trees.",
  },
  {
    id: "decline", verb: "decline", level: "C1", category: "A",
    template: "The author declined ________ on the rumours about a sequel.",
    ...choices({ base: "comment", infinitive: "to comment", gerund: "commenting" }, ["infinitive"]),
    definition: "To refuse a request or invitation politely.",
    note: "Use decline + to-infinitive to report a refusal politely. The author chose to say nothing about a possible second book.",
  },
  {
    id: "object", verb: "object", level: "C1", category: "A",
    template: "Several residents objected to ________ for parking outside their own homes.",
    ...choices({ base: "pay", infinitive: "to pay", gerund: "paying" }, ["gerund"]),
    definition: "To express opposition or disapproval.",
    note: "In object to, “to” is a preposition. Use the -ing form to name the practice the residents oppose.",
  },

  // C2
  {
    id: "condescend", verb: "condescend", level: "C2", category: "A",
    template: "Only after repeated requests did the director condescend ________ our letters.",
    ...choices({ base: "answer", infinitive: "to answer", gerund: "answering" }, ["infinitive"]),
    definition: "To do something in a way that suggests you consider it beneath you.",
    note: "Use condescend + to-infinitive for an action someone seems to regard as beneath them. The wording signals the writer’s irritation with the director.",
  },
  {
    id: "balk-at", verb: "balk at", level: "C2", category: "A",
    template: "Even experienced climbers balked at ________ the ridge in high winds.",
    ...choices({ base: "cross", infinitive: "to cross", gerund: "crossing" }, ["gerund"]),
    definition: "To hesitate or refuse to do something that seems difficult or unpleasant.",
    note: "Use balk at + -ing for a prospect that makes someone hesitate. Here, the wind made even the experts reluctant to cross.",
  },
  {
    id: "purport", verb: "purport", level: "C2", category: "A",
    template: "The manuscript purports ________ the final days of the expedition.",
    ...choices({ base: "document", infinitive: "to document", gerund: "documenting" }, ["infinitive"]),
    definition: "To claim or appear to be or do something, possibly falsely.",
    note: "Use purport + to-infinitive for a claim whose accuracy is in doubt. The writer is careful to leave the manuscript’s reliability open to question.",
  },
  {
    id: "endeavour", verb: "endeavour", level: "C2", category: "A",
    template: "The archive will endeavour ________ the original owner of each photograph.",
    ...choices({ base: "trace", infinitive: "to trace", gerund: "tracing" }, ["infinitive"]),
    definition: "To make a serious attempt to do something.",
    note: "Use endeavour + to-infinitive to state the aim of a formal undertaking. The archive promises an effort without guaranteeing success.",
  },
  {
    id: "forgo", verb: "forgo", level: "C2", category: "A",
    template: "To save time, the panel agreed to forgo ________ the minutes aloud.",
    ...choices({ base: "read", infinitive: "to read", gerund: "reading" }, ["gerund"]),
    definition: "To choose to do without something.",
    note: "The first “to” belongs to “agreed to forgo”. Follow forgo with the -ing form to name the step the panel decided to skip.",
  },
  {
    id: "envisage", verb: "envisage", level: "C2", category: "A",
    template: "Can you envisage ________ the entire collection in a single gallery?",
    ...choices({ base: "display", infinitive: "to display", gerund: "displaying" }, ["gerund"]),
    definition: "To form a mental picture of a possible situation.",
    note: "Use envisage + -ing to picture a possible future action. The speaker is asking whether the listener can imagine the collection fitting in one gallery.",
  },
  {
    id: "countenance", verb: "countenance", level: "C2", category: "A",
    template: "The trustees would never countenance ________ the land to a developer.",
    ...choices({ base: "sell", infinitive: "to sell", gerund: "selling" }, ["gerund"]),
    definition: "To accept or permit something, often reluctantly.",
    note: "Use countenance + -ing for an action someone is willing to allow. “Would never countenance” expresses the trustees’ firm opposition to a sale.",
  },
  {
    id: "defer", verb: "defer", level: "C2", category: "A",
    template: "The board deferred ________ a successor until after the audit.",
    ...choices({ base: "appoint", infinitive: "to appoint", gerund: "appointing" }, ["gerund"]),
    definition: "To put off a decision or action until a later time.",
    note: "Use defer + -ing to identify the action that will take place later. The appointment will wait until the audit is complete.",
  },
  {
    id: "stoop", verb: "stoop", level: "C2", category: "A",
    template: "She would never stoop to ________ credit for a colleague’s work.",
    ...choices({ base: "take", infinitive: "to take", gerund: "taking" }, ["gerund"]),
    definition: "To lower your moral standards enough to do something shameful.",
    note: "In stoop to, “to” is a preposition followed by a noun or an -ing form. The speaker considers taking someone else’s credit dishonourable.",
  },
  {
    id: "refrain", verb: "refrain", level: "C2", category: "A",
    template: "Visitors are asked to refrain from ________ the fragile manuscripts.",
    ...choices({ base: "handle", infinitive: "to handle", gerund: "handling" }, ["gerund"]),
    definition: "To deliberately avoid doing something.",
    note: "Use refrain from + -ing to specify the action to avoid. “Are asked to refrain” makes the instruction sound formal and polite.",
  },
];
