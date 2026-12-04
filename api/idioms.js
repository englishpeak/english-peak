import { createClient } from '@supabase/supabase-js';
import { hasFullAccessTier } from '../businesscases/access.js';
import { IDIOM_LESSONS } from '../idioms/catalog.js';

// Server-only lesson content. Lesson 1 preserves the approved prototype verbatim.
export const IDIOM_LESSON_CONTENT = {
  "1": [
    {
      "id": 1,
      "idiom": "Break the ice",
      "options": [
        "To start a conversation and ease tension",
        "To stop an argument immediately",
        "To reveal a secret by accident",
        "To make someone feel unwelcome"
      ],
      "correct": 0,
      "examples": [
        "The host told a funny story to break the ice.",
        "A quick game helped break the ice on the first day.",
        "I asked about her weekend to break the ice.",
        "Small talk can break the ice before a meeting."
      ],
      "spanish": "Romper el hielo"
    },
    {
      "id": 2,
      "idiom": "Hit the nail on the head",
      "options": [
        "To finish a task ahead of schedule",
        "To describe something exactly right",
        "To make an expensive mistake",
        "To work very hard without results"
      ],
      "correct": 1,
      "examples": [
        "You hit the nail on the head with that explanation.",
        "Her comment really hit the nail on the head.",
        "The article hits the nail on the head about remote work.",
        "I think you’ve hit the nail on the head: we need more time."
      ],
      "spanish": "Dar en el clavo"
    },
    {
      "id": 3,
      "idiom": "Under the weather",
      "options": [
        "Excited about a new opportunity",
        "Confused about the instructions",
        "Feeling slightly ill or unwell",
        "Unable to afford something"
      ],
      "correct": 2,
      "examples": [
        "I’m feeling a bit under the weather today.",
        "She stayed home because she was under the weather.",
        "He sounded under the weather on the phone.",
        "If you’re under the weather, get some rest."
      ],
      "spanish": "Sentirse indispuesto / sentirse un poco mal"
    },
    {
      "id": 4,
      "idiom": "Cost an arm and a leg",
      "options": [
        "Require lots of physical effort",
        "Take several years to finish",
        "Be difficult to find",
        "Be extremely expensive"
      ],
      "correct": 3,
      "examples": [
        "That designer sofa costs an arm and a leg.",
        "Flights during the holidays can cost an arm and a leg.",
        "Their wedding must have cost an arm and a leg.",
        "I love the jacket, but it costs an arm and a leg."
      ],
      "spanish": "Costar un ojo de la cara"
    },
    {
      "id": 5,
      "idiom": "The ball is in your court",
      "options": [
        "You have to make the next decision or move",
        "You are responsible for a past failure",
        "You have already won the argument",
        "You should stop working for the day"
      ],
      "correct": 0,
      "examples": [
        "I’ve sent the proposal, so the ball is in your court.",
        "We made our offer; now the ball is in their court.",
        "The ball is in your court if you want to continue.",
        "I answered all his questions. The ball is in his court."
      ],
      "spanish": "La pelota está en tu cancha / ahora te toca a ti"
    },
    {
      "id": 6,
      "idiom": "Once in a blue moon",
      "options": [
        "Without any warning",
        "Very rarely",
        "For a very long time",
        "At exactly the right moment"
      ],
      "correct": 1,
      "examples": [
        "We only eat at that restaurant once in a blue moon.",
        "He visits his hometown once in a blue moon.",
        "I buy a lottery ticket once in a blue moon.",
        "It snows here once in a blue moon."
      ],
      "spanish": "De Pascuas a Ramos / muy de vez en cuando"
    },
    {
      "id": 7,
      "idiom": "Spill the beans",
      "options": [
        "Change your mind about a plan",
        "Complain about something unfair",
        "Reveal a secret or surprise",
        "Give someone helpful advice"
      ],
      "correct": 2,
      "examples": [
        "Don’t spill the beans about the surprise party!",
        "Who spilled the beans about the promotion?",
        "She accidentally spilled the beans before the announcement.",
        "I almost spilled the beans, but I stopped myself."
      ],
      "spanish": "Irse de la lengua / soltar la sopa"
    },
    {
      "id": 8,
      "idiom": "Bite the bullet",
      "options": [
        "Make a decision without thinking",
        "Ignore advice from others",
        "Give up after several attempts",
        "Face something difficult or unpleasant"
      ],
      "correct": 3,
      "examples": [
        "I finally bit the bullet and went to the dentist.",
        "We had to bite the bullet and pay for repairs.",
        "She bit the bullet and had the difficult conversation.",
        "It’s time to bite the bullet and start studying."
      ],
      "spanish": "Hacer de tripas corazón / armarse de valor"
    },
    {
      "id": 9,
      "idiom": "On the same page",
      "options": [
        "Sharing the same understanding or agreement",
        "Reading the exact same book",
        "Being equally skilled at something",
        "Following the same daily routine"
      ],
      "correct": 0,
      "examples": [
        "Let’s make sure we’re on the same page before we begin.",
        "The team isn’t on the same page about the deadline.",
        "Are we on the same page regarding the budget?",
        "A short meeting will help everyone get on the same page."
      ],
      "spanish": "Estar en sintonía / estar de acuerdo"
    },
    {
      "id": 10,
      "idiom": "Call it a day",
      "options": [
        "Cancel a project permanently",
        "Stop working for now",
        "Celebrate a major achievement",
        "Start again from the beginning"
      ],
      "correct": 1,
      "examples": [
        "We’ve done enough work; let’s call it a day.",
        "After three hours of studying, I called it a day.",
        "It’s getting late, so we should call it a day.",
        "Let’s finish this last task and call it a day."
      ],
      "spanish": "Dar por terminado el día / dejarlo por hoy"
    }
  ],
  "2": [
    {
      "id": 1,
      "idiom": "Pull someone's leg",
      "question": "What does \"pull someone's leg\" mean?",
      "options": [
        "To deliberately embarrass someone in public.",
        "To joke with someone or playfully trick them.",
        "To persuade someone to change their opinion.",
        "To help someone overcome a difficult situation."
      ],
      "correct": 1,
      "examples": [
        "Relax! I'm just pulling your leg.",
        "He told me he'd won the lottery, but he was only pulling my leg.",
        "Are you serious, or are you pulling my leg?",
        "My brother loves pulling my leg about my terrible cooking."
      ],
      "spanish": "Tomarle el pelo a alguien / Estarle tomando el pelo."
    },
    {
      "id": 2,
      "idiom": "Beat around the bush",
      "question": "What does \"beat around the bush\" mean?",
      "options": [
        "To exaggerate the importance of a problem.",
        "To discuss something without understanding it.",
        "To spend too much time explaining minor details.",
        "To avoid talking about something directly."
      ],
      "correct": 3,
      "examples": [
        "Stop beating around the bush and tell me what happened.",
        "She kept beating around the bush instead of answering my question.",
        "I don't want to beat around the bush, so I'll be direct.",
        "He beat around the bush for ten minutes before admitting his mistake."
      ],
      "spanish": "Andarse por las ramas / Darle vueltas al asunto."
    },
    {
      "id": 3,
      "idiom": "Cut corners",
      "question": "What does \"cut corners\" mean?",
      "options": [
        "To shorten a meeting by removing unnecessary topics.",
        "To simplify something without affecting its quality.",
        "To do something cheaply or quickly by skipping important steps.",
        "To find a clever solution to a complicated problem."
      ],
      "correct": 2,
      "examples": [
        "The contractor cut corners, and the roof started leaking.",
        "We can't afford to cut corners when it comes to safety.",
        "Some companies cut corners to reduce production costs.",
        "If you cut corners during training, you'll struggle later."
      ],
      "spanish": "Hacer las cosas al aventón / Ahorrarse pasos importantes."
    },
    {
      "id": 4,
      "idiom": "Get cold feet",
      "question": "What does \"get cold feet\" mean?",
      "options": [
        "To lose confidence or become nervous before doing something.",
        "To suddenly change your opinion about someone.",
        "To feel uncomfortable in an unfamiliar environment.",
        "To regret something after it has already happened."
      ],
      "correct": 0,
      "examples": [
        "He got cold feet just before proposing to his girlfriend.",
        "I was going to quit my job, but I got cold feet.",
        "Don't get cold feet now. You've prepared for this presentation for weeks.",
        "She got cold feet about moving abroad at the last minute."
      ],
      "spanish": "Echarse para atrás por miedo / Entrarle miedo a última hora."
    },
    {
      "id": 5,
      "idiom": "Go the extra mile",
      "question": "What does \"go the extra mile\" mean?",
      "options": [
        "To work longer hours than everyone else.",
        "To make an additional effort beyond what is expected.",
        "To take unnecessary risks to achieve a goal.",
        "To complete a task without asking for help."
      ],
      "correct": 1,
      "examples": [
        "Our teacher always goes the extra mile to help struggling students.",
        "She went the extra mile to make the guests feel welcome.",
        "Great customer service means being willing to go the extra mile.",
        "He went the extra mile by preparing a personalised report for each client."
      ],
      "spanish": "Dar el extra / Hacer un esfuerzo adicional."
    },
    {
      "id": 6,
      "idiom": "On the fence",
      "question": "What does \"be on the fence\" mean?",
      "options": [
        "To avoid getting involved in other people's problems.",
        "To disagree with both sides of an argument.",
        "To feel uncertain or undecided between different options.",
        "To support an unpopular opinion."
      ],
      "correct": 2,
      "examples": [
        "I'm still on the fence about buying a new car.",
        "She's on the fence about accepting the job offer.",
        "Many voters remain on the fence ahead of the election.",
        "I was on the fence at first, but the reviews convinced me."
      ],
      "spanish": "Estar indeciso / No decidirse todavía."
    },
    {
      "id": 7,
      "idiom": "Throw in the towel",
      "question": "What does \"throw in the towel\" mean?",
      "options": [
        "To abandon a task temporarily.",
        "To admit defeat or stop trying.",
        "To accept responsibility for a mistake.",
        "To ask someone else to finish your work."
      ],
      "correct": 1,
      "examples": [
        "After three failed attempts, he was ready to throw in the towel.",
        "Don't throw in the towel just because the first interview went badly.",
        "The team refused to throw in the towel despite being three goals behind.",
        "She finally threw in the towel and closed the struggling business."
      ],
      "spanish": "Tirar la toalla."
    },
    {
      "id": 8,
      "idiom": "Take it with a grain of salt",
      "question": "What does \"take it with a grain of salt\" mean?",
      "options": [
        "To deliberately ignore someone's advice.",
        "To accept criticism without becoming upset.",
        "To believe something only after confirming it with an expert.",
        "To be sceptical about information rather than believing it completely."
      ],
      "correct": 3,
      "examples": [
        "Take his predictions with a grain of salt. He's often wrong.",
        "I read the online reviews, but I take them with a grain of salt.",
        "You should take anything you hear from that gossip account with a grain of salt.",
        "She tends to exaggerate, so I take her stories with a grain of salt."
      ],
      "spanish": "Tomarlo con reservas / No creérselo del todo."
    },
    {
      "id": 9,
      "idiom": "Burn bridges",
      "question": "What does \"burn bridges\" mean?",
      "options": [
        "To permanently damage relationships or eliminate opportunities to return.",
        "To deliberately challenge someone in authority.",
        "To end a friendship because of a misunderstanding.",
        "To stop communicating with people for a short period."
      ],
      "correct": 0,
      "examples": [
        "Don't burn bridges when you leave your current job.",
        "He burned his bridges with the company after publicly insulting his manager.",
        "You can disagree with someone without burning bridges.",
        "She regretted burning bridges with her former colleagues."
      ],
      "spanish": "Cerrar puertas / Romper relaciones definitivamente."
    },
    {
      "id": 10,
      "idiom": "A blessing in disguise",
      "question": "What does \"a blessing in disguise\" mean?",
      "options": [
        "Something positive that happens when you least expect it.",
        "An unexpected reward for helping someone.",
        "Something that initially seems bad but eventually turns out to be beneficial.",
        "A lucky opportunity that requires little effort."
      ],
      "correct": 2,
      "examples": [
        "Losing that job turned out to be a blessing in disguise because I found a better one.",
        "Missing the train was a blessing in disguise; the next one was much less crowded.",
        "The project cancellation seemed terrible, but it was a blessing in disguise.",
        "Sometimes rejection is a blessing in disguise."
      ],
      "spanish": "No hay mal que por bien no venga."
    }
  ],
  "3": [
    {
      "id": 1,
      "idiom": "Read between the lines",
      "question": "What does \"read between the lines\" mean?",
      "options": [
        "To carefully analyse every word in a document.",
        "To misunderstand something because of missing information.",
        "To understand a hidden or implied meaning.",
        "To discover that someone has deliberately lied."
      ],
      "correct": 2,
      "examples": [
        "She said everything was fine, but I could read between the lines.",
        "You need to read between the lines to understand what he's really suggesting.",
        "His email sounded polite, but reading between the lines, I could tell he was disappointed.",
        "If you read between the lines of the announcement, you'll realise the company is planning major changes."
      ],
      "spanish": "Leer entre líneas."
    },
    {
      "id": 2,
      "idiom": "Take a rain check",
      "question": "What does \"take a rain check\" mean?",
      "options": [
        "To postpone an invitation or offer until another time.",
        "To cancel plans permanently without explanation.",
        "To accept an invitation at the last minute.",
        "To make alternative arrangements because of bad weather."
      ],
      "correct": 0,
      "examples": [
        "I'd love to join you for dinner, but can I take a rain check?",
        "She took a rain check on our coffee plans because she wasn't feeling well.",
        "Can we take a rain check on the movie? I'm exhausted.",
        "Thanks for inviting me! I'll have to take a rain check this time."
      ],
      "spanish": "Dejarlo para otra ocasión / Te tomo la palabra para otro día."
    },
    {
      "id": 3,
      "idiom": "Get the hang of something",
      "question": "What does \"get the hang of something\" mean?",
      "options": [
        "To become bored with a repetitive activity.",
        "To complete a difficult task without assistance.",
        "To develop an interest in an unfamiliar subject.",
        "To learn how to do something through practice."
      ],
      "correct": 3,
      "examples": [
        "Driving a manual car was difficult at first, but I eventually got the hang of it.",
        "Don't worry! You'll get the hang of the software after a few days.",
        "It took me a while to get the hang of speaking in front of large audiences.",
        "Once you get the hang of the technique, it becomes much easier."
      ],
      "spanish": "Agarrarle la onda / Agarrarle el modo / Cogerle el truco (Spain)."
    },
    {
      "id": 4,
      "idiom": "Back to square one",
      "question": "What does \"back to square one\" mean?",
      "options": [
        "To return to a familiar place after a long absence.",
        "To start again from the beginning after a failed attempt.",
        "To make progress by repeating a successful strategy.",
        "To abandon a project before completing its first stage."
      ],
      "correct": 1,
      "examples": [
        "The experiment failed, so we're back to square one.",
        "We thought we'd solved the problem, but the new error sent us back to square one.",
        "After losing all our project files, we were back to square one.",
        "If the client rejects the proposal, we'll have to go back to square one."
      ],
      "spanish": "Volver a empezar de cero / Regresar al punto de partida."
    },
    {
      "id": 5,
      "idiom": "In hot water",
      "question": "What does \"be in hot water\" mean?",
      "options": [
        "To be in trouble because of something you've done.",
        "To feel extremely stressed about an upcoming event.",
        "To find yourself in a physically dangerous situation.",
        "To receive unexpected criticism for a successful decision."
      ],
      "correct": 0,
      "examples": [
        "He got into hot water after missing three important deadlines.",
        "You'll be in hot water if your parents find out what happened.",
        "The politician found himself in hot water after making those comments.",
        "She was in hot water with her manager for sharing confidential information."
      ],
      "spanish": "Estar en problemas / Meterse en un lío / Estar en aprietos."
    },
    {
      "id": 6,
      "idiom": "Keep someone in the loop",
      "question": "What does \"keep someone in the loop\" mean?",
      "options": [
        "To involve someone in every decision, regardless of its importance.",
        "To repeatedly remind someone about an unfinished task.",
        "To keep someone informed about developments or decisions.",
        "To prevent someone from leaving a particular situation."
      ],
      "correct": 2,
      "examples": [
        "Please keep me in the loop about any changes to the schedule.",
        "Our manager always keeps the entire team in the loop.",
        "I'll keep you in the loop as soon as I hear anything from the client.",
        "She felt frustrated because nobody had kept her in the loop about the project."
      ],
      "spanish": "Mantener a alguien al tanto / Mantener informado a alguien."
    },
    {
      "id": 7,
      "idiom": "Miss the boat",
      "question": "What does \"miss the boat\" mean?",
      "options": [
        "To arrive late because of unexpected circumstances.",
        "To misunderstand the purpose of an opportunity.",
        "To make the wrong decision despite having enough information.",
        "To lose an opportunity by acting too late."
      ],
      "correct": 3,
      "examples": [
        "I wanted to buy tickets, but I waited too long and missed the boat.",
        "Several companies missed the boat when online shopping became popular.",
        "If you don't apply before Friday, you'll miss the boat.",
        "He missed the boat on investing in that company when it was still small."
      ],
      "spanish": "Dejar pasar una oportunidad / Se te fue el tren."
    },
    {
      "id": 8,
      "idiom": "A tough nut to crack",
      "question": "What does \"a tough nut to crack\" mean?",
      "options": [
        "A person who refuses to accept any criticism.",
        "A problem or person that is difficult to understand or deal with.",
        "A challenge that requires considerable physical strength.",
        "A situation that seems difficult but has a very simple solution."
      ],
      "correct": 1,
      "examples": [
        "This mathematical problem is a tough nut to crack.",
        "The new client is a tough nut to crack, but we're making progress.",
        "Finding an affordable apartment in this neighbourhood is a tough nut to crack.",
        "He's a tough nut to crack when it comes to discussing his feelings."
      ],
      "spanish": "Un hueso duro de roer."
    },
    {
      "id": 9,
      "idiom": "Jump to conclusions",
      "question": "What does \"jump to conclusions\" mean?",
      "options": [
        "To make a quick decision under pressure.",
        "To predict an outcome based on previous experience.",
        "To form an opinion without having enough evidence.",
        "To reach an agreement before discussing every possibility."
      ],
      "correct": 2,
      "examples": [
        "Don't jump to conclusions. We haven't heard her side of the story.",
        "He jumped to conclusions when he saw the unfamiliar name on her phone.",
        "It's easy to jump to conclusions when you don't have all the facts.",
        "Instead of jumping to conclusions, let's investigate what actually happened."
      ],
      "spanish": "Sacar conclusiones precipitadas / Adelantarse a los hechos."
    },
    {
      "id": 10,
      "idiom": "The last straw",
      "question": "What does \"the last straw\" mean?",
      "options": [
        "The final problem in a series that makes a situation unbearable.",
        "The last opportunity to correct a serious mistake.",
        "The final stage of a particularly difficult process.",
        "A minor inconvenience that can easily be ignored."
      ],
      "correct": 0,
      "examples": [
        "His constant lateness was annoying, but missing the wedding was the last straw.",
        "The unexpected price increase was the last straw for many customers.",
        "When my boss cancelled my holiday again, that was the last straw.",
        "We'd been having problems for months, but his dishonesty was the last straw."
      ],
      "spanish": "La gota que derramó el vaso."
    }
  ],
  "4": [
    {
      "id": 1,
      "idiom": "Out of the blue",
      "question": "What does \"out of the blue\" mean?",
      "options": [
        "After a long period of preparation.",
        "At a particularly convenient moment.",
        "Suddenly and completely unexpectedly.",
        "Without understanding the consequences."
      ],
      "correct": 2,
      "examples": [
        "My old high school friend called me out of the blue yesterday.",
        "She received a job offer out of the blue.",
        "The company announced the changes completely out of the blue.",
        "He showed up at my house out of the blue after five years."
      ],
      "spanish": "De la nada / Así de repente / Sin previo aviso."
    },
    {
      "id": 2,
      "idiom": "Get something off your chest",
      "question": "What does \"get something off your chest\" mean?",
      "options": [
        "To express something that's been worrying or bothering you.",
        "To overcome a difficult situation without asking for help.",
        "To admit responsibility for something you didn't do.",
        "To forget about an unpleasant experience."
      ],
      "correct": 0,
      "examples": [
        "I need to get something off my chest. I've been worried about this for weeks.",
        "She finally got it off her chest and told her friend how she felt.",
        "If something's bothering you, it's better to get it off your chest.",
        "He felt relieved after getting everything off his chest."
      ],
      "spanish": "Desahogarse / Sacarse algo del pecho."
    },
    {
      "id": 3,
      "idiom": "See eye to eye",
      "question": "What does \"see eye to eye\" mean?",
      "options": [
        "To understand someone's feelings without speaking.",
        "To pay close attention to another person's behaviour.",
        "To admire someone because of their achievements.",
        "To agree with someone or share the same opinion."
      ],
      "correct": 3,
      "examples": [
        "My brother and I don't always see eye to eye on politics.",
        "It's important that business partners see eye to eye on major decisions.",
        "We finally saw eye to eye after discussing the problem.",
        "They rarely see eye to eye when it comes to raising their children."
      ],
      "spanish": "Estar de acuerdo / Coincidir en la forma de pensar."
    },
    {
      "id": 4,
      "idiom": "Up in the air",
      "question": "What does \"up in the air\" mean?",
      "options": [
        "Extremely unlikely to happen.",
        "Not yet decided or confirmed.",
        "Completely beyond someone's control.",
        "More complicated than originally expected."
      ],
      "correct": 1,
      "examples": [
        "Our holiday plans are still up in the air.",
        "The date of the meeting is up in the air until everyone confirms.",
        "Whether the company will open a new office is still up in the air.",
        "Everything's up in the air because we haven't received approval yet."
      ],
      "spanish": "Estar en el aire / Todavía no estar definido."
    },
    {
      "id": 5,
      "idiom": "Hit the ground running",
      "question": "What does \"hit the ground running\" mean?",
      "options": [
        "To start a new activity or job immediately and effectively.",
        "To recover quickly after making a serious mistake.",
        "To begin working without understanding the instructions.",
        "To complete a project much earlier than expected."
      ],
      "correct": 0,
      "examples": [
        "She hit the ground running on her first day at the new company.",
        "We need someone who can hit the ground running without weeks of training.",
        "The team hit the ground running after the holiday break.",
        "He hit the ground running and secured three clients in his first week."
      ],
      "spanish": "Empezar con todo / Arrancar con el pie derecho."
    },
    {
      "id": 6,
      "idiom": "Keep your chin up",
      "question": "What does \"keep your chin up\" mean?",
      "options": [
        "To remain confident even when you're wrong.",
        "To avoid showing your emotions in public.",
        "To stay positive and hopeful during difficult times.",
        "To ignore criticism from people around you."
      ],
      "correct": 2,
      "examples": [
        "Keep your chin up! I'm sure you'll find another job soon.",
        "I know you're disappointed, but keep your chin up.",
        "She told her son to keep his chin up after losing the competition.",
        "Even when things went wrong, he managed to keep his chin up."
      ],
      "spanish": "No te desanimes / Mantén el ánimo / Arriba ese ánimo."
    },
    {
      "id": 7,
      "idiom": "Draw the line",
      "question": "What does \"draw the line\" mean?",
      "options": [
        "To make a clear distinction between two similar ideas.",
        "To establish a limit on what you're willing to accept.",
        "To end an argument by agreeing with the other person.",
        "To separate personal responsibilities from professional ones."
      ],
      "correct": 1,
      "examples": [
        "I don't mind working late occasionally, but I draw the line at working every weekend.",
        "You have to draw the line when people start taking advantage of you.",
        "She draws the line at lending money to coworkers.",
        "Everyone has to decide where to draw the line when it comes to privacy."
      ],
      "spanish": "Poner límites / Marcar la raya / Hasta ahí llegar."
    },
    {
      "id": 8,
      "idiom": "A long shot",
      "question": "What does \"a long shot\" mean?",
      "options": [
        "A difficult decision that requires careful planning.",
        "An opportunity that takes a long time to develop.",
        "A strategy that involves taking unnecessary risks.",
        "An attempt or possibility with very little chance of success."
      ],
      "correct": 3,
      "examples": [
        "Getting tickets for the sold-out concert is a long shot, but I'll try.",
        "It's a long shot, but maybe the company will reconsider our proposal.",
        "Winning the competition would be a long shot for such a small team.",
        "I know it's a long shot, but I'm going to apply for the scholarship anyway."
      ],
      "spanish": "Una posibilidad muy remota / Está difícil, pero vale la pena intentar."
    },
    {
      "id": 9,
      "idiom": "By the book",
      "question": "What does \"by the book\" mean?",
      "options": [
        "Following established rules or procedures exactly.",
        "Learning how to do something without practical experience.",
        "Making decisions based on advice from experts.",
        "Completing a task in the traditional way rather than using technology."
      ],
      "correct": 0,
      "examples": [
        "Our new manager does everything by the book.",
        "The inspector insisted that every procedure be followed by the book.",
        "We can't take shortcuts here. Everything has to be done by the book.",
        "She always plays by the book, even when nobody's watching."
      ],
      "spanish": "Hacer las cosas al pie de la letra / Seguir las reglas estrictamente."
    },
    {
      "id": 10,
      "idiom": "Make ends meet",
      "question": "What does \"make ends meet\" mean?",
      "options": [
        "To save enough money for a major purchase.",
        "To earn enough money to cover basic living expenses.",
        "To pay off all your debts ahead of schedule.",
        "To manage several financial investments successfully."
      ],
      "correct": 1,
      "examples": [
        "With rent increasing every year, it's becoming harder to make ends meet.",
        "She worked two jobs to make ends meet while studying.",
        "Many families struggle to make ends meet during difficult economic times.",
        "He had to reduce his expenses just to make ends meet."
      ],
      "spanish": "Llegar a fin de mes / Sacar para los gastos."
    }
  ],
  "5": [
    {
      "id": 1,
      "idiom": "Go with the flow",
      "question": "What does \"go with the flow\" mean?",
      "options": [
        "To follow other people's instructions without questioning them.",
        "To avoid making plans because you dislike responsibilities.",
        "To change your opinion whenever someone disagrees with you.",
        "To adapt to circumstances instead of trying to control everything."
      ],
      "correct": 3,
      "examples": [
        "We don't have a strict itinerary for the trip. We're just going to go with the flow.",
        "I used to worry about every little detail, but now I try to go with the flow.",
        "When plans change unexpectedly, sometimes it's better to go with the flow.",
        "Everyone else wanted to stay longer, so I decided to go with the flow."
      ],
      "spanish": "Dejarse llevar / Ir viendo qué pasa."
    },
    {
      "id": 2,
      "idiom": "Break even",
      "question": "What does \"break even\" mean?",
      "options": [
        "To earn enough money to expand a business.",
        "To recover financially after experiencing heavy losses.",
        "To have no overall profit or loss because income equals expenses.",
        "To divide the profits of a business equally among its owners."
      ],
      "correct": 2,
      "examples": [
        "Our small business finally broke even after its first year.",
        "We sold enough tickets to break even, but we didn't make a profit.",
        "The restaurant needs at least 50 customers a day to break even.",
        "I'll be happy if we manage to break even on this event."
      ],
      "spanish": "Salir tablas / Quedar a mano / No ganar ni perder."
    },
    {
      "id": 3,
      "idiom": "Play it by ear",
      "question": "What does \"play it by ear\" mean?",
      "options": [
        "To decide what to do as a situation develops instead of planning everything in advance.",
        "To rely on someone else's experience when making an important decision.",
        "To delay making a decision because you're afraid of the consequences.",
        "To repeat something until you can do it without instructions."
      ],
      "correct": 0,
      "examples": [
        "We haven't decided where to eat tomorrow. We'll just play it by ear.",
        "Let's see how the weather looks and play it by ear.",
        "I'm not sure how long the meeting will take, so we'll have to play it by ear.",
        "We don't need a detailed schedule for the weekend. Let's play it by ear."
      ],
      "spanish": "Ir improvisando / Decidir sobre la marcha."
    },
    {
      "id": 4,
      "idiom": "Leave no stone unturned",
      "question": "What does \"leave no stone unturned\" mean?",
      "options": [
        "To avoid taking unnecessary risks when searching for something.",
        "To try every possible approach or investigate every possibility.",
        "To continue working even when success is impossible.",
        "To complete a difficult task without asking anyone for assistance."
      ],
      "correct": 1,
      "examples": [
        "The police promised to leave no stone unturned in their investigation.",
        "We'll leave no stone unturned until we find the missing documents.",
        "She left no stone unturned while searching for the perfect apartment.",
        "The research team left no stone unturned in trying to identify the cause."
      ],
      "spanish": "Agotar todas las posibilidades / No dejar piedra sin mover."
    },
    {
      "id": 5,
      "idiom": "In the nick of time",
      "question": "What does \"in the nick of time\" mean?",
      "options": [
        "Much earlier than originally expected.",
        "Immediately after receiving an urgent request.",
        "At exactly the scheduled time, without any delays.",
        "Just before it becomes too late."
      ],
      "correct": 3,
      "examples": [
        "We arrived at the airport in the nick of time and barely made our flight.",
        "The firefighters rescued the family in the nick of time.",
        "She submitted her application in the nick of time, just seconds before the deadline.",
        "I caught the glass in the nick of time before it hit the floor."
      ],
      "spanish": "Justo a tiempo / En el último momento / Por un pelo."
    },
    {
      "id": 6,
      "idiom": "Get out of hand",
      "question": "What does \"get out of hand\" mean?",
      "options": [
        "To become difficult or impossible to control.",
        "To develop more quickly than anyone anticipated.",
        "To become too complicated for one person to understand.",
        "To require additional resources to finish successfully."
      ],
      "correct": 0,
      "examples": [
        "The argument got out of hand, and someone called the police.",
        "What started as a small celebration quickly got out of hand.",
        "We need to address these expenses before they get out of hand.",
        "The situation got out of hand when hundreds of people showed up unexpectedly."
      ],
      "spanish": "Salirse de control / Irse de las manos."
    },
    {
      "id": 7,
      "idiom": "Give someone the benefit of the doubt",
      "question": "What does \"give someone the benefit of the doubt\" mean?",
      "options": [
        "To forgive someone even when they've deliberately hurt you.",
        "To trust someone's judgement in every situation.",
        "To believe or trust someone despite uncertainty or insufficient evidence.",
        "To avoid confronting someone because you fear their reaction."
      ],
      "correct": 2,
      "examples": [
        "He was late again, but I decided to give him the benefit of the doubt.",
        "Let's give her the benefit of the doubt until we hear her explanation.",
        "I usually give people the benefit of the doubt when I first meet them.",
        "She gave her colleague the benefit of the doubt instead of immediately assuming he'd lied."
      ],
      "spanish": "Darle a alguien el beneficio de la duda."
    },
    {
      "id": 8,
      "idiom": "Put all your eggs in one basket",
      "question": "What does \"put all your eggs in one basket\" mean?",
      "options": [
        "To make several investments without properly researching them.",
        "To depend entirely on one opportunity or plan, risking everything if it fails.",
        "To spend all your savings on something that isn't necessary.",
        "To take responsibility for several difficult tasks simultaneously."
      ],
      "correct": 1,
      "examples": [
        "Don't put all your eggs in one basket. Apply to several universities.",
        "He invested all his savings in one company and put all his eggs in one basket.",
        "It's risky to put all your eggs in one basket when looking for a job.",
        "We should diversify our clients instead of putting all our eggs in one basket."
      ],
      "spanish": "Poner todos los huevos en una sola canasta / Apostarlo todo a una sola carta."
    },
    {
      "id": 9,
      "idiom": "The elephant in the room",
      "question": "What does \"the elephant in the room\" mean?",
      "options": [
        "A small disagreement that eventually becomes a serious conflict.",
        "A problem that nobody knows how to solve.",
        "An obvious, important issue that people deliberately avoid discussing.",
        "An uncomfortable situation caused by someone's inappropriate behaviour."
      ],
      "correct": 2,
      "examples": [
        "Everyone knew the company was losing money, but nobody wanted to address the elephant in the room.",
        "Let's talk about the elephant in the room: our project is already two months behind schedule.",
        "His resignation was the elephant in the room during the meeting.",
        "They kept making small talk, ignoring the elephant in the room."
      ],
      "spanish": "El tema incómodo que nadie quiere tocar / El problema evidente que todos evitan mencionar."
    },
    {
      "id": 10,
      "idiom": "Let sleeping dogs lie",
      "question": "What does \"let sleeping dogs lie\" mean?",
      "options": [
        "To ignore a problem until it becomes serious enough to address.",
        "To forgive someone without asking for an explanation.",
        "To avoid discussing sensitive topics with unfamiliar people.",
        "To avoid bringing up an old problem that could cause new trouble."
      ],
      "correct": 3,
      "examples": [
        "I thought about asking why they broke up, but decided to let sleeping dogs lie.",
        "The argument happened years ago. It's better to let sleeping dogs lie.",
        "She wanted to confront her former boss, but her friends advised her to let sleeping dogs lie.",
        "We finally have a peaceful relationship, so let's just let sleeping dogs lie."
      ],
      "spanish": "No remover el pasado / Mejor no moverle / No reabrir viejas heridas."
    }
  ],
  "6": [
    {
      "id": 1,
      "idiom": "Sweep something under the rug",
      "question": "What does \"sweep something under the rug\" mean?",
      "options": [
        "To solve a problem without involving other people.",
        "To forget about an unpleasant experience over time.",
        "To hide or ignore a problem instead of dealing with it.",
        "To make a difficult situation seem less serious than it is."
      ],
      "correct": 2,
      "examples": [
        "The company tried to sweep the scandal under the rug.",
        "We can't keep sweeping our financial problems under the rug.",
        "Instead of addressing the complaints, management swept them under the rug.",
        "She has a habit of sweeping disagreements under the rug rather than discussing them."
      ],
      "spanish": "Esconder las cosas debajo de la alfombra / Hacer como que no pasa nada."
    },
    {
      "id": 2,
      "idiom": "Get your wires crossed",
      "question": "What does \"get your wires crossed\" mean?",
      "options": [
        "To misunderstand each other because of a communication problem.",
        "To accidentally share information with the wrong person.",
        "To become confused while trying to make an important decision.",
        "To disagree because you have completely different opinions."
      ],
      "correct": 0,
      "examples": [
        "I thought the meeting was at three, but apparently we got our wires crossed.",
        "Sorry, we must have got our wires crossed about the reservation.",
        "They got their wires crossed and both ended up buying the same gift.",
        "I think we've got our wires crossed. I was talking about next Friday, not this Friday."
      ],
      "spanish": "Se nos cruzaron los cables / Hubo un malentendido."
    },
    {
      "id": 3,
      "idiom": "Take the plunge",
      "question": "What does \"take the plunge\" mean?",
      "options": [
        "To make a decision without considering its consequences.",
        "To recover from a difficult or disappointing experience.",
        "To abandon a familiar situation because you feel frustrated.",
        "To finally commit to something important or risky after hesitation."
      ],
      "correct": 3,
      "examples": [
        "After years of saving money, we finally took the plunge and bought a house.",
        "She decided to take the plunge and start her own business.",
        "I've been thinking about moving abroad, and I think I'm ready to take the plunge.",
        "They took the plunge and got married after dating for six years."
      ],
      "spanish": "Dar el gran paso / Animarse a hacerlo."
    },
    {
      "id": 4,
      "idiom": "Throw someone under the bus",
      "question": "What does \"throw someone under the bus\" mean?",
      "options": [
        "To abandon someone when they need emotional support.",
        "To betray or sacrifice someone to protect yourself or gain an advantage.",
        "To blame someone for a mistake they genuinely made.",
        "To publicly disagree with someone during an argument."
      ],
      "correct": 1,
      "examples": [
        "He threw his colleague under the bus to avoid taking responsibility for the mistake.",
        "I can't believe she threw me under the bus during the meeting.",
        "A good manager doesn't throw employees under the bus when things go wrong.",
        "The politician threw his former adviser under the bus to protect his reputation."
      ],
      "spanish": "Echarle la culpa a alguien para salvarse / Sacrificar a alguien para quedar bien."
    },
    {
      "id": 5,
      "idiom": "Keep a straight face",
      "question": "What does \"keep a straight face\" mean?",
      "options": [
        "To remain calm when someone criticises you.",
        "To hide your disappointment during an uncomfortable conversation.",
        "To avoid laughing or showing amusement, especially when something is funny.",
        "To speak seriously even when you don't believe what you're saying."
      ],
      "correct": 2,
      "examples": [
        "I couldn't keep a straight face when he walked in wearing that ridiculous costume.",
        "She somehow managed to keep a straight face throughout the entire prank.",
        "It's impossible to keep a straight face when my brother tells that story.",
        "The teacher struggled to keep a straight face after hearing the student's excuse."
      ],
      "spanish": "Aguantarse la risa / No perder la seriedad."
    },
    {
      "id": 6,
      "idiom": "Go down a rabbit hole",
      "question": "What does \"go down a rabbit hole\" mean?",
      "options": [
        "To become deeply involved in exploring a topic, often much longer than intended.",
        "To become trapped in a situation because of a poor decision.",
        "To repeatedly make the same mistake without learning from it.",
        "To follow an idea that has very little chance of success."
      ],
      "correct": 0,
      "examples": [
        "I went down a rabbit hole watching documentaries about ancient Rome.",
        "She went down a rabbit hole researching the history of her family.",
        "I only wanted to look up one recipe, but I ended up going down a rabbit hole for two hours.",
        "Be careful not to go down a rabbit hole when you're researching your presentation."
      ],
      "spanish": "Clavarse demasiado en un tema / Meterse de lleno en algo y perder la noción del tiempo."
    },
    {
      "id": 7,
      "idiom": "Get the short end of the stick",
      "question": "What does \"get the short end of the stick\" mean?",
      "options": [
        "To make a poor decision because of limited information.",
        "To receive less recognition than you expected.",
        "To lose an opportunity because someone else acted first.",
        "To receive unfair or unfavourable treatment compared with others."
      ],
      "correct": 3,
      "examples": [
        "I always get the short end of the stick when we divide the weekend shifts.",
        "The younger employees got the short end of the stick during the negotiations.",
        "She felt she'd got the short end of the stick because everyone else received a bonus.",
        "In the end, the customers got the short end of the stick when the company raised its prices."
      ],
      "spanish": "Salir perdiendo / Llevarse la peor parte."
    },
    {
      "id": 8,
      "idiom": "Put your foot in your mouth",
      "question": "What does \"put your foot in your mouth\" mean?",
      "options": [
        "To speak without thinking because you're angry.",
        "To say something embarrassing, inappropriate, or unintentionally offensive.",
        "To reveal information that you promised to keep secret.",
        "To make a promise that you know you cannot keep."
      ],
      "correct": 1,
      "examples": [
        "I really put my foot in my mouth when I asked her how her husband was doing. I didn't know they'd divorced.",
        "He put his foot in his mouth by congratulating her on a promotion she hadn't received.",
        "I tend to put my foot in my mouth when I get nervous.",
        "She realised she'd put her foot in her mouth as soon as she mentioned his age."
      ],
      "spanish": "Meter la pata / Decir algo fuera de lugar."
    },
    {
      "id": 9,
      "idiom": "Stick to your guns",
      "question": "What does \"stick to your guns\" mean?",
      "options": [
        "To refuse to listen to criticism, even when it's justified.",
        "To defend someone who has been unfairly accused.",
        "To continue following a plan even after discovering serious problems.",
        "To maintain your position or beliefs despite pressure to change them."
      ],
      "correct": 3,
      "examples": [
        "Everyone told her to lower her prices, but she stuck to her guns.",
        "He stuck to his guns and refused to sign the agreement.",
        "Sometimes you have to stick to your guns, even when people disagree with you.",
        "The director stuck to her guns despite criticism from the investors."
      ],
      "spanish": "Mantenerse firme / No dar el brazo a torcer."
    },
    {
      "id": 10,
      "idiom": "Move the goalposts",
      "question": "What does \"move the goalposts\" mean?",
      "options": [
        "To change your plans because of unexpected difficulties.",
        "To set increasingly ambitious goals as you make progress.",
        "To unfairly change the rules or requirements after something has already begun.",
        "To postpone a deadline because the original target was unrealistic."
      ],
      "correct": 2,
      "examples": [
        "We met every requirement, but the client kept moving the goalposts.",
        "It's frustrating when your boss moves the goalposts halfway through a project.",
        "The company promised a bonus if we reached our target, but then moved the goalposts.",
        "You can't keep moving the goalposts every time we get close to an agreement."
      ],
      "spanish": "Cambiar las reglas a medio juego / Cambiar las condiciones sobre la marcha."
    }
  ],
  "7": [
    {
      "id": 1,
      "idiom": "Read the room",
      "question": "What does \"read the room\" mean?",
      "options": [
        "To identify who has the most influence in a group",
        "To notice how people are feeling and adjust what you say or do",
        "To check whether everyone understood your instructions",
        "To guess what people were talking about before you arrived"
      ],
      "correct": 1,
      "examples": [
        "The joke fell flat because I hadn't read the room.",
        "Read the room before you make jokes about the score in front of the losing team.",
        "Nora read the room and switched to a lighter topic when everyone went quiet.",
        "He's good at reading the room and knows when the audience needs a break."
      ],
      "spanish": "Captar el ambiente y actuar en consecuencia"
    },
    {
      "id": 2,
      "idiom": "Cut to the chase",
      "question": "What does \"cut to the chase\" mean?",
      "options": [
        "To get to the main point without unnecessary details",
        "To explain each step of a process in order",
        "To bring up a less sensitive topic",
        "To repeat an earlier point in simpler words"
      ],
      "correct": 0,
      "examples": [
        "We only have five minutes, so I'll cut to the chase.",
        "Rosa cut to the chase and asked how much the repairs would cost.",
        "The email cut to the chase by opening with the date of the store's closing.",
        "Can you cut to the chase and tell me whether I got the apartment?"
      ],
      "spanish": "Ir al grano"
    },
    {
      "id": 3,
      "idiom": "Clear the air",
      "question": "What does \"clear the air\" mean?",
      "options": [
        "To share news that others have been waiting for",
        "To stop a discussion before anyone gets upset",
        "To ask someone else to decide who was right",
        "To talk openly about tension or a misunderstanding so people can move past it"
      ],
      "correct": 3,
      "examples": [
        "After arguing about the rent, the roommates sat down to clear the air.",
        "I called Leo to clear the air about the joke I'd made at lunch.",
        "A phone call cleared the air after our awkward exchange in the group chat.",
        "We should clear the air before we work on another project together."
      ],
      "spanish": "Aclarar las cosas"
    },
    {
      "id": 4,
      "idiom": "Give someone a heads-up",
      "question": "What does \"give someone a heads-up\" mean?",
      "options": [
        "To let someone know about something in advance",
        "To ask someone to keep you updated",
        "To give someone approval to go ahead",
        "To ask someone for advice before making a choice"
      ],
      "correct": 0,
      "examples": [
        "Can you give me a heads-up before you bring guests over?",
        "My supervisor gave us a heads-up that the building would close early.",
        "I'll give the neighbors a heads-up about the road work next week.",
        "Thanks for giving me a heads-up about the extra fees before I booked."
      ],
      "spanish": "Avisarle a alguien con antelación"
    },
    {
      "id": 5,
      "idiom": "Rub someone the wrong way",
      "question": "What does \"rub someone the wrong way\" mean?",
      "options": [
        "To embarrass someone by repeating something they said in private",
        "To make someone doubt their own judgment",
        "To irritate someone, often because of the way you act or speak",
        "To put pressure on someone to agree with you"
      ],
      "correct": 2,
      "examples": [
        "His habit of checking his phone while people talk rubs me the wrong way.",
        "Her joke about my accent rubbed me the wrong way.",
        "The new manager rubbed a few people the wrong way by interrupting them.",
        "It rubs my dad the wrong way when people leave their carts in the parking lot."
      ],
      "spanish": "Caerle mal a alguien / Irritar a alguien"
    },
    {
      "id": 6,
      "idiom": "Get a word in edgewise",
      "question": "What does \"get a word in edgewise\" mean?",
      "options": [
        "To express an opinion without taking sides",
        "To manage to speak while others are talking a lot",
        "To ask someone to explain an unfamiliar word",
        "To mention a sensitive subject indirectly"
      ],
      "correct": 1,
      "examples": [
        "Everyone was talking at once, so I couldn't get a word in edgewise.",
        "I barely got a word in edgewise on the call because my brother had so much news.",
        "I finally got a word in edgewise when the host paused to take a sip of water.",
        "Good luck getting a word in edgewise when my cousins start telling stories."
      ],
      "spanish": "Lograr decir algo cuando los demás no paran de hablar"
    },
    {
      "id": 7,
      "idiom": "In a nutshell",
      "question": "What does \"in a nutshell\" mean?",
      "options": [
        "In the exact words someone used",
        "In a way that avoids mentioning a sensitive topic",
        "In the order that events happened",
        "In a few words that capture the main idea"
      ],
      "correct": 3,
      "examples": [
        "In a nutshell, we're moving the event indoors because of the heat.",
        "Can you tell me in a nutshell what the contractor is proposing?",
        "The first paragraph explains the problem in a nutshell.",
        "That's our plan in a nutshell, and I can send you the full schedule if you'd like."
      ],
      "spanish": "En pocas palabras"
    },
    {
      "id": 8,
      "idiom": "On the tip of your tongue",
      "question": "What does \"on the tip of your tongue\" mean?",
      "options": [
        "Something you heard incorrectly",
        "Something you've decided to keep secret",
        "Something you can almost remember, such as a name or word",
        "Something you say without thinking out of habit"
      ],
      "correct": 2,
      "examples": [
        "Her name is on the tip of my tongue.",
        "The answer was on the tip of my tongue when the host moved on to the next question.",
        "The name of that song is on the tip of my tongue, so play the chorus one more time.",
        "Luis snapped his fingers like the word was right on the tip of his tongue."
      ],
      "spanish": "Tener algo en la punta de la lengua"
    },
    {
      "id": 9,
      "idiom": "Set the record straight",
      "question": "What does \"set the record straight\" mean?",
      "options": [
        "To correct a false impression or inaccurate information",
        "To announce a decision for the first time",
        "To admit you were responsible for a mistake",
        "To put events in order so people can follow them"
      ],
      "correct": 0,
      "examples": [
        "Let me set the record straight before this rumor spreads any further.",
        "Nina set the record straight when she confirmed the club was still meeting on Fridays.",
        "The school posted its schedule to set the record straight about the exam dates.",
        "I want to set the record straight about who came up with the idea."
      ],
      "spanish": "Aclarar lo que realmente pasó / Corregir una versión equivocada"
    },
    {
      "id": 10,
      "idiom": "Speak of the devil",
      "question": "What does \"speak of the devil\" mean?",
      "options": [
        "A warning that someone nearby might overhear a conversation",
        "A joking remark when someone you've just been talking about appears or gets in touch",
        "An expression of disbelief when someone tells a surprising story",
        "A way to ask someone to stop criticizing a person who isn't there"
      ],
      "correct": 1,
      "examples": [
        "\"Speak of the devil,\" Maya said as the coworker we'd just mentioned walked in.",
        "\"Speak of the devil,\" I said when my brother called while I was telling a story about him.",
        "We'd just asked where Sam was when he appeared at the door and Rosa said, \"Speak of the devil!\"",
        "\"Speak of the devil,\" Dad said when Nina joined the video call while we were talking about her."
      ],
      "spanish": "Hablando del rey de Roma"
    }
  ],
  "8": [
    {
      "id": 1,
      "idiom": "Get the ball rolling",
      "question": "What does \"get the ball rolling\" mean?",
      "options": [
        "To speed up work that is already underway",
        "To check whether a plan is producing results",
        "To take the first steps to get something started",
        "To hand over a task that has already begun"
      ],
      "correct": 2,
      "examples": [
        "I'll get the ball rolling by emailing everyone a few dates for the meeting.",
        "A donation from a neighbor got the ball rolling on the library fundraiser.",
        "Who wants to get the ball rolling with the first suggestion?",
        "We can get the ball rolling on the move by asking a few companies for quotes."
      ],
      "spanish": "Poner algo en marcha"
    },
    {
      "id": 2,
      "idiom": "Pull your own weight",
      "question": "What does \"pull your own weight\" mean?",
      "options": [
        "To volunteer for the hardest job in a group",
        "To do your fair share of the work",
        "To encourage others to help with a difficult task",
        "To take over because someone else missed a deadline"
      ],
      "correct": 1,
      "examples": [
        "If we're going to share an apartment, everyone needs to pull their own weight with the chores.",
        "Our class project went well because we all pulled our own weight.",
        "I felt like I was finally pulling my own weight in the kitchen once I learned the menu.",
        "Jamal pulls his own weight at the shop, even on busy Saturdays."
      ],
      "spanish": "Hacer la parte que a uno le toca"
    },
    {
      "id": 3,
      "idiom": "Think outside the box",
      "question": "What does \"think outside the box\" mean?",
      "options": [
        "To look for creative solutions beyond the usual approaches",
        "To identify a flaw in someone else's idea",
        "To estimate how much time a plan will take",
        "To follow a process that has worked in the past"
      ],
      "correct": 0,
      "examples": [
        "We had to think outside the box to fit a desk into such a small room.",
        "The students thought outside the box and turned old T-shirts into tote bags.",
        "Our budget is tight, so we're thinking outside the box about where to hold the party.",
        "Maya thinks outside the box when she plans classes with limited supplies."
      ],
      "spanish": "Buscar soluciones poco convencionales"
    },
    {
      "id": 4,
      "idiom": "Drop the ball",
      "question": "What does \"drop the ball\" mean?",
      "options": [
        "To give up a task after hearing negative feedback",
        "To choose the least risky option when the outcome is uncertain",
        "To let someone else make the final decision",
        "To fail to take care of something you were responsible for"
      ],
      "correct": 3,
      "examples": [
        "I dropped the ball and forgot to send the invitations.",
        "The repair shop dropped the ball by ordering the wrong part.",
        "We can't drop the ball on renewing our permit this year.",
        "The client had to call twice because we dropped the ball on following up."
      ],
      "spanish": "Descuidar algo que estaba a tu cargo"
    },
    {
      "id": 5,
      "idiom": "Have a lot on your plate",
      "question": "What does \"have a lot on your plate\" mean?",
      "options": [
        "To have many responsibilities or problems to deal with",
        "To have a larger budget to work with than expected",
        "To have several job offers to choose from",
        "To have a wide range of skills for a particular job"
      ],
      "correct": 0,
      "examples": [
        "I've got a lot on my plate with two exams and a weekend shift.",
        "Do you have a lot on your plate right now, or could you help with the move?",
        "She already had a lot on her plate when her manager asked her to train the new hire.",
        "My parents have a lot on their plate while they're getting the house ready to sell."
      ],
      "spanish": "Tener mucho entre manos / Tener muchas cosas que atender"
    },
    {
      "id": 6,
      "idiom": "Pick up the slack",
      "question": "What does \"pick up the slack\" mean?",
      "options": [
        "To give your own tasks to people who have more time",
        "To do extra work to make up for what others can't or don't do",
        "To improve the quality of work that's already finished",
        "To schedule less work so people have time to rest"
      ],
      "correct": 1,
      "examples": [
        "When two servers called in sick, the rest of the staff picked up the slack.",
        "Can you pick up the slack at the front desk while I train the new receptionist?",
        "Our neighbors picked up the slack by organizing the carpool while we were away.",
        "I've been picking up the slack by answering customer emails while Sam's on vacation."
      ],
      "spanish": "Hacerse cargo del trabajo que otros no alcanzan a hacer"
    },
    {
      "id": 7,
      "idiom": "Call the shots",
      "question": "What does \"call the shots\" mean?",
      "options": [
        "To announce a decision someone else made",
        "To predict how a group will vote",
        "To be the person who makes the decisions",
        "To speak on behalf of people who can't attend"
      ],
      "correct": 2,
      "examples": [
        "Our coach calls the shots when it comes to the lineup.",
        "Who calls the shots on the renovation budget?",
        "When my sister ran the store, she called the shots on hiring.",
        "I like working for myself because I get to call the shots."
      ],
      "spanish": "Llevar la batuta / Tomar las decisiones"
    },
    {
      "id": 8,
      "idiom": "Ahead of the curve",
      "question": "What does \"ahead of the curve\" mean?",
      "options": [
        "More advanced than others in adopting new ideas or responding to change",
        "Certain to earn back the money spent on a new idea",
        "Able to finish a routine task without supervision",
        "Already committed to following a rule exactly as written"
      ],
      "correct": 0,
      "examples": [
        "The library was ahead of the curve in lending e-books.",
        "We want to stay ahead of the curve by training our staff on tools that are just starting to catch on.",
        "That small company was ahead of the curve on reusable packaging.",
        "Our neighborhood was ahead of the curve in setting up a shared composting program."
      ],
      "spanish": "Ir un paso por delante de los demás"
    },
    {
      "id": 9,
      "idiom": "Wear many hats",
      "question": "What does \"wear many hats\" mean?",
      "options": [
        "To train someone for a position they haven't started yet",
        "To take on several different roles or responsibilities",
        "To change jobs often in search of better pay",
        "To share the same job with several other people"
      ],
      "correct": 1,
      "examples": [
        "As the owner of a food truck, I wear many hats, from cook to bookkeeper.",
        "Elena wore many hats at the community theater, handling costumes, lights, and ticket sales.",
        "If you join a small team, expect to wear many hats.",
        "I've worn many hats on this project, including designer and translator."
      ],
      "spanish": "Desempeñar varias funciones"
    },
    {
      "id": 10,
      "idiom": "Think on your feet",
      "question": "What does \"think on your feet\" mean?",
      "options": [
        "To prepare for a difficult conversation by rehearsing it",
        "To get a more experienced person to deal with a problem",
        "To delay an answer until you have more information",
        "To think and respond quickly in an unexpected situation"
      ],
      "correct": 3,
      "examples": [
        "I had to think on my feet when the projector stopped working during my talk.",
        "A good tour guide can think on their feet when a road is unexpectedly closed.",
        "She thought on her feet and turned a tough interview question into a chance to explain her experience.",
        "Working at the front desk taught me to think on my feet when several guests needed help at once."
      ],
      "spanish": "Reaccionar con rapidez e ingenio"
    }
  ],
  "9": [
    {
      "id": 1,
      "idiom": "A change of heart",
      "question": "What does \"a change of heart\" mean?",
      "options": [
        "A sudden burst of confidence about a difficult task",
        "A decision to hide your feelings from someone",
        "A compromise between people who still disagree",
        "A shift in how you feel about something that changes your mind"
      ],
      "correct": 3,
      "examples": [
        "I had a change of heart about selling the bike after one last ride.",
        "Dad had a change of heart about moving when he realized how much he'd miss his neighbors.",
        "The board's change of heart meant the community pool would stay open.",
        "Her change of heart about hosting Thanksgiving surprised us all."
      ],
      "spanish": "Un cambio de parecer"
    },
    {
      "id": 2,
      "idiom": "Sleep on it",
      "question": "What does \"sleep on it\" mean?",
      "options": [
        "To wait until the next day before making a decision",
        "To forget about a problem once someone else has solved it",
        "To make a quick decision so you can stop worrying",
        "To turn down an offer without explaining why"
      ],
      "correct": 0,
      "examples": [
        "I'd like to sleep on it before I accept the offer.",
        "We slept on it and called the landlord back in the morning.",
        "Why don't you sleep on it and text me tomorrow with your decision?",
        "After sleeping on it, Ana decided to keep her current car."
      ],
      "spanish": "Consultarlo con la almohada"
    },
    {
      "id": 3,
      "idiom": "Cross that bridge when you come to it",
      "question": "What does \"cross that bridge when you come to it\" mean?",
      "options": [
        "To solve a problem before anyone else notices it",
        "To deal with a possible problem when it actually arises",
        "To abandon a plan at the first sign of trouble",
        "To let someone else decide how to handle a problem"
      ],
      "correct": 1,
      "examples": [
        "If the hotel cancels our reservation, we'll cross that bridge when we come to it.",
        "When I asked about a backup speaker, Omar said we'd cross that bridge when we came to it.",
        "\"Let's cross that bridge when we get to it,\" Maya said when I asked what she'd do if the kids wanted a dog.",
        "We don't know yet whether we'll need a bigger room, so let's cross that bridge when we come to it."
      ],
      "spanish": "Ocuparse de eso cuando llegue el momento"
    },
    {
      "id": 4,
      "idiom": "Put something on the back burner",
      "question": "What does \"put something on the back burner\" mean?",
      "options": [
        "To ask someone else to take charge of a task",
        "To finish an urgent task ahead of schedule",
        "To give something lower priority for now",
        "To give up on a plan for good"
      ],
      "correct": 2,
      "examples": [
        "I'm putting my travel plans on the back burner until I find a new job.",
        "The committee put the website redesign on the back burner while it planned the annual fundraiser.",
        "We had to put the kitchen remodel on the back burner after our car broke down.",
        "He put his plan to run a marathon on the back burner to focus on recovering from an injury."
      ],
      "spanish": "Dejar algo en segundo plano por ahora"
    },
    {
      "id": 5,
      "idiom": "Go out on a limb",
      "question": "What does \"go out on a limb\" mean?",
      "options": [
        "To take a risk by making a guess or taking a position others may not support",
        "To ask for proof before supporting an idea",
        "To wait to hear what others think before giving your opinion",
        "To change your mind after hearing new evidence"
      ],
      "correct": 0,
      "examples": [
        "I'll go out on a limb and say our train will actually arrive early.",
        "Jordan went out on a limb by recommending a candidate no one else knew.",
        "They went out on a limb and backed the proposal when no one else was willing to support it.",
        "Would you go out on a limb and vouch for someone you've only worked with once?"
      ],
      "spanish": "Arriesgarse a afirmar o defender algo"
    },
    {
      "id": 6,
      "idiom": "Get back on track",
      "question": "What does \"get back on track\" mean?",
      "options": [
        "To start again from the beginning after a failed attempt",
        "To make a stricter set of rules for a group",
        "To finish more quickly than you originally planned",
        "To return to making progress after a setback or interruption"
      ],
      "correct": 3,
      "examples": [
        "A shorter to-do list helped me get back on track after I took a week off.",
        "We're getting back on track now that the replacement parts have arrived.",
        "She got back on track with her training once her ankle healed.",
        "To get back on track with our savings goal, we're cooking at home more often."
      ],
      "spanish": "Retomar el rumbo"
    },
    {
      "id": 7,
      "idiom": "A no-brainer",
      "question": "What does \"a no-brainer\" mean?",
      "options": [
        "A decision that only an expert can make",
        "A very easy decision because the best choice is obvious",
        "A choice made randomly between two equally good options",
        "A decision made under pressure with too little information"
      ],
      "correct": 1,
      "examples": [
        "Taking the free shuttle was a no-brainer once we saw the parking fees.",
        "Given how worn those tires are, replacing them is a no-brainer.",
        "The direct flight costs the same as the one with a layover, so it's a no-brainer.",
        "For me, working from home on Fridays was a no-brainer because it saves me an hour of driving."
      ],
      "spanish": "Una decisión obvia"
    },
    {
      "id": 8,
      "idiom": "Take a step back",
      "question": "What does \"take a step back\" mean?",
      "options": [
        "To pause and look at a situation more objectively",
        "To undo the last change and restore the original version",
        "To ask other people to support your plan",
        "To make a decision before you have all the details"
      ],
      "correct": 0,
      "examples": [
        "Let's take a step back and ask what problem we're actually trying to solve.",
        "I took a step back and realized how much the long commute was affecting my decision.",
        "Taking a step back helped us see why the instructions were confusing for new students.",
        "If you're getting frustrated with the budget, take a step back and look at what you can control."
      ],
      "spanish": "Tomar distancia para ver las cosas con más claridad"
    },
    {
      "id": 9,
      "idiom": "Meet someone halfway",
      "question": "What does \"meet someone halfway\" mean?",
      "options": [
        "To complete part of a task before asking for help",
        "To persuade someone to agree to everything you want",
        "To compromise by agreeing to some of what the other person wants",
        "To keep your opinion to yourself to avoid an argument"
      ],
      "correct": 2,
      "examples": [
        "The landlord met us halfway by letting us move out early if we helped find a new tenant.",
        "Can you meet me halfway and take the morning shift if I cover the evening?",
        "We met them halfway on the price and agreed to pay a little more in exchange for delivery.",
        "I wanted to eat at six and she suggested eight, so we met each other halfway and had dinner at seven."
      ],
      "spanish": "Ceder un poco para llegar a un acuerdo"
    },
    {
      "id": 10,
      "idiom": "Go off without a hitch",
      "question": "What does \"go off without a hitch\" mean?",
      "options": [
        "To end earlier than planned",
        "To happen successfully without any problems",
        "To keep going despite a major interruption",
        "To happen with very little advance planning"
      ],
      "correct": 1,
      "examples": [
        "The outdoor concert went off without a hitch.",
        "We tested the sound system twice so the ceremony would go off without a hitch.",
        "I'm glad your first online workshop went off without a hitch.",
        "With everyone chipping in, the fundraiser should go off without a hitch."
      ],
      "spanish": "Salir sin contratiempos"
    }
  ],
  "10": [
    {
      "id": 1,
      "idiom": "Around the corner",
      "question": "What does \"around the corner\" mean?",
      "options": [
        "Going to happen very soon",
        "Likely to happen again every few months",
        "Expected to be delayed a long time",
        "Already happening without anyone noticing"
      ],
      "correct": 0,
      "examples": [
        "With winter just around the corner, we should check the heater.",
        "The application deadline is right around the corner.",
        "It feels like summer just started, and the first day of school is already around the corner.",
        "My lease is almost up, so moving day is just around the corner."
      ],
      "spanish": "Estar a la vuelta de la esquina"
    },
    {
      "id": 2,
      "idiom": "Foot the bill",
      "question": "What does \"foot the bill\" mean?",
      "options": [
        "To calculate the total cost of something",
        "To charge someone for a service you provided",
        "To be the one who pays for something",
        "To ask others to split a cost with you"
      ],
      "correct": 2,
      "examples": [
        "Our employer footed the bill for the training course.",
        "Who'll foot the bill for the damage to the fence?",
        "Grandma offered to foot the bill for our dinner.",
        "The school is footing the bill for tickets so every student can go on the trip."
      ],
      "spanish": "Correr con los gastos"
    },
    {
      "id": 3,
      "idiom": "On the dot",
      "question": "What does \"on the dot\" mean?",
      "options": [
        "Earlier than anyone had expected",
        "At precisely the stated time",
        "So late that everyone has already left",
        "At approximately the time that was arranged"
      ],
      "correct": 1,
      "examples": [
        "The bus left at 7:30 on the dot.",
        "Our sitter always arrives at six on the dot.",
        "The store opens at nine on the dot, even on Saturdays.",
        "The call was set for noon, and Mira joined right on the dot."
      ],
      "spanish": "En punto"
    },
    {
      "id": 4,
      "idiom": "On the house",
      "question": "What does \"on the house\" mean?",
      "options": [
        "Provided free of charge by the business serving you",
        "Offered at a lower price during certain hours",
        "Paid for by another customer",
        "Available only to customers who made a reservation"
      ],
      "correct": 0,
      "examples": [
        "Our server brought us dessert on the house for my birthday.",
        "The hotel's coffee is on the house every morning.",
        "After the long wait, the manager said our appetizers were on the house.",
        "The barber told me the beard trim was on the house."
      ],
      "spanish": "Por cuenta de la casa"
    },
    {
      "id": 5,
      "idiom": "Buy some time",
      "question": "What does \"buy some time\" mean?",
      "options": [
        "To pay more for faster service",
        "To estimate how long a job will take",
        "To finish early by skipping part of a task",
        "To delay something so there is more time to act or decide"
      ],
      "correct": 3,
      "examples": [
        "Asking for an extension bought me some time to check the figures.",
        "The crew covered the roof with a tarp to buy some time until the rain stopped.",
        "We bought some time to review the contract by moving the vote to Friday.",
        "I asked another question to buy some time while I thought of an answer."
      ],
      "spanish": "Ganar tiempo"
    },
    {
      "id": 6,
      "idiom": "Money down the drain",
      "question": "What does \"money down the drain\" mean?",
      "options": [
        "Money you expect to get back after a short wait",
        "Money wasted on something that brings no benefit",
        "Money spent on a necessary repair that solved a problem",
        "Money saved by waiting until something goes on sale"
      ],
      "correct": 1,
      "examples": [
        "Paying for an app I never use is money down the drain.",
        "Buying another charger before checking whether mine works might be money down the drain.",
        "That repair was money down the drain because the leak came back the next day.",
        "If the show is canceled and we can't get a refund, those tickets will be money down the drain."
      ],
      "spanish": "Dinero tirado a la basura"
    },
    {
      "id": 7,
      "idiom": "Time flies",
      "question": "What does \"time flies\" mean?",
      "options": [
        "A deadline is likely to change",
        "A wait feels much longer than expected",
        "Time seems to pass very quickly",
        "There is plenty of time to finish"
      ],
      "correct": 2,
      "examples": [
        "Time flies when you're catching up with an old friend.",
        "Time flew while we were putting together the photo album.",
        "At my daughter's graduation, all I could think was how time flies.",
        "Even on a slow train, time flies when you've got a good book."
      ],
      "spanish": "El tiempo vuela"
    },
    {
      "id": 8,
      "idiom": "A nest egg",
      "question": "What does \"a nest egg\" mean?",
      "options": [
        "Money borrowed for a large purchase",
        "Money saved to use in the future, often for retirement",
        "Money set aside to pay this month's routine bills",
        "Extra pay received for working overtime"
      ],
      "correct": 1,
      "examples": [
        "My parents spent years building a nest egg for retirement.",
        "I put part of every paycheck into a savings account to build a nest egg.",
        "She had a small nest egg to fall back on when the shop closed.",
        "Their nest egg allowed them to take a few months off before starting their own business."
      ],
      "spanish": "Un colchón de ahorros / Un fondo para el futuro"
    },
    {
      "id": 9,
      "idiom": "In the long run",
      "question": "What does \"in the long run\" mean?",
      "options": [
        "Over time, when the lasting effects become clear",
        "At the start of a project that will take a long time",
        "At regular intervals while something is happening",
        "At the last possible moment before a deadline"
      ],
      "correct": 0,
      "examples": [
        "A well-made pair of boots can save you money in the long run.",
        "In the long run, a shorter commute might make that job worth taking.",
        "Backing up your photos regularly can save you a lot of trouble in the long run.",
        "Learning to cook a few simple meals will make life easier in the long run."
      ],
      "spanish": "A la larga"
    },
    {
      "id": 10,
      "idiom": "Pinch pennies",
      "question": "What does \"pinch pennies\" mean?",
      "options": [
        "To borrow small amounts from friends",
        "To count your change before paying",
        "To set aside a fixed amount of money each month",
        "To spend as little money as possible"
      ],
      "correct": 3,
      "examples": [
        "We had to pinch pennies after the rent went up.",
        "She's been pinching pennies by packing lunch instead of buying it at work.",
        "My grandparents pinched pennies for years to afford a house.",
        "I don't mind pinching pennies on groceries if it helps me pay for the trip."
      ],
      "spanish": "Ahorrar hasta el último centavo"
    }
  ]
};

