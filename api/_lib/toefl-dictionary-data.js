// Server-only vocabulary. Never import this module from a browser entry point.
// Vercel excludes api/** from static output and /_ paths from API entrypoints.
// The API handler bundles this imported module server-side.
// Append future sets here; IDs stay stable and the UI derives its count and order.
// Levels refer to the meaning and part of speech taught in each entry. Use the
// American Oxford 3000/5000 first, then the CEFR-J Wordlist 1.5 and Octanove
// Vocabulary Profile C1/C2 1.0. Use an editorial estimate where coverage differs
// or where the entry's meaning is missing from the references.
// https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000
// https://github.com/openlanguageprofiles/olp-en-cefrj
/**
 * @typedef {Object} DictionaryEntry
 * @property {string} id
 * @property {string} word
 * @property {'noun'|'verb'|'adjective'|'adverb'} partOfSpeech
 * @property {'A1'|'A2'|'B1'|'B2'|'C1'|'C2'} cefrLevel
 * @property {string} definition
 * @property {string} spanish Spanish equivalents matching the definition and part of speech.
 * @property {[string, string]} examples
 * @property {string[]} collocations
 * @property {string} [audioPath] Optional private Storage path for this pronunciation.
 */

/** @type {DictionaryEntry[]} */
export const TOEFL_DICTIONARY = [
  {
    "id": "set-1-analyze",
    "word": "Analyze",
    "partOfSpeech": "verb",
    "cefrLevel": "A2",
    "definition": "To examine something carefully in order to understand its parts, causes or meaning.",
    "spanish": "analizar",
    "examples": [
      "Researchers analyzed soil samples to identify possible contaminants.",
      "Students must analyze how the author supports the main argument."
    ],
    "collocations": [
      "analyze data",
      "analyze results",
      "analyze a problem"
    ]
  },
  {
    "id": "set-1-assess",
    "word": "Assess",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To evaluate the quality, importance, effect or condition of something.",
    "spanish": "evaluar; valorar",
    "examples": [
      "The committee assessed the long-term costs of the proposal.",
      "The study aims to assess how noise affects students' concentration."
    ],
    "collocations": [
      "assess the impact",
      "assess the risk",
      "assess performance"
    ]
  },
  {
    "id": "set-1-assume",
    "word": "Assume",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To accept something as true without having definite proof.",
    "spanish": "suponer",
    "examples": [
      "The researchers initially assumed that all participants had internet access.",
      "We should not assume that a correlation proves causation."
    ],
    "collocations": [
      "assume that",
      "generally assume",
      "assume without evidence"
    ]
  },
  {
    "id": "set-1-benefit",
    "word": "Benefit",
    "partOfSpeech": "noun",
    "cefrLevel": "A2",
    "definition": "A positive effect or advantage that something provides.",
    "spanish": "beneficio; ventaja",
    "examples": [
      "One benefit of online courses is that students can review recorded lectures.",
      "The new policy could provide long-term benefits to rural communities."
    ],
    "collocations": [
      "economic benefits",
      "long-term benefits",
      "a major benefit"
    ]
  },
  {
    "id": "set-1-coherent",
    "word": "Coherent",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Logical, consistent and easy to understand.",
    "spanish": "coherente",
    "examples": [
      "The speaker presented a coherent explanation of the research findings.",
      "A strong academic essay needs a coherent argument from beginning to end."
    ],
    "collocations": [
      "coherent argument",
      "coherent explanation",
      "coherent structure"
    ]
  },
  {
    "id": "set-1-compile",
    "word": "Compile",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To collect information from different sources and arrange it in an organized form.",
    "spanish": "recopilar",
    "examples": [
      "The research team compiled survey responses into a single report.",
      "Students compiled a list of references before writing their papers."
    ],
    "collocations": [
      "compile data",
      "compile a report",
      "compile a list"
    ]
  },
  {
    "id": "set-1-comprehensive",
    "word": "Comprehensive",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Including all or nearly all the important details or aspects of something.",
    "spanish": "exhaustivo; integral",
    "examples": [
      "The textbook provides a comprehensive overview of environmental policy.",
      "A comprehensive analysis must consider both costs and benefits."
    ],
    "collocations": [
      "comprehensive review",
      "comprehensive analysis",
      "comprehensive overview"
    ]
  },
  {
    "id": "set-1-consequently",
    "word": "Consequently",
    "partOfSpeech": "adverb",
    "cefrLevel": "B2",
    "definition": "As a result of something that happened previously.",
    "spanish": "en consecuencia; por lo tanto",
    "examples": [
      "The region received very little rainfall; consequently, crop yields decreased.",
      "The sample size was small. Consequently, the findings should be interpreted cautiously."
    ],
    "collocations": []
  },
  {
    "id": "set-1-considerable",
    "word": "Considerable",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Large or important in amount, size or degree.",
    "spanish": "considerable; importante",
    "examples": [
      "The renovation of the historic building required a considerable investment.",
      "There is considerable evidence that sleep influences memory."
    ],
    "collocations": [
      "considerable effort",
      "considerable evidence",
      "considerable amount"
    ]
  },
  {
    "id": "set-1-contribute",
    "word": "Contribute",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To be one of the causes of something or help produce a particular result.",
    "spanish": "contribuir; aportar",
    "examples": [
      "Agricultural activities can contribute to water pollution.",
      "Several economic factors contributed to the decline in university enrollment."
    ],
    "collocations": [
      "contribute to a problem",
      "contribute to growth",
      "contribute to a decline"
    ]
  },
  {
    "id": "set-1-crucial",
    "word": "Crucial",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Extremely important or necessary for something to succeed or happen.",
    "spanish": "crucial; decisivo",
    "examples": [
      "Access to clean water is crucial for maintaining public health.",
      "The final experiment played a crucial role in confirming the hypothesis."
    ],
    "collocations": [
      "crucial role",
      "crucial factor",
      "crucial for success"
    ]
  },
  {
    "id": "set-1-decline",
    "word": "Decline",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To decrease in amount, number, quality or strength.",
    "spanish": "disminuir; decaer",
    "examples": [
      "The number of visitors declined during the winter months.",
      "Air quality declined as traffic increased in the city."
    ],
    "collocations": [
      "decline sharply",
      "decline gradually",
      "decline over time"
    ]
  },
  {
    "id": "set-1-demonstrate",
    "word": "Demonstrate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To show clearly that something is true or how something works.",
    "spanish": "demostrar",
    "examples": [
      "The results demonstrate that regular practice improves information retention.",
      "The instructor demonstrated how the device measures temperature."
    ],
    "collocations": [
      "demonstrate a relationship",
      "demonstrate that",
      "clearly demonstrate"
    ]
  },
  {
    "id": "set-1-derive",
    "word": "Derive",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To obtain or develop something from a particular source.",
    "spanish": "obtener; derivar de",
    "examples": [
      "Many medicines are derived from compounds found in plants.",
      "Researchers derived their conclusions from several independent studies."
    ],
    "collocations": [
      "derive from",
      "derive information from",
      "derive conclusions from"
    ]
  },
  {
    "id": "set-1-diverse",
    "word": "Diverse",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Including people, ideas or things of many different types.",
    "spanish": "diverso; variado",
    "examples": [
      "The university attracts students from diverse cultural backgrounds.",
      "Growing a diverse range of crops can make farms more resilient."
    ],
    "collocations": [
      "diverse backgrounds",
      "diverse perspectives",
      "diverse range of"
    ]
  },
  {
    "id": "set-1-emphasize",
    "word": "Emphasize",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To give special importance or attention to something.",
    "spanish": "enfatizar; destacar",
    "examples": [
      "The professor emphasized the need to cite reliable sources.",
      "The report emphasizes the importance of reducing industrial waste."
    ],
    "collocations": [
      "emphasize the importance of",
      "strongly emphasize",
      "emphasize the need for"
    ]
  },
  {
    "id": "set-1-empirical",
    "word": "Empirical",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Based on observation, experience or experiments rather than theory alone.",
    "spanish": "empírico",
    "examples": [
      "The theory gained support from empirical evidence.",
      "Scientists collected empirical data during the field study."
    ],
    "collocations": [
      "empirical evidence",
      "empirical research",
      "empirical data"
    ]
  },
  {
    "id": "set-1-enhance",
    "word": "Enhance",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To improve or increase the quality, value or effectiveness of something.",
    "spanish": "mejorar; potenciar",
    "examples": [
      "Interactive exercises can enhance students' understanding of complex concepts.",
      "The city planted more trees to enhance the quality of the urban environment."
    ],
    "collocations": [
      "enhance understanding",
      "enhance performance",
      "enhance quality"
    ]
  },
  {
    "id": "set-1-establish",
    "word": "Establish",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To create or introduce something that is intended to last or function regularly.",
    "spanish": "establecer; crear",
    "examples": [
      "The research team established a protocol for collecting samples.",
      "The university established a new program in environmental studies."
    ],
    "collocations": [
      "establish a framework",
      "establish a system",
      "establish a program"
    ]
  },
  {
    "id": "set-1-evident",
    "word": "Evident",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Clear or easily recognized from the available information or evidence.",
    "spanish": "evidente; claro",
    "examples": [
      "The effects of coastal erosion were evident along the shoreline.",
      "It became evident that the original population estimate was too low."
    ],
    "collocations": [
      "become evident",
      "clearly evident",
      "evident from the data"
    ]
  },
  {
    "id": "set-1-fluctuate",
    "word": "Fluctuate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To rise and fall or change irregularly over time.",
    "spanish": "fluctuar; oscilar",
    "examples": [
      "Energy prices fluctuate throughout the year.",
      "The river's water level fluctuated after several days of heavy rain."
    ],
    "collocations": [
      "fluctuate widely",
      "fluctuate over time",
      "fluctuate between"
    ]
  },
  {
    "id": "set-1-furthermore",
    "word": "Furthermore",
    "partOfSpeech": "adverb",
    "cefrLevel": "B2",
    "definition": "In addition to what has already been said; used to introduce another supporting point.",
    "spanish": "además; es más",
    "examples": [
      "The device is inexpensive. Furthermore, it requires very little maintenance.",
      "The proposal would reduce waste; furthermore, it could lower operating costs."
    ],
    "collocations": []
  },
  {
    "id": "set-1-generate",
    "word": "Generate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To produce, create or cause something to exist.",
    "spanish": "generar; producir",
    "examples": [
      "The new wind farm generates electricity for nearby communities.",
      "The findings generated interest among researchers in several different fields."
    ],
    "collocations": [
      "generate electricity",
      "generate revenue",
      "generate interest"
    ]
  },
  {
    "id": "set-1-hypothesis",
    "word": "Hypothesis",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "A proposed explanation for something that can be tested through observation or experimentation.",
    "spanish": "hipótesis",
    "examples": [
      "The scientist developed a hypothesis about why the insects migrated.",
      "The experiment was designed to test the hypothesis."
    ],
    "collocations": [
      "formulate a hypothesis",
      "test a hypothesis",
      "support a hypothesis"
    ]
  },
  {
    "id": "set-1-indicate",
    "word": "Indicate",
    "partOfSpeech": "verb",
    "cefrLevel": "B1",
    "definition": "To show, suggest or provide evidence that something is true or exists.",
    "spanish": "indicar; señalar",
    "examples": [
      "The survey results indicate that students prefer shorter lectures.",
      "A rise in sea level may indicate changes in the global climate."
    ],
    "collocations": [
      "indicate that",
      "strongly indicate",
      "indicate a trend"
    ]
  },
  {
    "id": "set-1-interpret",
    "word": "Interpret",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To explain or understand the meaning of information, events or results.",
    "spanish": "interpretar",
    "examples": [
      "The class learned how to interpret graphs and statistical tables.",
      "Researchers interpreted the results in light of earlier studies."
    ],
    "collocations": [
      "interpret data",
      "interpret results",
      "interpret findings"
    ]
  },
  {
    "id": "set-1-justify",
    "word": "Justify",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To provide convincing reasons or evidence showing that something is reasonable or acceptable.",
    "spanish": "justificar",
    "examples": [
      "The company must justify the additional expense before the project can continue.",
      "The available evidence did not justify changing the original conclusion."
    ],
    "collocations": [
      "justify a decision",
      "justify the cost",
      "justify a claim"
    ]
  },
  {
    "id": "set-1-maintain",
    "word": "Maintain",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To keep something in a particular condition or at a particular level.",
    "spanish": "mantener",
    "examples": [
      "Libraries must maintain accurate digital records.",
      "The device can maintain a constant temperature for several hours."
    ],
    "collocations": [
      "maintain standards",
      "maintain a balance",
      "maintain a constant temperature"
    ]
  },
  {
    "id": "set-1-significant",
    "word": "Significant",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Important or large enough to be noticed or have an effect.",
    "spanish": "significativo; importante",
    "examples": [
      "The study found a significant difference between the two groups.",
      "Climate change poses a significant challenge to coastal communities."
    ],
    "collocations": [
      "significant impact",
      "significant difference",
      "significant increase"
    ]
  },
  {
    "id": "set-1-undergo",
    "word": "Undergo",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To experience a process, change or event, especially one that has a noticeable effect.",
    "spanish": "experimentar; pasar por",
    "examples": [
      "The region underwent rapid industrial development during the twentieth century.",
      "The samples underwent additional testing before the results were published."
    ],
    "collocations": [
      "undergo a transformation",
      "undergo testing",
      "undergo a change"
    ]
  },
  {
    "id": "set-2-allocate",
    "word": "Allocate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To distribute or assign resources, money, time or responsibilities for a particular purpose.",
    "spanish": "asignar; distribuir",
    "examples": [
      "The university allocated additional funding to scientific research.",
      "Governments must decide how to allocate limited resources among public services."
    ],
    "collocations": [
      "allocate resources",
      "allocate funding",
      "allocate time"
    ]
  },
  {
    "id": "set-2-ambiguous",
    "word": "Ambiguous",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Having more than one possible meaning or interpretation; not clear or definite.",
    "spanish": "ambiguo",
    "examples": [
      "The instructions were ambiguous, causing several students to misunderstand the assignment.",
      "The researchers could not draw a firm conclusion because the results were ambiguous."
    ],
    "collocations": [
      "ambiguous language",
      "ambiguous statement",
      "ambiguous results"
    ]
  },
  {
    "id": "set-2-attribute",
    "word": "Attribute",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To explain something as being caused by a particular person, factor or situation.",
    "spanish": "atribuir",
    "examples": [
      "Scientists attribute the increase in global temperatures primarily to human activities.",
      "The professor attributed the improvement in test scores to changes in teaching methods."
    ],
    "collocations": [
      "attribute success to",
      "attribute the increase to",
      "attribute differences to"
    ]
  },
  {
    "id": "set-2-bias",
    "word": "Bias",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "An unfair preference or tendency that influences judgment, decisions or the interpretation of information.",
    "spanish": "sesgo; parcialidad",
    "examples": [
      "Researchers must consider possible bias when designing surveys.",
      "The study showed evidence of selection bias because the participants did not represent the wider population."
    ],
    "collocations": [
      "selection bias",
      "confirmation bias",
      "cultural bias"
    ]
  },
  {
    "id": "set-2-capacity",
    "word": "Capacity",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "The maximum amount something can contain, produce or handle, or the ability to do something.",
    "spanish": "capacidad",
    "examples": [
      "The factory increased its production capacity by installing new equipment.",
      "Scientists are studying the human brain's capacity to process complex information."
    ],
    "collocations": [
      "production capacity",
      "storage capacity",
      "capacity to learn"
    ]
  },
  {
    "id": "set-2-constraint",
    "word": "Constraint",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "Something that limits what can be done or restricts the choices available.",
    "spanish": "restricción; limitación",
    "examples": [
      "Budget constraints prevented the university from expanding its laboratory facilities.",
      "The experiment had to be completed within strict time constraints."
    ],
    "collocations": [
      "budget constraints",
      "time constraints",
      "environmental constraints"
    ]
  },
  {
    "id": "set-2-contradict",
    "word": "Contradict",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To state or show the opposite of something, making it impossible for both claims to be true in the same sense.",
    "spanish": "contradecir",
    "examples": [
      "The new archaeological evidence contradicts earlier theories about the settlement.",
      "The results of the second experiment directly contradicted the original findings."
    ],
    "collocations": [
      "contradict the evidence",
      "contradict previous findings",
      "directly contradict"
    ]
  },
  {
    "id": "set-2-correlate",
    "word": "Correlate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To have a relationship in which two or more things tend to change together.",
    "spanish": "correlacionar; relacionarse",
    "examples": [
      "The researchers found that exercise frequency correlated with improved sleep quality.",
      "Higher levels of air pollution often correlate with an increased risk of respiratory problems."
    ],
    "collocations": [
      "correlate with",
      "strongly correlate with",
      "positively correlate with"
    ]
  },
  {
    "id": "set-2-diminish",
    "word": "Diminish",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To become smaller, weaker or less important, or to make something decrease in these ways.",
    "spanish": "disminuir; reducir",
    "examples": [
      "The effectiveness of the treatment diminished over time.",
      "Limited access to education can diminish employment opportunities."
    ],
    "collocations": [
      "diminish over time",
      "diminish the impact",
      "gradually diminish"
    ]
  },
  {
    "id": "set-2-distinguish",
    "word": "Distinguish",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To recognise or explain the differences between people, things, ideas or situations.",
    "spanish": "distinguir; diferenciar",
    "examples": [
      "Students must learn to distinguish between reliable and unreliable sources.",
      "The researcher used genetic evidence to distinguish the two species."
    ],
    "collocations": [
      "distinguish between",
      "clearly distinguish",
      "distinguish one from another"
    ]
  },
  {
    "id": "set-2-emerge",
    "word": "Emerge",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To appear, develop or become known, especially after being hidden or previously unknown.",
    "spanish": "surgir; emerger",
    "examples": [
      "New technologies emerged during the Industrial Revolution.",
      "A clear pattern emerged after the researchers analysed the survey responses."
    ],
    "collocations": [
      "emerge from",
      "new patterns emerge",
      "emerge as a leader"
    ]
  },
  {
    "id": "set-2-facilitate",
    "word": "Facilitate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To make a process, activity or action easier or more likely to succeed.",
    "spanish": "facilitar",
    "examples": [
      "Digital platforms facilitate communication between students and instructors.",
      "The new transportation system was designed to facilitate the movement of goods."
    ],
    "collocations": [
      "facilitate learning",
      "facilitate communication",
      "facilitate the process"
    ]
  },
  {
    "id": "set-2-inhibit",
    "word": "Inhibit",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To prevent, slow down or restrict a process, activity or development.",
    "spanish": "inhibir; frenar",
    "examples": [
      "Extremely low temperatures can inhibit the growth of certain bacteria.",
      "A lack of financial resources may inhibit technological innovation."
    ],
    "collocations": [
      "inhibit growth",
      "inhibit development",
      "inhibit the process"
    ]
  },
  {
    "id": "set-2-inevitable",
    "word": "Inevitable",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Certain to happen or impossible to avoid.",
    "spanish": "inevitable",
    "examples": [
      "Some scientists argue that technological change is an inevitable part of economic development.",
      "Without adequate conservation efforts, the loss of certain habitats may become inevitable."
    ],
    "collocations": [
      "inevitable consequence",
      "inevitable outcome",
      "almost inevitable"
    ]
  },
  {
    "id": "set-2-prevalent",
    "word": "Prevalent",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Common or frequently found within a particular group, area or period.",
    "spanish": "frecuente; común",
    "examples": [
      "The disease is more prevalent in regions with limited access to clean water.",
      "Renewable energy technologies have become increasingly prevalent in modern cities."
    ],
    "collocations": [
      "highly prevalent",
      "prevalent among",
      "more prevalent"
    ]
  },
  {
    "id": "set-2-retain",
    "word": "Retain",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To keep, preserve or continue to possess something.",
    "spanish": "retener; conservar",
    "examples": [
      "Students are more likely to retain information when they review it regularly.",
      "Certain types of soil can retain moisture for extended periods."
    ],
    "collocations": [
      "retain information",
      "retain moisture",
      "retain control"
    ]
  },
  {
    "id": "set-2-subsequent",
    "word": "Subsequent",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Happening or occurring after something else, especially as part of a sequence.",
    "spanish": "posterior; subsiguiente",
    "examples": [
      "Subsequent research confirmed several of the original study's findings.",
      "The discovery influenced the work of subsequent generations of scientists."
    ],
    "collocations": [
      "subsequent research",
      "subsequent generations",
      "subsequent events"
    ]
  },
  {
    "id": "set-2-sustain",
    "word": "Sustain",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To maintain or support something so that it can continue over time.",
    "spanish": "sostener; mantener",
    "examples": [
      "The region must develop new strategies to sustain economic growth.",
      "Healthy ecosystems depend on sufficient resources to sustain diverse populations."
    ],
    "collocations": [
      "sustain growth",
      "sustain an ecosystem",
      "sustain attention"
    ]
  },
  {
    "id": "set-2-valid",
    "word": "Valid",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Based on sound reasoning, evidence or accepted principles; reasonable or logically acceptable.",
    "spanish": "válido; fundamentado",
    "examples": [
      "The researcher questioned whether the conclusions were valid given the small sample size.",
      "A scientific argument must be supported by valid evidence and logical reasoning."
    ],
    "collocations": [
      "valid argument",
      "valid conclusion",
      "valid reason"
    ]
  },
  {
    "id": "set-2-widespread",
    "word": "Widespread",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Existing, occurring or affecting many people or places over a large area.",
    "spanish": "generalizado; extendido",
    "examples": [
      "The invention of the printing press contributed to the widespread distribution of written information.",
      "The severe drought caused widespread damage to agricultural regions."
    ],
    "collocations": [
      "widespread adoption",
      "widespread concern",
      "widespread damage"
    ]
  },
  {
    "id": "set-3-abundant",
    "word": "Abundant",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Existing or available in large quantities; more than enough.",
    "spanish": "abundante",
    "examples": [
      "The tropical rainforest provides abundant resources for a wide variety of plant and animal species.",
      "Archaeologists discovered abundant evidence of trade between the ancient civilizations."
    ],
    "collocations": [
      "abundant resources",
      "abundant evidence",
      "abundant supply"
    ]
  },
  {
    "id": "set-3-adapt",
    "word": "Adapt",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To change or adjust in order to function successfully in new or different conditions.",
    "spanish": "adaptar; adaptarse",
    "examples": [
      "Many animal species have adapted to survive in extremely cold environments.",
      "Universities must adapt their teaching methods to meet the needs of modern students."
    ],
    "collocations": [
      "adapt to change",
      "adapt to new conditions",
      "adapt quickly"
    ]
  },
  {
    "id": "set-3-advocate",
    "word": "Advocate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To publicly support or recommend a particular idea, policy or course of action.",
    "spanish": "defender; propugnar",
    "examples": [
      "Environmental organizations advocate stricter regulations on industrial pollution.",
      "Many education specialists advocate increasing access to early childhood education."
    ],
    "collocations": [
      "strongly advocate",
      "advocate for change",
      "advocate the use of"
    ]
  },
  {
    "id": "set-3-aggregate",
    "word": "Aggregate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To collect and combine separate pieces of information or individual amounts into a single total or group.",
    "spanish": "agrupar; agregar",
    "examples": [
      "The researchers aggregated data from several universities to identify national trends.",
      "The software aggregates individual responses into a comprehensive statistical report."
    ],
    "collocations": [
      "aggregate data",
      "aggregate results",
      "aggregate information"
    ]
  },
  {
    "id": "set-3-arbitrary",
    "word": "Arbitrary",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Based on personal choice, chance or convenience rather than a clear reason, rule or consistent system.",
    "spanish": "arbitrario",
    "examples": [
      "The researchers avoided using arbitrary criteria when selecting participants for the experiment.",
      "The boundaries between some historical territories were established through arbitrary political decisions."
    ],
    "collocations": [
      "arbitrary decision",
      "arbitrary distinction",
      "arbitrary criteria"
    ]
  },
  {
    "id": "set-3-cease",
    "word": "Cease",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To stop happening or to bring an activity or process to an end.",
    "spanish": "cesar; dejar de",
    "examples": [
      "The factory was ordered to cease operations until it complied with environmental regulations.",
      "Several traditional agricultural practices ceased to exist after the introduction of modern machinery."
    ],
    "collocations": [
      "cease operations",
      "cease production",
      "cease to exist"
    ]
  },
  {
    "id": "set-3-constitute",
    "word": "Constitute",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To form or make up something, or to be considered a particular thing.",
    "spanish": "constituir; conformar",
    "examples": [
      "International students constitute approximately twenty percent of the university's population.",
      "The destruction of natural habitats constitutes a serious threat to biodiversity."
    ],
    "collocations": [
      "constitute a threat",
      "constitute a significant proportion",
      "constitute a major part"
    ]
  },
  {
    "id": "set-3-detect",
    "word": "Detect",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To discover or notice something, especially something that is difficult to see or recognise.",
    "spanish": "detectar",
    "examples": [
      "Scientists developed a new instrument capable of detecting extremely small changes in temperature.",
      "The research team detected traces of harmful chemicals in the water samples."
    ],
    "collocations": [
      "detect changes",
      "detect the presence of",
      "detect abnormalities"
    ]
  },
  {
    "id": "set-3-deviate",
    "word": "Deviate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To move away from an expected direction, established standard or usual pattern.",
    "spanish": "desviarse",
    "examples": [
      "The experimental results deviated significantly from the researchers' original predictions.",
      "Some migratory birds deviate from their usual routes when weather conditions change."
    ],
    "collocations": [
      "deviate from the norm",
      "deviate significantly",
      "deviate from the original plan"
    ]
  },
  {
    "id": "set-3-elaborate",
    "word": "Elaborate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To explain or describe something in greater detail.",
    "spanish": "explicar en detalle; ampliar",
    "examples": [
      "The professor asked the student to elaborate on her argument during the discussion.",
      "The researcher elaborated on the methodology used to collect the data."
    ],
    "collocations": [
      "elaborate on",
      "elaborate further",
      "elaborate on an idea"
    ]
  },
  {
    "id": "set-3-exclude",
    "word": "Exclude",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To deliberately leave someone or something out of a group, activity or consideration.",
    "spanish": "excluir",
    "examples": [
      "The study excluded participants who had previously received the experimental treatment.",
      "Researchers cannot exclude the possibility that external factors influenced the results."
    ],
    "collocations": [
      "exclude from",
      "exclude the possibility",
      "deliberately exclude"
    ]
  },
  {
    "id": "set-3-infer",
    "word": "Infer",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To reach a conclusion based on available evidence or information rather than direct statements.",
    "spanish": "inferir; deducir",
    "examples": [
      "From the fossil evidence, scientists inferred that the region once had a much warmer climate.",
      "Readers can infer the author's attitude from the language used throughout the passage."
    ],
    "collocations": [
      "infer from evidence",
      "reasonably infer",
      "infer that"
    ]
  },
  {
    "id": "set-3-integrate",
    "word": "Integrate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To combine separate elements into a unified system or make something part of a larger whole.",
    "spanish": "integrar",
    "examples": [
      "The university plans to integrate artificial intelligence tools into its academic programs.",
      "The new transportation network integrates buses, trains and bicycle routes into a single system."
    ],
    "collocations": [
      "integrate into",
      "integrate technology",
      "integrate different systems"
    ]
  },
  {
    "id": "set-3-modify",
    "word": "Modify",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To make partial changes to something, usually to improve it or make it more suitable for a particular purpose.",
    "spanish": "modificar",
    "examples": [
      "The engineers modified the original design to improve energy efficiency.",
      "Scientists may need to modify their hypothesis when new evidence becomes available."
    ],
    "collocations": [
      "modify a design",
      "modify behavior",
      "slightly modify"
    ]
  },
  {
    "id": "set-3-persist",
    "word": "Persist",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To continue to exist or happen, often despite difficulties or attempts to stop it.",
    "spanish": "persistir; perdurar",
    "examples": [
      "Economic inequality has persisted in the region despite decades of development.",
      "Some pollutants can persist in the environment for hundreds of years."
    ],
    "collocations": [
      "persist over time",
      "persist despite",
      "problems persist"
    ]
  },
  {
    "id": "set-3-proportion",
    "word": "Proportion",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "A part or share of a whole, especially when compared with the total amount.",
    "spanish": "proporción",
    "examples": [
      "A large proportion of the city's population relies on public transportation.",
      "The proportion of renewable energy used in electricity production has increased substantially."
    ],
    "collocations": [
      "large proportion",
      "significant proportion",
      "proportion of the population"
    ]
  },
  {
    "id": "set-3-reinforce",
    "word": "Reinforce",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To make something stronger or more effective, or to provide additional support for an idea or belief.",
    "spanish": "reforzar",
    "examples": [
      "The new findings reinforce the theory that regular exercise improves cognitive performance.",
      "Teachers can reinforce important concepts through practical activities and frequent review."
    ],
    "collocations": [
      "reinforce an idea",
      "reinforce a belief",
      "reinforce existing evidence"
    ]
  },
  {
    "id": "set-3-relevant",
    "word": "Relevant",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Directly connected to or important for the subject, situation or problem being considered.",
    "spanish": "pertinente; relevante",
    "examples": [
      "Students should include only relevant evidence when supporting an academic argument.",
      "The professor explained why the historical event was relevant to contemporary political developments."
    ],
    "collocations": [
      "relevant information",
      "relevant evidence",
      "directly relevant to"
    ]
  },
  {
    "id": "set-3-substitute",
    "word": "Substitute",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To use one thing instead of another, especially when the original is unavailable or unsuitable.",
    "spanish": "sustituir; reemplazar",
    "examples": [
      "Some manufacturers have substituted recycled materials for traditional raw materials.",
      "Researchers cannot substitute personal opinions for reliable scientific evidence."
    ],
    "collocations": [
      "substitute for",
      "substitute one thing for another",
      "substitute an alternative material"
    ]
  },
  {
    "id": "set-3-verify",
    "word": "Verify",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To confirm that something is true, accurate or correct by examining evidence or conducting checks.",
    "spanish": "verificar; comprobar",
    "examples": [
      "Scientists repeated the experiment to verify the accuracy of the initial results.",
      "Historians must verify information by consulting multiple independent sources."
    ],
    "collocations": [
      "verify information",
      "verify the accuracy",
      "independently verify"
    ]
  },
  {
    "id": "set-4-accumulate",
    "word": "Accumulate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To gradually collect or increase in quantity over a period of time.",
    "spanish": "acumular; acumularse",
    "examples": [
      "Sediment accumulates at the bottom of lakes and rivers over thousands of years.",
      "Students accumulate knowledge through repeated exposure to new concepts and practical experience."
    ],
    "collocations": [
      "accumulate wealth",
      "accumulate evidence",
      "accumulate over time"
    ]
  },
  {
    "id": "set-4-adequate",
    "word": "Adequate",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Sufficient or satisfactory for a particular purpose or situation.",
    "spanish": "adecuado; suficiente",
    "examples": [
      "The researchers concluded that the available evidence was not adequate to support the hypothesis.",
      "Schools in remote communities often struggle to provide adequate educational resources."
    ],
    "collocations": [
      "adequate resources",
      "adequate funding",
      "adequate evidence"
    ]
  },
  {
    "id": "set-4-alter",
    "word": "Alter",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To change something or make it different, usually without completely replacing it.",
    "spanish": "alterar; modificar",
    "examples": [
      "Human activities have significantly altered the natural landscape of the region.",
      "The scientists altered the experimental conditions to determine how temperature affected the results."
    ],
    "collocations": [
      "alter the outcome",
      "significantly alter",
      "alter the structure"
    ]
  },
  {
    "id": "set-4-anticipate",
    "word": "Anticipate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To expect or predict that something will happen and sometimes prepare for it in advance.",
    "spanish": "prever; anticipar",
    "examples": [
      "Economists anticipate that demand for renewable energy will continue to increase.",
      "The research team anticipated several technical difficulties before beginning the experiment."
    ],
    "collocations": [
      "anticipate changes",
      "anticipate problems",
      "widely anticipated"
    ]
  },
  {
    "id": "set-4-approximate",
    "word": "Approximate",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Close to the actual amount, number or value, but not completely exact.",
    "spanish": "aproximado",
    "examples": [
      "Archaeologists estimated the approximate age of the settlement by examining pottery fragments.",
      "The researchers calculated the approximate distance between the two locations using satellite images."
    ],
    "collocations": [
      "approximate value",
      "approximate age",
      "approximate distance"
    ]
  },
  {
    "id": "set-4-attain",
    "word": "Attain",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To achieve or reach a particular goal, level, condition or standard, often through effort.",
    "spanish": "alcanzar; lograr",
    "examples": [
      "Students must complete several advanced courses to attain the required level of academic proficiency.",
      "The laboratory attained a high degree of accuracy after improving its measurement techniques."
    ],
    "collocations": [
      "attain a goal",
      "attain a high level",
      "attain success"
    ]
  },
  {
    "id": "set-4-catalyst",
    "word": "Catalyst",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "Something that causes or accelerates a change or process; in chemistry, a substance that speeds up a reaction without being consumed.",
    "spanish": "catalizador",
    "examples": [
      "The invention of the steam engine served as a catalyst for industrial development.",
      "The chemical reaction proceeded much faster after the researchers introduced a catalyst."
    ],
    "collocations": [
      "catalyst for change",
      "catalyst for growth",
      "act as a catalyst"
    ]
  },
  {
    "id": "set-4-coincide",
    "word": "Coincide",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To happen at the same time as something else, or to correspond closely with it.",
    "spanish": "coincidir",
    "examples": [
      "The decline in agricultural production coincided with a prolonged period of drought.",
      "The introduction of new transportation systems coincided with rapid urban expansion."
    ],
    "collocations": [
      "coincide with",
      "closely coincide",
      "coincide in time"
    ]
  },
  {
    "id": "set-4-controversial",
    "word": "Controversial",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Causing strong disagreement or opposing opinions among people.",
    "spanish": "controvertido; polémico",
    "examples": [
      "The government's decision to construct a dam near the protected forest was highly controversial.",
      "The professor introduced a controversial theory that challenged traditional interpretations of the historical event."
    ],
    "collocations": [
      "controversial issue",
      "controversial decision",
      "highly controversial"
    ]
  },
  {
    "id": "set-4-deduce",
    "word": "Deduce",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To reach a logical conclusion by considering facts, evidence or information.",
    "spanish": "deducir",
    "examples": [
      "Scientists deduced the composition of the planet's atmosphere by examining the light it reflected.",
      "From the available historical records, researchers deduced that the settlement had been abandoned gradually."
    ],
    "collocations": [
      "deduce from evidence",
      "logically deduce",
      "deduce that"
    ]
  },
  {
    "id": "set-4-deteriorate",
    "word": "Deteriorate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To become progressively worse in quality, condition or effectiveness.",
    "spanish": "deteriorarse; empeorar",
    "examples": [
      "The condition of the ancient manuscripts deteriorated because of prolonged exposure to humidity.",
      "Water quality can deteriorate rapidly when industrial waste enters a river."
    ],
    "collocations": [
      "deteriorate rapidly",
      "gradually deteriorate",
      "conditions deteriorate"
    ]
  },
  {
    "id": "set-4-discrete",
    "word": "Discrete",
    "partOfSpeech": "adjective",
    "cefrLevel": "C2",
    "definition": "Separate and distinct from other things rather than forming a continuous whole.",
    "spanish": "separado; distinto",
    "examples": [
      "The researchers divided the experimental process into several discrete stages.",
      "The professor explained that the data consisted of discrete categories rather than continuous measurements."
    ],
    "collocations": [
      "discrete categories",
      "discrete units",
      "discrete stages"
    ]
  },
  {
    "id": "set-4-disperse",
    "word": "Disperse",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To spread or distribute something over a wide area, or to move in different directions.",
    "spanish": "dispersar; dispersarse",
    "examples": [
      "Wind helps disperse pollen over considerable distances.",
      "The volcanic eruption released particles that dispersed throughout the atmosphere."
    ],
    "collocations": [
      "disperse particles",
      "widely dispersed",
      "disperse throughout"
    ]
  },
  {
    "id": "set-4-exceed",
    "word": "Exceed",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To be greater than a particular amount, limit, number or standard.",
    "spanish": "superar; exceder",
    "examples": [
      "The concentration of pollutants in the river exceeded the maximum level permitted by environmental regulations.",
      "The number of students applying to the university exceeded the institution's original expectations."
    ],
    "collocations": [
      "exceed expectations",
      "exceed the limit",
      "exceed the maximum"
    ]
  },
  {
    "id": "set-4-exploit",
    "word": "Exploit",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To use a resource, opportunity or situation for one's own benefit, sometimes in an unfair or harmful way.",
    "spanish": "explotar; aprovechar",
    "examples": [
      "Several industries have exploited natural resources without considering their long-term environmental impact.",
      "Early civilizations learned to exploit the fertile soil surrounding major river systems."
    ],
    "collocations": [
      "exploit natural resources",
      "exploit an opportunity",
      "exploit a weakness"
    ]
  },
  {
    "id": "set-4-fundamental",
    "word": "Fundamental",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Forming the essential foundation of something; extremely important to its existence or development.",
    "spanish": "fundamental; esencial",
    "examples": [
      "Understanding the structure of DNA is fundamental to modern genetics.",
      "The professor explained several fundamental principles of economic theory."
    ],
    "collocations": [
      "fundamental principles",
      "fundamental difference",
      "fundamental importance"
    ]
  },
  {
    "id": "set-4-imply",
    "word": "Imply",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To suggest or indicate something without stating it directly.",
    "spanish": "dar a entender; sugerir",
    "examples": [
      "The results imply that environmental conditions may influence the development of certain species.",
      "The author's argument implies that technological progress does not always lead to social improvement."
    ],
    "collocations": [
      "strongly imply",
      "imply that",
      "seem to imply"
    ]
  },
  {
    "id": "set-4-innovative",
    "word": "Innovative",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Introducing new ideas, methods or technologies that are original and potentially useful.",
    "spanish": "innovador",
    "examples": [
      "The university developed an innovative approach to teaching complex scientific concepts.",
      "Innovative agricultural techniques have helped farmers reduce water consumption."
    ],
    "collocations": [
      "innovative approach",
      "innovative technology",
      "innovative solution"
    ]
  },
  {
    "id": "set-4-parameter",
    "word": "Parameter",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "A measurable factor that helps define a system or process, or a limit within which an activity can take place.",
    "spanish": "parámetro",
    "examples": [
      "The researchers adjusted several experimental parameters to determine which factors influenced the results.",
      "The computer model uses temperature and humidity as key parameters when predicting weather conditions."
    ],
    "collocations": [
      "key parameters",
      "establish parameters",
      "experimental parameters"
    ]
  },
  {
    "id": "set-4-simulate",
    "word": "Simulate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To create an artificial representation of a real process, event or situation, often to study or predict its behavior.",
    "spanish": "simular",
    "examples": [
      "Scientists use computer models to simulate the effects of climate change on ocean temperatures.",
      "The engineering students designed an experiment to simulate the conditions experienced during an earthquake."
    ],
    "collocations": [
      "simulate conditions",
      "simulate a process",
      "computer-simulated environment"
    ]
  },
  {
    "id": "set-5-alleviate",
    "word": "Alleviate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To make a problem, difficulty or unpleasant situation less severe.",
    "spanish": "aliviar",
    "examples": [
      "The city introduced new transportation routes to alleviate traffic congestion.",
      "Government subsidies were proposed to alleviate the financial burden on low-income households."
    ],
    "collocations": [
      "alleviate pressure",
      "alleviate symptoms",
      "alleviate concerns"
    ]
  },
  {
    "id": "set-5-analogous",
    "word": "Analogous",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Similar to something else in certain important ways, especially in function or structure.",
    "spanish": "análogo",
    "examples": [
      "The professor described the flow of electricity as analogous to water moving through pipes.",
      "Scientists observed an analogous process in a different species."
    ],
    "collocations": [
      "analogous to",
      "analogous situation",
      "analogous process"
    ]
  },
  {
    "id": "set-5-ascertain",
    "word": "Ascertain",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To discover or establish something with certainty by examining evidence or information.",
    "spanish": "determinar; averiguar",
    "examples": [
      "Archaeologists used radiocarbon dating to ascertain the age of the wooden artifacts.",
      "Further testing is necessary to ascertain whether the samples contain harmful compounds."
    ],
    "collocations": [
      "ascertain the cause",
      "ascertain whether",
      "ascertain the extent of"
    ]
  },
  {
    "id": "set-5-discrepancy",
    "word": "Discrepancy",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "A difference between two things that should be the same or consistent.",
    "spanish": "discrepancia",
    "examples": [
      "A discrepancy between the two surveys prompted the research team to review its methods.",
      "The report identified a significant discrepancy in the estimates of annual rainfall."
    ],
    "collocations": [
      "discrepancy between",
      "significant discrepancy",
      "discrepancy in"
    ]
  },
  {
    "id": "set-5-feasible",
    "word": "Feasible",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Possible or practical to accomplish with the available resources, time or technology.",
    "spanish": "viable; factible",
    "examples": [
      "Engineers evaluated whether large-scale desalination would be economically feasible.",
      "The proposed experiment was not feasible with the laboratory's existing equipment."
    ],
    "collocations": [
      "feasible solution",
      "economically feasible",
      "technically feasible"
    ]
  },
  {
    "id": "set-5-illustrate",
    "word": "Illustrate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To explain or make something clear by providing examples, diagrams or other supporting information.",
    "spanish": "ilustrar",
    "examples": [
      "The lecturer used a diagram to illustrate how sedimentary rocks form.",
      "These findings illustrate the importance of controlling for external variables."
    ],
    "collocations": [
      "illustrate a point",
      "illustrate the concept",
      "clearly illustrate"
    ]
  },
  {
    "id": "set-5-mitigate",
    "word": "Mitigate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To reduce the severity, harmful effects or seriousness of something.",
    "spanish": "mitigar; atenuar",
    "examples": [
      "Restoring wetlands can mitigate the effects of coastal flooding.",
      "The university introduced new safeguards to mitigate the risks of data loss."
    ],
    "collocations": [
      "mitigate the effects",
      "mitigate risks",
      "mitigate damage"
    ]
  },
  {
    "id": "set-5-pervasive",
    "word": "Pervasive",
    "partOfSpeech": "adjective",
    "cefrLevel": "C2",
    "definition": "Existing or spreading throughout every part of a place, system or society.",
    "spanish": "generalizado; omnipresente",
    "examples": [
      "The pervasive use of plastic packaging has raised serious environmental concerns.",
      "Social hierarchies were pervasive throughout the empire's administrative system."
    ],
    "collocations": [
      "pervasive influence",
      "pervasive problem",
      "pervasive presence"
    ]
  },
  {
    "id": "set-5-preliminary",
    "word": "Preliminary",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Coming before a more detailed or final stage of a process, investigation or activity.",
    "spanish": "preliminar",
    "examples": [
      "Preliminary findings suggest that the treatment may improve recovery times.",
      "The researchers conducted a preliminary analysis before designing a larger study."
    ],
    "collocations": [
      "preliminary findings",
      "preliminary results",
      "preliminary analysis"
    ]
  },
  {
    "id": "set-5-reliable",
    "word": "Reliable",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Able to be trusted to provide accurate information or perform consistently well.",
    "spanish": "fiable; confiable",
    "examples": [
      "Scientists need reliable measurements to compare results across different laboratories.",
      "The historian sought reliable sources before drawing conclusions about the event."
    ],
    "collocations": [
      "reliable data",
      "reliable source",
      "reliable evidence"
    ]
  },
  {
    "id": "set-6-adverse",
    "word": "Adverse",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Unfavorable or likely to cause harm.",
    "spanish": "adverso; desfavorable",
    "examples": [
      "Adverse weather delayed the survey team's trip to the island.",
      "Persistent noise can have adverse effects on students' concentration."
    ],
    "collocations": [
      "adverse effects",
      "adverse conditions",
      "adverse weather"
    ]
  },
  {
    "id": "set-6-deplete",
    "word": "Deplete",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To use up or greatly reduce a supply of something.",
    "spanish": "mermar; agotar",
    "examples": [
      "Years of overfishing depleted fish stocks along the coast.",
      "During the drought, heavy irrigation depleted the region's groundwater reserves."
    ],
    "collocations": [
      "deplete reserves",
      "deplete resources",
      "deplete supplies"
    ]
  },
  {
    "id": "set-6-equilibrium",
    "word": "Equilibrium",
    "partOfSpeech": "noun",
    "cefrLevel": "C2",
    "definition": "A state of balance in which opposing forces or influences offset each other.",
    "spanish": "equilibrio",
    "examples": [
      "A market reaches equilibrium when the quantity supplied equals the quantity demanded.",
      "The scientists waited for the metal and the surrounding water to reach thermal equilibrium."
    ],
    "collocations": [
      "reach equilibrium",
      "maintain equilibrium",
      "thermal equilibrium"
    ]
  },
  {
    "id": "set-6-expenditure",
    "word": "Expenditure",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "The amount of money spent on a particular activity or purpose.",
    "spanish": "gasto",
    "examples": [
      "Public expenditure on education rose after the government expanded its scholarship program.",
      "The study compared household expenditure on food across three income groups."
    ],
    "collocations": [
      "public expenditure",
      "capital expenditure",
      "expenditure on education"
    ]
  },
  {
    "id": "set-6-impart",
    "word": "Impart",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To pass knowledge, information or skills on to someone.",
    "spanish": "transmitir; impartir",
    "examples": [
      "The field course imparts skills that students can use to monitor local wildlife.",
      "The lectures imparted a basic understanding of how urban planning affects public health."
    ],
    "collocations": [
      "impart knowledge",
      "impart skills",
      "impart information"
    ]
  },
  {
    "id": "set-6-intrinsic",
    "word": "Intrinsic",
    "partOfSpeech": "adjective",
    "cefrLevel": "C2",
    "definition": "Forming part of the basic nature of a person or thing.",
    "spanish": "intrínseco; inherente",
    "examples": [
      "The philosopher argued that every person has intrinsic value.",
      "Students with intrinsic motivation pursued difficult questions even after the assignment ended."
    ],
    "collocations": [
      "intrinsic value",
      "intrinsic property",
      "intrinsic motivation"
    ]
  },
  {
    "id": "set-6-notion",
    "word": "Notion",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "An idea or belief about something.",
    "spanish": "noción; idea",
    "examples": [
      "The study challenged the notion that people remember every detail of a major event.",
      "The historian traced how the notion of citizenship changed over time."
    ],
    "collocations": [
      "challenge the notion",
      "notion of",
      "preconceived notion"
    ]
  },
  {
    "id": "set-6-outcome",
    "word": "Outcome",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "The result of an action, event or process.",
    "spanish": "resultado",
    "examples": [
      "The outcome of the experiment depended on how long the samples were exposed to light.",
      "The report compared employment outcomes for graduates from different degree programs."
    ],
    "collocations": [
      "predict the outcome",
      "desired outcome",
      "learning outcomes"
    ]
  },
  {
    "id": "set-6-predominant",
    "word": "Predominant",
    "partOfSpeech": "adjective",
    "cefrLevel": "C2",
    "definition": "More common or influential than others of the same kind.",
    "spanish": "predominante; dominante",
    "examples": [
      "Wind is the predominant source of electricity in the region.",
      "The survey found that cost was the predominant factor in students' choice of housing."
    ],
    "collocations": [
      "predominant factor",
      "predominant species",
      "predominant form"
    ]
  },
  {
    "id": "set-6-ubiquitous",
    "word": "Ubiquitous",
    "partOfSpeech": "adjective",
    "cefrLevel": "C2",
    "definition": "Present or found almost everywhere in a particular setting.",
    "spanish": "omnipresente; ubicuo",
    "examples": [
      "Smartphones have become ubiquitous on university campuses.",
      "The study found that single-use packaging was ubiquitous in the city's supermarkets."
    ],
    "collocations": [
      "ubiquitous presence",
      "become ubiquitous",
      "ubiquitous feature"
    ]
  },
  {
    "id": "set-7-consolidate",
    "word": "Consolidate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To combine separate elements into a single, stronger or more effective whole, or to make something more secure or established.",
    "spanish": "consolidar; afianzar",
    "examples": [
      "The university consolidated several research departments to improve collaboration and reduce administrative costs.",
      "Regular review sessions help students consolidate the knowledge they acquire during lectures."
    ],
    "collocations": [
      "consolidate knowledge",
      "consolidate resources",
      "consolidate power"
    ]
  },
  {
    "id": "set-7-elicit",
    "word": "Elicit",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To obtain or draw out a response, reaction or information from someone or something.",
    "spanish": "suscitar; obtener",
    "examples": [
      "The researchers designed a questionnaire to elicit detailed responses about students' learning experiences.",
      "The professor's controversial argument elicited a lively discussion among the students."
    ],
    "collocations": [
      "elicit a response",
      "elicit information",
      "elicit a reaction"
    ]
  },
  {
    "id": "set-7-encompass",
    "word": "Encompass",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To include or cover a wide range of things, ideas or activities as part of a larger whole.",
    "spanish": "abarcar; englobar",
    "examples": [
      "Environmental science encompasses several disciplines, including biology, chemistry and geology.",
      "The research project encompasses both the economic and social consequences of urban development."
    ],
    "collocations": [
      "encompass a wide range",
      "encompass various aspects",
      "encompass multiple disciplines"
    ]
  },
  {
    "id": "set-7-exacerbate",
    "word": "Exacerbate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To make an existing problem, unpleasant situation or negative condition more severe.",
    "spanish": "agravar; exacerbar",
    "examples": [
      "Prolonged periods of drought can exacerbate water shortages in agricultural regions.",
      "Rapid population growth has exacerbated the city's existing housing problems."
    ],
    "collocations": [
      "exacerbate a problem",
      "exacerbate existing inequalities",
      "exacerbate the situation"
    ]
  },
  {
    "id": "set-7-hinder",
    "word": "Hinder",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To make it difficult for something to happen or for someone to achieve a particular goal.",
    "spanish": "dificultar; obstaculizar",
    "examples": [
      "A lack of reliable transportation can hinder economic development in rural communities.",
      "Excessive background noise may hinder students' ability to concentrate during lectures."
    ],
    "collocations": [
      "hinder progress",
      "hinder development",
      "severely hinder"
    ]
  },
  {
    "id": "set-7-inherent",
    "word": "Inherent",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Existing as a natural, essential or permanent characteristic of something.",
    "spanish": "inherente; intrínseco",
    "examples": [
      "Scientists must acknowledge the inherent limitations of any experimental model.",
      "The professor explained that uncertainty is an inherent feature of scientific investigation."
    ],
    "collocations": [
      "inherent limitations",
      "inherent risks",
      "inherent characteristics"
    ]
  },
  {
    "id": "set-7-plausible",
    "word": "Plausible",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Seeming reasonable, believable or likely to be true based on the available evidence.",
    "spanish": "plausible; verosímil",
    "examples": [
      "The archaeologists proposed a plausible explanation for the disappearance of the ancient settlement.",
      "Although the hypothesis was plausible, additional experiments were required to confirm it."
    ],
    "collocations": [
      "plausible explanation",
      "plausible hypothesis",
      "entirely plausible"
    ]
  },
  {
    "id": "set-7-resilient",
    "word": "Resilient",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Able to recover quickly from difficulties, damage or changes, or to withstand challenging conditions.",
    "spanish": "resiliente; capaz de recuperarse",
    "examples": [
      "Certain plant species are remarkably resilient and can survive prolonged periods of drought.",
      "Economists argue that a diverse economy is generally more resilient to unexpected financial shocks."
    ],
    "collocations": [
      "highly resilient",
      "resilient ecosystem",
      "resilient economy"
    ]
  },
  {
    "id": "set-7-scrutinize",
    "word": "Scrutinize",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To examine something very carefully and in great detail, especially to identify problems, errors or important information.",
    "spanish": "examinar minuciosamente; escrutar",
    "examples": [
      "The research team scrutinized the experimental data before publishing its conclusions.",
      "Historians must scrutinize primary sources to determine whether historical accounts are reliable."
    ],
    "collocations": [
      "closely scrutinize",
      "scrutinize the evidence",
      "scrutinize the results"
    ]
  },
  {
    "id": "set-7-viable",
    "word": "Viable",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Capable of working successfully or developing effectively, especially over an extended period.",
    "spanish": "viable; factible",
    "examples": [
      "Researchers are investigating whether hydrogen can become a viable alternative to fossil fuels.",
      "The committee concluded that the proposed transportation system was financially viable."
    ],
    "collocations": [
      "viable alternative",
      "economically viable",
      "viable solution"
    ]
  },
  {
    "id": "set-8-anomaly",
    "word": "Anomaly",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "Something that differs from what is normal, expected or typical, especially in a way that is difficult to explain.",
    "spanish": "anomalía",
    "examples": [
      "The researchers discovered an anomaly in the temperature data that could not be explained by seasonal changes.",
      "Astronomers investigated an unusual pattern of light that appeared to be an anomaly in the observations."
    ],
    "collocations": [
      "statistical anomaly",
      "detect an anomaly",
      "unexplained anomaly"
    ]
  },
  {
    "id": "set-8-bolster",
    "word": "Bolster",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To strengthen, support or improve something, especially by providing additional resources, evidence or encouragement.",
    "spanish": "reforzar; fortalecer",
    "examples": [
      "The discovery of additional fossils helped bolster the scientists' theory about early human migration.",
      "The government introduced financial incentives to bolster economic growth in rural communities."
    ],
    "collocations": [
      "bolster confidence",
      "bolster the economy",
      "bolster an argument"
    ]
  },
  {
    "id": "set-8-convey",
    "word": "Convey",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To communicate or express information, ideas, feelings or meanings to others.",
    "spanish": "transmitir; expresar",
    "examples": [
      "The professor used several diagrams to convey the complexity of the geological process.",
      "Historical paintings often convey important information about the social values of their time."
    ],
    "collocations": [
      "convey information",
      "convey a message",
      "effectively convey"
    ]
  },
  {
    "id": "set-8-detrimental",
    "word": "Detrimental",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Causing harm, damage or negative effects to something or someone.",
    "spanish": "perjudicial; dañino",
    "examples": [
      "Excessive exposure to ultraviolet radiation can be detrimental to human health.",
      "The introduction of invasive species may have detrimental effects on native ecosystems."
    ],
    "collocations": [
      "detrimental effects",
      "detrimental to health",
      "potentially detrimental"
    ]
  },
  {
    "id": "set-8-distinct",
    "word": "Distinct",
    "partOfSpeech": "adjective",
    "cefrLevel": "B2",
    "definition": "Clearly different or separate from other things; having characteristics that make something easily recognisable.",
    "spanish": "distinto; diferenciado",
    "examples": [
      "The archaeologists identified three distinct periods in the development of the ancient settlement.",
      "Although the two species appear similar, they have distinct genetic characteristics."
    ],
    "collocations": [
      "distinct characteristics",
      "distinct differences",
      "clearly distinct"
    ]
  },
  {
    "id": "set-8-formulate",
    "word": "Formulate",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To develop or create a plan, theory, idea or explanation by thinking carefully and systematically.",
    "spanish": "formular; elaborar",
    "examples": [
      "The scientists formulated a new hypothesis after examining the results of several experiments.",
      "Policymakers must formulate effective strategies to address the growing demand for renewable energy."
    ],
    "collocations": [
      "formulate a hypothesis",
      "formulate a strategy",
      "formulate a plan"
    ]
  },
  {
    "id": "set-8-impede",
    "word": "Impede",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To delay, obstruct or make it more difficult for something to happen or develop.",
    "spanish": "impedir; obstaculizar",
    "examples": [
      "Poor infrastructure can impede the transportation of agricultural products to urban markets.",
      "A lack of funding significantly impeded the progress of the research project."
    ],
    "collocations": [
      "impede progress",
      "impede development",
      "severely impede"
    ]
  },
  {
    "id": "set-8-nuance",
    "word": "Nuance",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "A small or subtle difference in meaning, expression, opinion or interpretation.",
    "spanish": "matiz",
    "examples": [
      "The professor explained the subtle nuances between the two philosophical theories.",
      "Understanding the cultural nuances of historical documents requires careful interpretation."
    ],
    "collocations": [
      "subtle nuance",
      "cultural nuance",
      "nuance of meaning"
    ]
  },
  {
    "id": "set-8-substantiate",
    "word": "Substantiate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To provide evidence or facts that support a statement, argument or claim and demonstrate that it is true or reasonable.",
    "spanish": "fundamentar; respaldar con pruebas",
    "examples": [
      "The researchers conducted additional experiments to substantiate their original findings.",
      "The historian used newly discovered letters to substantiate claims about the political agreement."
    ],
    "collocations": [
      "substantiate a claim",
      "substantiate an argument",
      "substantiate findings"
    ]
  },
  {
    "id": "set-8-tentative",
    "word": "Tentative",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Not yet final or certain; subject to further examination, discussion or change.",
    "spanish": "provisional; tentativo",
    "examples": [
      "The research team reached a tentative conclusion based on the preliminary data.",
      "Archaeologists proposed a tentative explanation for the unusual arrangement of the artifacts."
    ],
    "collocations": [
      "tentative conclusion",
      "tentative agreement",
      "tentative explanation"
    ]
  },
  {
    "id": "set-9-causal",
    "word": "Causal",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Relating to a relationship in which one event or factor directly produces or influences another.",
    "spanish": "causal",
    "examples": [
      "The researchers investigated whether there was a causal relationship between air pollution and respiratory disease.",
      "Although the two variables were correlated, the study did not establish a causal connection between them."
    ],
    "collocations": [
      "causal relationship",
      "causal connection",
      "causal explanation"
    ]
  },
  {
    "id": "set-9-compensate",
    "word": "Compensate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To make up for a disadvantage, loss or deficiency by providing something that balances its effects.",
    "spanish": "compensar",
    "examples": [
      "Some desert plants develop extensive root systems to compensate for the lack of rainfall.",
      "The university introduced additional tutoring programs to compensate for gaps in students' previous education."
    ],
    "collocations": [
      "compensate for",
      "adequately compensate",
      "compensate for a loss"
    ]
  },
  {
    "id": "set-9-criterion",
    "word": "Criterion",
    "partOfSpeech": "noun",
    "cefrLevel": "B2",
    "definition": "A standard or principle used to judge, evaluate or make decisions about something.",
    "spanish": "criterio",
    "examples": [
      "Academic performance was the primary criterion used to select participants for the scholarship program.",
      "The researchers established several criteria for evaluating the reliability of historical documents."
    ],
    "collocations": [
      "selection criterion",
      "evaluation criterion",
      "meet a criterion"
    ]
  },
  {
    "id": "set-9-eliminate",
    "word": "Eliminate",
    "partOfSpeech": "verb",
    "cefrLevel": "B2",
    "definition": "To completely remove, get rid of or exclude something that is unwanted, unnecessary or harmful.",
    "spanish": "eliminar",
    "examples": [
      "Scientists used advanced filtration techniques to eliminate harmful substances from the water samples.",
      "The researchers adjusted the experimental conditions to eliminate potential sources of error."
    ],
    "collocations": [
      "eliminate the risk",
      "eliminate errors",
      "completely eliminate"
    ]
  },
  {
    "id": "set-9-extrapolate",
    "word": "Extrapolate",
    "partOfSpeech": "verb",
    "cefrLevel": "C2",
    "definition": "To estimate or predict unknown information by extending patterns or trends found in existing data.",
    "spanish": "extrapolar",
    "examples": [
      "Economists extrapolated future population growth from historical demographic trends.",
      "Researchers cautioned against extrapolating the study's findings to populations that were not represented in the sample."
    ],
    "collocations": [
      "extrapolate from data",
      "extrapolate results",
      "extrapolate trends"
    ]
  },
  {
    "id": "set-9-hierarchy",
    "word": "Hierarchy",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "A system in which people, groups or things are arranged according to their level of importance, authority or classification.",
    "spanish": "jerarquía",
    "examples": [
      "The professor described the complex social hierarchy that existed in ancient civilizations.",
      "Ecologists study food chains to understand the feeding hierarchy within an ecosystem."
    ],
    "collocations": [
      "social hierarchy",
      "organizational hierarchy",
      "hierarchical structure"
    ]
  },
  {
    "id": "set-9-incentive",
    "word": "Incentive",
    "partOfSpeech": "noun",
    "cefrLevel": "C1",
    "definition": "Something that encourages or motivates a person, organization or group to take a particular action.",
    "spanish": "incentivo",
    "examples": [
      "The government introduced tax incentives to encourage companies to invest in renewable energy.",
      "Financial incentives can influence consumer behavior and investment decisions."
    ],
    "collocations": [
      "financial incentive",
      "economic incentive",
      "provide an incentive"
    ]
  },
  {
    "id": "set-9-marginal",
    "word": "Marginal",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Relatively small or limited in amount, degree or importance, especially when compared with something else.",
    "spanish": "marginal; mínimo",
    "examples": [
      "The researchers observed only a marginal improvement in performance after introducing the new teaching method.",
      "The additional investment produced marginal benefits compared with the original expenditure."
    ],
    "collocations": [
      "marginal improvement",
      "marginal increase",
      "marginal benefits"
    ]
  },
  {
    "id": "set-9-offset",
    "word": "Offset",
    "partOfSpeech": "verb",
    "cefrLevel": "C1",
    "definition": "To balance or reduce the effects of something, especially a cost, disadvantage or negative consequence.",
    "spanish": "compensar; contrarrestar",
    "examples": [
      "The company invested in renewable energy to offset part of its carbon emissions.",
      "Increased agricultural productivity helped offset the economic losses caused by the drought."
    ],
    "collocations": [
      "offset the cost",
      "offset losses",
      "partially offset"
    ]
  },
  {
    "id": "set-9-underlying",
    "word": "Underlying",
    "partOfSpeech": "adjective",
    "cefrLevel": "C1",
    "definition": "Existing beneath the surface or forming the basic cause, foundation or explanation of something.",
    "spanish": "subyacente",
    "examples": [
      "The study attempted to identify the underlying causes of regional economic inequality.",
      "The professor explained the underlying principles that govern the movement of tectonic plates."
    ],
    "collocations": [
      "underlying cause",
      "underlying factors",
      "underlying principles"
    ]
  }
];
