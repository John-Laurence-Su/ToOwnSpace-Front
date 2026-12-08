const roomsKey = "toownspace-rooms";
const progressKey = "toownspace-progress";
const reviewsKey = "toownspace-peer-reviews";
const customRoomQuestsKey = "toownspace-room-quests";

const readJson = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveJson = (key, value) => window.localStorage.setItem(key, JSON.stringify(value));

export const defaultRooms = [
  { id: "lit-circle", name: "Lit Circle", topic: "English · Short stories", visibility: "public", online: 3, members: ["Mia", "Jay", "Sofia"] },
  { id: "math-matcha", name: "Math & Matcha", topic: "Algebra · Practice room", visibility: "public", online: 1, members: ["Alex", "Kai"] },
];

export const readRooms = () => readJson(roomsKey, defaultRooms);
export const saveRooms = (rooms) => saveJson(roomsKey, rooms);

export const readProgress = () => readJson(progressKey, {
  xp: 1240,
  level: 4,
  petals: 1240,
  streak: 3,
  longestStreak: 8,
  lastStudyDate: "",
  completedQuests: 0,
  achievements: ["First Quest", "Five-Day Spark"],
});

export const addXp = (amount) => {
  const progress = readProgress();
  progress.xp += amount;
  progress.petals += amount;
  progress.level = Math.floor(progress.xp / 400) + 1;
  saveJson(progressKey, progress);
  return progress;
};

export const recordDailyStudy = () => {
  const progress = readProgress();
  const today = new Date().toISOString().slice(0, 10);
  if (progress.lastStudyDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    progress.streak = progress.lastStudyDate === yesterday ? progress.streak + 1 : 1;
    progress.longestStreak = Math.max(progress.longestStreak, progress.streak);
    progress.lastStudyDate = today;
    progress.completedQuests += 1;
    saveJson(progressKey, progress);
  }
  return progress;
};

export const readReviews = () => readJson(reviewsKey, []);
export const saveReviews = (reviews) => saveJson(reviewsKey, reviews);

export const roomQuestChoices = {
  "lit-circle": [
    { id: "lit-elements", title: "Character & Theme", description: "Motivation, symbols, imagery, and theme", icon: "✿", questions: [
      { id: "lit-room-1", prompt: "Which detail best supports a character's motivation?", answers: ["The chapter title", "The character's actions and dialogue", "The page number", "The author's biography"], correct: 1, explanation: "Motivation is shown through what a character chooses to say and do." },
      { id: "lit-room-2", prompt: "What does a symbol usually add to a story?", answers: ["A deeper meaning", "A list of sources", "A page count", "A dictionary definition"], correct: 0, explanation: "Symbols represent ideas or themes beyond their literal meaning." },
      { id: "lit-room-3", prompt: "Which phrase creates imagery?", answers: ["The moon hung pale above the rain", "There are three chapters", "The author wrote a book", "The title is unknown"], correct: 0, explanation: "Imagery appeals to the senses with vivid descriptive details." },
      { id: "lit-room-4", prompt: "What is the theme of a story?", answers: ["Its central message or insight", "Its first setting", "Its longest sentence", "Its publication date"], correct: 0, explanation: "Theme is the central idea or insight the story communicates." },
    ] },
    { id: "lit-poetry", title: "Poetry Quick Check", description: "Speaker, rhyme, stanza, and tone", icon: "✦", questions: [
      { id: "poetry-room-1", prompt: "Who is the speaker in a poem?", answers: ["Always the poet", "The imaginary voice of the poem", "The last reader", "The publisher"], correct: 1, explanation: "The speaker is the voice that presents the poem." },
      { id: "poetry-room-2", prompt: "What does tone describe?", answers: ["The stanza count", "The writer's attitude", "The font size", "The rhyme scheme only"], correct: 1, explanation: "Tone communicates the writer's attitude toward the subject." },
      { id: "poetry-room-3", prompt: "What is a stanza?", answers: ["A grouped section of lines", "A poem's title", "A list of rhymes", "A complete book"], correct: 0, explanation: "A stanza is a grouped section of lines in a poem." },
    ] },
    { id: "lit-fiction", title: "Short Fiction", description: "Inference, conflict, climax, and resolution", icon: "◌", questions: [
      { id: "fiction-room-1", prompt: "What is an inference?", answers: ["A direct quote", "A conclusion based on clues", "A chapter title", "A character's name"], correct: 1, explanation: "An inference combines evidence with reasoning." },
      { id: "fiction-room-2", prompt: "Where is the climax usually found?", answers: ["At the point of greatest tension", "At the opening title", "In the table of contents", "After the credits"], correct: 0, explanation: "The climax is the story's major turning point." },
      { id: "fiction-room-3", prompt: "What does the resolution show?", answers: ["How tensions conclude", "Only the setting", "The author's sources", "A new first conflict"], correct: 0, explanation: "The resolution makes the outcome of conflicts clear." },
    ] },
  ],
  "math-matcha": [
    { id: "math-algebra", title: "Algebra Basics", description: "Variables, equations, and expressions", icon: "×", questions: [
      { id: "math-room-1", prompt: "Which expression represents three times a number increased by 5?", answers: ["3n − 5", "3n + 5", "n/3 + 5", "n + 35"], correct: 1, explanation: "Three times n is 3n, and increased by 5 means adding 5." },
      { id: "math-room-2", prompt: "Solve for x: 2x + 6 = 14", answers: ["2", "4", "6", "8"], correct: 1, explanation: "Subtract 6 to get 2x = 8, then divide by 2 to get x = 4." },
      { id: "math-room-3", prompt: "What is 25% of 80?", answers: ["15", "20", "25", "40"], correct: 1, explanation: "Twenty-five percent is one fourth, and one fourth of 80 is 20." },
    ] },
    { id: "math-geometry", title: "Geometry Points", description: "Coordinates and spatial relationships", icon: "⌖", questions: [
      { id: "math-room-4", prompt: "Which point is on the y-axis?", answers: ["(4, 0)", "(0, 3)", "(2, 2)", "(−1, 4)"], correct: 1, explanation: "A point on the y-axis always has an x-coordinate of 0." },
      { id: "math-geo-2", prompt: "Which angle measures exactly 90 degrees?", answers: ["Acute", "Right", "Obtuse", "Straight"], correct: 1, explanation: "A right angle measures exactly 90 degrees." },
      { id: "math-geo-3", prompt: "How many sides does a triangle have?", answers: ["2", "3", "4", "5"], correct: 1, explanation: "Every triangle has three sides." },
    ] },
  ],
};

export const readCustomRoomQuests = () => readJson(customRoomQuestsKey, {});
export const saveCustomRoomQuests = (quests) => saveJson(customRoomQuestsKey, quests);

export const roomQuests = Object.fromEntries(Object.entries(roomQuestChoices).map(([roomId, choices]) => [roomId, choices[0].questions]));