function preventCaching(res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('Vary', 'Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function createIdiomsHandler({ supabase }) {
  return async (req, res) => {
    preventCaching(res);
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    const authorization = req.headers?.authorization;
    const token = typeof authorization === 'string' ? authorization.match(/^Bearer ([^\s]+)$/i)?.[1] : null;
    if (!token) return res.status(401).json({ error: 'Please sign in to access Idioms Lessons.' });

    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user?.id) {
        return res.status(error?.status >= 500 ? 503 : 401).json({ error: 'Your account could not be verified. Please sign in again.' });
      }
      const { data: profile, error: profileError } = await supabase
        .from('profiles').select('tier,is_admin').eq('id', data.user.id).maybeSingle();
      if (profileError) return res.status(503).json({ error: 'Access could not be checked. Please try again.' });

      // Stripe's existing webhook/confirm-payment flow maintains profiles.tier.
      // Reuse the platform's full-access tiers, including staff/student grants.
      const tier = profile?.is_admin === true ? 'admin' : profile?.tier;
      const plusAccess = hasFullAccessTier(tier);
      const rawId = req.query?.lesson;
      if (rawId === undefined) {
        return res.status(200).json({ userId: data.user.id, plusAccess, lessons: IDIOM_LESSONS });
      }
      if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
        return res.status(400).json({ error: 'Invalid lesson.' });
      }
      const lesson = IDIOM_LESSONS.find(item => item.id === Number(rawId));
      if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
      if (lesson.access === 'premium' && !plusAccess) {
        return res.status(403).json({ userId: data.user.id, plusAccess, error: 'Lessons 2 and beyond are included with ePeak+.' });
      }
      const items = IDIOM_LESSON_CONTENT[lesson.id];
      if (!lesson.published || !items) {
        return res.status(404).json({ userId: data.user.id, plusAccess, code: 'COMING_SOON', error: 'This lesson is coming soon.' });
      }
      return res.status(200).json({ userId: data.user.id, plusAccess, lesson, items });
    } catch {
      return res.status(503).json({ error: 'Access could not be checked. Please try again.' });
    }
  };
}

const configuredHandler = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createIdiomsHandler({
      supabase: createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    })
  : null;

export default async function handler(req, res) {
  if (!configuredHandler) {
    preventCaching(res);
    return res.status(503).json({ error: 'Idioms Lessons access is not configured. Please try again later.' });
  }
  return configuredHandler(req, res);
}
