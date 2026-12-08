const questStorageKey = "toownspace-quests";

export const defaultQuests = [
  {
    id: "literary-elements",
    title: "Literary Elements",
    topic: "Literary Elements",
    description: "Explore plot, character, setting, conflict, point of view, and theme.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      {
        id: "element-1",
        question: "In a story, what is the term for the main character who faces the central conflict?",
        answers: ["The antagonist", "The protagonist", "The narrator", "The audience"],
        correct: 1,
        note: "The protagonist is the central character whose choices and experiences drive the story.",
      },
      {
        id: "element-2",
        question: "What is a theme in a work of literature?",
        answers: ["The place where the story happens", "The sequence of events", "A message or insight about life", "The list of characters"],
        correct: 2,
        note: "A theme is an idea or insight about people or life that a reader can infer from the whole work.",
      },
      {
        id: "element-3",
        question: "Which detail best reveals a character’s traits?",
        answers: ["The title of the story", "The character’s actions and dialogue", "The page number", "The author’s biography"],
        correct: 1,
        note: "Readers infer characterization from what a character says, thinks, does, and how others respond to them.",
      },
    ],
  },
  {
    id: "literary-devices",
    title: "Literary Devices",
    topic: "Literary Devices",
    description: "Practice identifying figurative language, irony, imagery, and symbolism.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      {
        id: "device-1",
        question: "A character says one thing but means the opposite. Which figure of speech is this?",
        answers: ["Simile", "Hyperbole", "Verbal irony", "Personification"],
        correct: 2,
        note: "Verbal irony occurs when a speaker’s intended meaning differs from the literal meaning of their words.",
      },
      {
        id: "device-2",
        question: "What can a storm symbolize in a story besides bad weather?",
        answers: ["A character’s inner conflict", "The story’s setting only", "A list of events", "A conversation between characters"],
        correct: 0,
        note: "Symbolism gives an object or event a deeper meaning, such as a storm representing turmoil or conflict.",
      },
    ],
  },
  {
    id: "mythos",
    title: "Mythos & Mythology",
    topic: "Mythos",
    description: "Discover myths, archetypes, legendary heroes, and traditional stories.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      {
        id: "mythos-1",
        question: "What is a myth most often created to explain?",
        answers: ["A scientific experiment", "A natural event or cultural belief", "A modern invention", "A personal diary"],
        correct: 1,
        note: "Traditional myths often explain natural events, cultural beliefs, or the origins of a people.",
      },
      {
        id: "mythos-2",
        question: "Which quality is commonly associated with a mythological hero?",
        answers: ["A willingness to face a difficult quest", "Avoiding every challenge", "Refusing help from anyone", "Having no effect on the story"],
        correct: 0,
        note: "Mythic heroes often take on difficult quests that test their courage and shape their communities.",
      },
    ],
  },
];

const isValidQuestion = (question) => question &&
  typeof question.id === "string" &&
  typeof question.question === "string" &&
  Array.isArray(question.answers) &&
  question.answers.length === 4 &&
  question.answers.every((answer) => typeof answer === "string") &&
  Number.isInteger(question.correct) &&
  question.correct >= 0 &&
  question.correct < 4 &&
  typeof question.note === "string";

const isValidQuest = (quest) => quest &&
  typeof quest.id === "string" &&
  typeof quest.title === "string" &&
  typeof quest.topic === "string" &&
  typeof quest.description === "string" &&
  typeof quest.grade === "string" &&
  (typeof quest.ownerEmail === "string" || quest.ownerEmail === null) &&
  Array.isArray(quest.questions) &&
  quest.questions.every(isValidQuestion);

export const readQuests = () => {
  try {
    const stored = window.localStorage.getItem(questStorageKey);
    if (stored) {
      const parsedQuests = JSON.parse(stored);
      if (Array.isArray(parsedQuests) && parsedQuests.every(isValidQuest)) return parsedQuests;
    }

    const legacyQuestions = window.localStorage.getItem("bloom-literature-questions");
    if (legacyQuestions) {
      const parsedQuestions = JSON.parse(legacyQuestions);
      if (Array.isArray(parsedQuestions) && parsedQuestions.length && parsedQuestions.every(isValidQuestion)) {
        return defaultQuests.map((quest) => quest.id === "literary-elements"
          ? { ...quest, questions: parsedQuestions }
          : quest);
      }
    }
    return defaultQuests;
  } catch {
    return defaultQuests;
  }
};

export const saveQuests = (quests) => {
  window.localStorage.setItem(questStorageKey, JSON.stringify(quests));
};

export const emptyQuestionForm = () => ({
  question: "",
  answers: ["", "", "", ""],
  correct: 0,
  note: "",
});
