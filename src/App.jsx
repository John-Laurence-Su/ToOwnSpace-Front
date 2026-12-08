import React, { useEffect, useState } from "react";
import { createLocalAccount, getLocalSession, signInLocalAccount, signOutLocalAccount } from "./lib/localAuth.js";
import RoomsPage from "./pages/RoomsPage.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import ProgressPage from "./pages/ProgressPage.jsx";
import { addXp, recordDailyStudy, readProgress } from "./lib/featureStore.js";

const questStorageKey = "toownspace-quests";
const validQuestion = (question) =>
  question &&
  typeof question.id === "string" &&
  typeof question.question === "string" &&
  Array.isArray(question.answers) &&
  question.answers.length === 4 &&
  question.answers.every((answer) => typeof answer === "string") &&
  Number.isInteger(question.correct) &&
  question.correct >= 0 &&
  question.correct < 4 &&
  typeof question.note === "string";

const defaultQuests = [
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
      {
        id: "element-4",
        question: "Which sentence describes the setting of a story?",
        answers: ["A storm rages over the mountain village at midnight", "The hero wants to become a leader", "The narrator says the hero is brave", "The conflict begins during a duel"],
        correct: 0,
        note: "Setting includes the time, place, and atmosphere in which a story happens.",
      },
      {
        id: "element-5",
        question: "What is the main conflict in a story?",
        answers: ["The narrator’s age", "The central problem or struggle", "The order of the paragraphs", "The name of the author"],
        correct: 1,
        note: "A conflict is a problem or struggle that characters must face and attempt to resolve.",
      },
      {
        id: "element-6",
        question: "In first-person point of view, who tells the story?",
        answers: ["An outside narrator", "The reader", "A character using I or we", "Every character together"],
        correct: 2,
        note: "First-person narration comes from a character inside the story using words such as I or we.",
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
      {
        id: "device-3",
        question: "Which example is a simile?",
        answers: ["The night was a blanket", "Her smile was as bright as the sun", "The clock whispered", "He ran very quickly"],
        correct: 1,
        note: "A simile compares unlike things using like or as.",
      },
      {
        id: "device-4",
        question: "What does personification give to a nonhuman thing?",
        answers: ["A number", "A human quality", "A dictionary definition", "A direct quotation"],
        correct: 1,
        note: "Personification describes something nonhuman with traits or actions associated with people.",
      },
      {
        id: "device-5",
        question: "Which technique uses vivid details that appeal to the senses?",
        answers: ["Imagery", "Foreshadowing", "Alliteration", "Hyperbole"],
        correct: 0,
        note: "Imagery creates mental pictures and sensory impressions through descriptive language.",
      },
      {
        id: "device-6",
        question: "A warning hint about a future event is called what?",
        answers: ["Foreshadowing", "Flashback", "Assonance", "Irony"],
        correct: 0,
        note: "Foreshadowing gives the reader clues or hints about events that will happen later.",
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
      {
        id: "mythos-3",
        question: "In mythology, what does the term 'archetype' refer to?",
        answers: ["A recurring symbol or motif", "A type of ancient manuscript", "The first version of a myth", "A hero's journey"],
        correct: 0,
        note: "An archetype is a typical example of a character or event that represents universal patterns of human nature.",
      },
      {
        id: "mythos-4",
        question: "What is the primary purpose of a creation myth?",
        answers: ["To entertain with fictional stories", "To explain the origins of the world and humanity", "To record historical events", "To predict the future"],
        correct: 1,
        note: "Creation myths generally serve to explain how the world and humans came to be, according to a particular culture's beliefs.",
      },
      {
        id: "mythos-5",
        question: "What is the hero's journey?",
        answers: ["A plot pattern where a hero leaves home, faces trials, and returns changed", "A map of ancient temples", "A myth written in first person", "A list of gods and godesses"],
        correct: 0,
        note: "The hero's journey is a recurring story pattern involving departure, trials, transformation, and return.",
      },
      {
        id: "mythos-6",
        question: "Why do myths often include supernatural beings?",
        answers: ["To replace factual history", "To express a culture's beliefs and explain forces beyond human control", "To make plots impossible to understand", "To avoid all real settings"],
        correct: 1,
        note: "Supernatural beings help cultures explain the unknown and communicate shared values or beliefs.",
      },
    ],
  },
  {
    id: "poetry-voice",
    title: "Poetry & Voice",
    topic: "Poetry",
    description: "Explore rhyme, rhythm, speaker, tone, and figurative language in poems.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      { id: "poetry-1", question: "What is the speaker in a poem?", answers: ["The author of every poem", "The imaginary voice presenting the poem", "The final reader", "The title of the poem"], correct: 1, note: "The speaker is the voice that communicates the poem and may be different from the poet." },
      { id: "poetry-2", question: "Which lines create an end rhyme?", answers: ["sky / fly", "slow / slowly", "go / going", "run / runner"], correct: 0, note: "End rhyme occurs when the final words of separate lines have similar sounds." },
      { id: "poetry-3", question: "What does tone describe?", answers: ["The poet's attitude toward the subject", "The number of stanzas", "The size of the page", "The order of words in a dictionary"], correct: 0, note: "Tone is the attitude conveyed through word choice and style." },
      { id: "poetry-4", question: "What is a stanza?", answers: ["A group of lines in a poem", "A poem's title", "A type of punctuation", "A character in a story"], correct: 0, note: "A stanza is a grouped section of lines within a poem." },
      { id: "poetry-5", question: "What is a metaphor?", answers: ["A comparison saying one thing is another", "A repeated vowel sound", "A question with no answer", "A poem with one line"], correct: 0, note: "A metaphor identifies one thing as another to reveal a new meaning." },
      { id: "poetry-6", question: "Why might a poet use a short line?", answers: ["To create emphasis, pause, or emotional impact", "To remove all meaning", "To guarantee a rhyme", "To change the genre"], correct: 0, note: "Line length and breaks can control pacing, emphasis, and feeling." }
    ],
  },
  {
    id: "short-fiction",
    title: "Short Fiction Analysis",
    topic: "Short Stories",
    description: "Practice inference, plot structure, characterization, and theme in short fiction.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      { id: "fiction-1", question: "What is an inference?", answers: ["A direct statement", "A conclusion based on evidence and reasoning", "The story's title", "A character's name"], correct: 1, note: "An inference uses textual clues together with prior knowledge to reach a conclusion." },
      { id: "fiction-2", question: "Which event usually begins the central conflict?", answers: ["Inciting incident", "Resolution", "Exposition", "Epilogue"], correct: 0, note: "The inciting incident disrupts the normal situation and starts the central action." },
      { id: "fiction-3", question: "What is the climax?", answers: ["The final explanation", "The point of greatest tension", "The opening description", "The list of characters"], correct: 1, note: "The climax is the high point where the central conflict reaches a decisive turning point." },
      { id: "fiction-4", question: "How can a writer reveal a character indirectly?", answers: ["Through actions, dialogue, thoughts, and effects on others", "Only through the title", "By stating the word count", "By describing the page layout"], correct: 0, note: "Indirect characterization lets readers infer traits from behavior and evidence." },
      { id: "fiction-5", question: "What is the resolution?", answers: ["The opening conflict", "The part where the outcome becomes clear", "The strongest image", "The author's biography"], correct: 1, note: "The resolution shows how conflicts and tensions conclude." },
      { id: "fiction-6", question: "A universal lesson or central idea may represent what?", answers: ["Theme", "Setting", "Protagonist", "Plot summary"], correct: 0, note: "Theme is the central idea or insight the story communicates about life or human nature." }
    ],
  },
  {
    id: "argument-writing",
    title: "Argument & Evidence",
    topic: "Informational Writing",
    description: "Build strong claims, evidence, reasoning, and rebuttals.",
    grade: "Grade 9 · English",
    ownerEmail: null,
    questions: [
      { id: "argument-1", question: "What is a claim?", answers: ["An unsupported insult", "A position or argument a writer asks readers to accept", "A source citation", "A concluding image"], correct: 1, note: "A claim clearly states the writer's position on an issue." },
      { id: "argument-2", question: "Which detail is the strongest evidence for a claim?", answers: ["A relevant fact or quoted example", "A personal opinion", "An unrelated story", "A repeated slogan"], correct: 0, note: "Relevant facts, examples, and credible quotations provide support for a claim." },
      { id: "argument-3", question: "What does reasoning explain?", answers: ["How evidence supports the claim", "Only the font choice", "The reader's name", "The conclusion without evidence"], correct: 0, note: "Reasoning connects evidence to the claim and explains why the support matters." },
      { id: "argument-4", question: "What is a counterclaim?", answers: ["A claim that agrees completely", "An opposing position the argument addresses", "A repeated fact", "A title"], correct: 1, note: "A counterclaim presents another viewpoint that the writer can acknowledge or refute." },
      { id: "argument-5", question: "Why should a writer cite credible sources?", answers: ["To increase trust and allow readers to verify evidence", "To make every sentence longer", "To avoid choosing a claim", "To replace reasoning"], correct: 0, note: "Credible citations show where evidence comes from and help readers evaluate it." },
      { id: "argument-6", question: "What belongs in a strong conclusion?", answers: ["A new unsupported claim", "A restatement of the position and why it matters", "The full source text", "A different topic"], correct: 1, note: "A conclusion reinforces the central position and leaves the reader with a clear takeaway." }
    ],
  },
];

const isValidQuest = (quest) =>
  quest &&
  typeof quest.id === "string" &&
  typeof quest.title === "string" &&
  typeof quest.topic === "string" &&
  typeof quest.description === "string" &&
  typeof quest.grade === "string" &&
  (typeof quest.ownerEmail === "string" || quest.ownerEmail === null) &&
  Array.isArray(quest.questions) &&
  quest.questions.every(validQuestion);

const readQuests = () => {
  try {
    const stored = window.localStorage.getItem(questStorageKey);
    if (stored) {
      const parsedQuests = JSON.parse(stored);
      if (Array.isArray(parsedQuests) && parsedQuests.every(isValidQuest)) {
        const systemQuestIds = new Set(defaultQuests.map((quest) => quest.id));
        const customQuests = parsedQuests.filter((quest) => !systemQuestIds.has(quest.id));
        return [...defaultQuests, ...customQuests];
      }
    }

    const legacyQuestions = window.localStorage.getItem("bloom-literature-questions");
    if (legacyQuestions) {
      const parsedQuestions = JSON.parse(legacyQuestions);
      if (Array.isArray(parsedQuestions) && parsedQuestions.length && parsedQuestions.every(validQuestion)) {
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

const emptyQuestionForm = () => ({
  question: "",
  answers: ["", "", "", ""],
  correct: 0,
  note: "",
});

const emptyQuestForm = () => ({
  title: "",
  topic: "",
  description: "",
});

function App() {
  const [user, setUser] = useState(() => {
    try {
      return getLocalSession();
    } catch {
      return "";
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quests, setQuests] = useState(readQuests);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [page, setPage] = useState(() => window.localStorage.getItem("activePage") || "home");
  const [selectedQuestId, setSelectedQuestId] = useState("literary-elements");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [activeNav, setActiveNav] = useState(() => window.localStorage.getItem("activeNav") || "Home");
  const [notice, setNotice] = useState("");
  const [questionForm, setQuestionForm] = useState(emptyQuestionForm);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questForm, setQuestForm] = useState(emptyQuestForm);
  const [questSearch, setQuestSearch] = useState("");
  const [questFilter, setQuestFilter] = useState("All");

  const selectedQuest = quests.find((quest) => quest.id === selectedQuestId) || null;
  const quizQuestions = selectedQuest?.questions || [];
  const canManageSelectedQuest = Boolean(selectedQuest && user && selectedQuest.ownerEmail === user.email);

  const openQuest = (questId) => {
    setSelectedQuestId(questId);
    const quest = quests.find((item) => item.id === questId);
    if (!quest || quest.questions.length === 0) {
      setNotice("Add at least one question before starting the quest.");
      setPage("quests");
      return;
    }
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
    setPage("quiz");
    setActiveNav("Quests");
  };

  const openQuestList = () => {
    setPage("quests");
    setActiveNav("Quests");
    setNotice("");
  };

  const openQuestManager = (questId) => {
    const quest = quests.find((item) => item.id === questId);
    setSelectedQuestId(questId);
    setNotice("");
    setQuestionForm(emptyQuestionForm());
    setEditingQuestionId(null);
    if (quest?.ownerEmail !== user.email) {
      setPage("quests");
      setNotice("Only the person who created this quest can manage it.");
      return;
    }
    setPage("manage");
  };

  const saveQuests = (nextQuests) => {
    setQuests(nextQuests);
    try {
      window.localStorage.setItem(questStorageKey, JSON.stringify(nextQuests));
      setNotice("");
    } catch {
      setNotice("Your changes are active for this session but could not be saved in this browser.");
    }
  };

  const startCreatingQuest = () => {
    setQuestForm(emptyQuestForm());
    setNotice("");
    setPage("new-quest");
  };

  const createQuest = (event) => {
    event.preventDefault();
    const title = questForm.title.trim();
    const topic = questForm.topic.trim();
    const description = questForm.description.trim();
    if (!title || !topic || !description) {
      setNotice("Add a title, topic, and short description for your quest.");
      return;
    }
    const quest = {
      id: `quest-${Date.now()}`,
      title,
      topic,
      description,
      grade: "Grade 9 · English",
      ownerEmail: user.email,
      questions: [],
    };
    saveQuests([...quests, quest]);
    setSelectedQuestId(quest.id);
    setQuestionForm(emptyQuestionForm());
    setEditingQuestionId(null);
    setPage("manage");
    setActiveNav("Quests");
  };

  const openQuestionForm = (question = null) => {
    if (!canManageSelectedQuest) {
      setNotice("Only the person who created this quest can edit its questions.");
      return;
    }
    setEditingQuestionId(question?.id || null);
    setQuestionForm(question ? {
      question: question.question,
      answers: [...question.answers],
      correct: question.correct,
      note: question.note,
    } : emptyQuestionForm());
    setNotice("");
  };

  const submitQuestion = (event) => {
    event.preventDefault();
    if (!canManageSelectedQuest) {
      setNotice("Only the person who created this quest can edit its questions.");
      return;
    }
    const cleanQuestion = questionForm.question.trim();
    const cleanAnswers = questionForm.answers.map((answer) => answer.trim());
    const cleanNote = questionForm.note.trim();
    if (!cleanQuestion || cleanAnswers.some((answer) => !answer) || !cleanNote) {
      setNotice("Please fill in the question, all four answers, and the explanation.");
      return;
    }
    const updatedQuestion = {
      id: editingQuestionId || `literature-${Date.now()}`,
      question: cleanQuestion,
      answers: cleanAnswers,
      correct: Number(questionForm.correct),
      note: cleanNote,
    };
    const nextQuestions = editingQuestionId
      ? quizQuestions.map((question) => question.id === editingQuestionId ? updatedQuestion : question)
      : [...quizQuestions, updatedQuestion];
    saveQuests(quests.map((quest) => quest.id === selectedQuestId ? { ...quest, questions: nextQuestions } : quest));
    setQuestionForm(emptyQuestionForm());
    setEditingQuestionId(null);
  };

  const deleteQuestion = (question) => {
    if (!canManageSelectedQuest) {
      setNotice("Only the person who created this quest can edit its questions.");
      return;
    }
    if (quizQuestions.length === 1) {
      setNotice("Keep at least one question in your literature quest.");
      return;
    }
    if (!window.confirm("Delete this question from your literature quest?")) return;
    saveQuests(quests.map((quest) => quest.id === selectedQuestId
      ? { ...quest, questions: quest.questions.filter((item) => item.id !== question.id) }
      : quest));
  };

  const deleteQuest = (quest) => {
    if (quest.ownerEmail !== user.email) {
      setNotice("Only the person who created this quest can delete it.");
      return;
    }
    if (!window.confirm(`Delete "${quest.title}" and all its questions?`)) return;
    saveQuests(quests.filter((item) => item.id !== quest.id));
  };

  const authenticate = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice("");
    try {
      if (isSignUp) {
        const account = await createLocalAccount({
          name: nameInput,
          email: emailInput,
          password: passwordInput,
        });
        setUser(account);
        setPasswordInput("");
      } else {
        const account = await signInLocalAccount({
          email: emailInput.trim(),
          password: passwordInput,
        });
        setUser(account);
      }
    } catch (error) {
      setNotice(`Could not ${isSignUp ? "create your account" : "sign in"}: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const chooseAnswer = (index) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === quizQuestions[questionIndex].correct) {
      setScore((current) => current + 25);
      addXp(25);
    }
  };

  const nextQuestion = () => {
    if (questionIndex === quizQuestions.length - 1) {
      setCompleted(true);
      recordDailyStudy();
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelectedAnswer(null);
  };

  const signOut = () => {
    try {
      signOutLocalAccount();
      setUser("");
      setPage("home");
      setActiveNav("Home");
    } catch (error) {
      setNotice(`Could not sign out: ${error.message}`);
    }
  };

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "toownspace-quests") {
        setQuests(readQuests());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    const storedPage = window.localStorage.getItem("activePage");
    const storedNav = window.localStorage.getItem("activeNav");
    if (storedPage) setPage(storedPage);
    if (storedNav) setActiveNav(storedNav);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("activePage", page);
    window.localStorage.setItem("activeNav", activeNav);
  }, [page, activeNav]);

  useEffect(() => {
    window.localStorage.setItem("toownspace-active-page", page);
  }, [page]);

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-story">
          <div className="brand"><span className="brand-mark">T</span> ToOwnSpace</div>
          <div className="story-copy">
            <span className="eyebrow"><span className="sparkle">✳</span> LEARNING IS BETTER TOGETHER</span>
            <h1>Small steps.<br />Big <span>aha</span> moments.</h1>
            <p>Your learning journey, made a little more joyful — and a lot more social.</p>
            <div className="story-art" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="sun">✳</div><div className="plant plant-one">✿</div>
              <div className="plant plant-two">✦</div><div className="art-note">grow at your own pace</div>
            </div>
          </div>
          <div className="auth-footer">A little progress, every day. <span>✿</span></div>
        </section>
        <section className="auth-panel">
          <div className="auth-panel-inner">
            <div className="mobile-brand brand"><span className="brand-mark">T</span> ToOwnSpace</div>
            <div className="auth-heading">
              <span className="eyebrow">{isSignUp ? "YOUR NEXT CHAPTER STARTS HERE" : "WELCOME BACK, LEARNER"}</span>
              <h2>{isSignUp ? "Create your account" : "Let’s pick up where you left off."}</h2>
              <p>{isSignUp ? "Make a little space for learning." : "Your study buddies are saving you a seat."}</p>
            </div>
            <form className="auth-form" onSubmit={authenticate}>
              {isSignUp && (
                <label>
                  Your name
                  <input autoComplete="name" value={nameInput} onChange={(event) => setNameInput(event.target.value)} placeholder="e.g. Alex Morgan" required />
                </label>
              )}
              <label>
                Email address
                <input type="email" autoComplete="email" value={emailInput} onChange={(event) => setEmailInput(event.target.value)} placeholder="you@example.com" required />
              </label>
              <label>
                Password
                <input type="password" autoComplete={isSignUp ? "new-password" : "current-password"} value={passwordInput} onChange={(event) => setPasswordInput(event.target.value)} placeholder="Enter any password" required />
              </label>
              {notice && <p className="notice" role="status">{notice}</p>}
              <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : isSignUp ? "Create my account" : "Sign in"} {!isSubmitting && <span>→</span>}</button>
            </form>
            <div className="auth-switch">
              {isSignUp ? "Already part of the garden?" : "New to ToOwnSpace?"}{" "}
              <button type="button" onClick={() => { setIsSignUp(!isSignUp); setNotice(""); }}>
                {isSignUp ? "Sign in" : "Create an account"}
              </button>
            </div>
            <div className="auth-terms">Use any password you like. Your account is saved in this browser on this device.</div>
          </div>
        </section>
      </main>
    );
  }

  const question = quizQuestions[questionIndex];
  const featuredQuest = quests[0] || null;
  const progress = readProgress();
  const filteredQuests = quests.filter((quest) => {
    const matchesTopic = questFilter === "All" || quest.topic === questFilter;
    const searchText = `${quest.title} ${quest.topic} ${quest.description}`.toLowerCase();
    return matchesTopic && searchText.includes(questSearch.toLowerCase().trim());
  });

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand sidebar-brand" onClick={() => { setPage("home"); setActiveNav("Home"); }}><span className="brand-mark">T</span> ToOwnSpace</button>
        <div className="workspace-label">YOUR SPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {["Home", "Quests", "Study rooms", "Friends", "Progress"].map((item, index) => (
            <button key={item} className={`nav-item ${activeNav === item ? "active" : ""}`} onClick={() => {
              setActiveNav(item);
              if (item === "Quests") openQuestList();
              else if (item === "Home") setPage("home");
              else if (item === "Study rooms") { setPage("rooms"); setNotice(""); }
              else if (item === "Friends") { setPage("friends"); setNotice(""); }
              else { setPage("progress"); setNotice(""); }
            }}>
              <span className="nav-icon">{["⌂", "✳", "▧", "♡", "♨"][index]}</span>{item}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-invite">
            <div className="invite-icon">✷</div>
            <h3>Better together</h3>
            <p>Invite a friend and earn 50 petals each.</p>
            <button onClick={() => { setPage("friends"); setActiveNav("Friends"); }}>Invite a friend <span>↗</span></button>
          </div>
          <button className="profile-button" onClick={signOut}>
            <span className="avatar avatar-you">{user.name.charAt(0)}</span>
            <span className="profile-name">{user.name}<small>Seedling · Level {progress.level}</small></span>
            <span className="profile-menu">···</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Your space <span>/</span> <strong>{page === "quiz" ? selectedQuest?.title || "Quest" : page === "manage" ? `${selectedQuest?.title || "Quest"} editor` : page === "new-quest" ? "Create a quest" : page === "quests" ? "Quests" : page === "rooms" ? "Study rooms" : page === "friends" ? "Friends" : page === "progress" ? "Progress" : "Overview"}</strong></div>
          <div className="topbar-right">
            <div className="streak-pill"><span>♨</span> {progress.streak} day streak</div>
            <button className="icon-button" aria-label="Notifications" onClick={() => setNotice("You’re all caught up on notifications.")}>♧<i /></button>
            <button className="avatar avatar-small" aria-label={`${user.name}'s account`} onClick={signOut}>{user.name.charAt(0)}</button>
          </div>
        </header>

        {page === "home" && (
          <div className="page-wrap">
            <section className="welcome-row">
              <div><div className="eyebrow">MONDAY, OCTOBER 6, 2026 <span className="welcome-spark">✳</span></div><h1>Good morning, {user.name.split(" ")[0]} <span>☀</span></h1><p>A fresh week is a fresh chance to grow. You’ve got this.</p></div>
              <button className="button button-primary" onClick={openQuestList}>Explore quests <span>→</span></button>
            </section>
            <section className="stats-grid" aria-label="Learning stats">
              <article className="stat-card"><div className="stat-icon icon-lilac">✳</div><div><span className="stat-label">TOTAL PETALS</span><strong>1,240</strong><small className="positive">↑ 120 this week</small></div><span className="stat-decoration">✳</span></article>
              <article className="stat-card"><div className="stat-icon icon-peach">♨</div><div><span className="stat-label">DAY STREAK</span><strong>3 days</strong><small>Your longest is 8 days</small></div><span className="stat-decoration">⌁</span></article>
              <article className="stat-card"><div className="stat-icon icon-mint">◷</div><div><span className="stat-label">TIME LEARNED</span><strong>4.5 hrs</strong><small className="positive">↑ 35 min this week</small></div><span className="stat-decoration">⌁</span></article>
            </section>
            <section className="dashboard-grid">
              <div className="main-column">
                <div className="section-heading"><div><span className="eyebrow">PICK UP YOUR PACE</span><h2>Keep growing</h2></div><button className="text-link" onClick={openQuestList}>All quests <span>→</span></button></div>
                {featuredQuest && <article className="quest-card">
                  <div className="quest-illustration"><div className="cell cell-one">✿</div><div className="cell cell-two">✦</div><div className="cell cell-three">✳</div><span>✧</span></div>
                  <div className="quest-info"><div className="quest-topline"><span className="tag tag-green">{featuredQuest.grade.toUpperCase()}</span><span className="quest-time">◷ &nbsp;12 min</span></div><h3>{featuredQuest.title}</h3><p>English <span>·</span> {featuredQuest.topic}</p><div className="progress-meta"><span>QUEST QUESTIONS</span><span>{featuredQuest.questions.length} questions</span></div><div className="progress-track"><span style={{ width: featuredQuest.questions.length ? "22%" : "0%" }} /></div><div className="quest-actions"><button className="button button-light" onClick={() => openQuest(featuredQuest.id)}>Start quest <span>→</span></button><button className="edit-questions-link" onClick={openQuestList}>Browse topics</button></div></div>
                </article>}
                <div className="section-heading room-heading"><div><span className="eyebrow">LEARN BETTER, TOGETHER</span><h2>Your study rooms</h2></div><button className="text-link" onClick={() => { setPage("rooms"); setActiveNav("Study rooms"); }}>See all <span>→</span></button></div>
                <div className="room-cards">
                  <button type="button" className="room-card room-lilac" onClick={() => { setPage("rooms"); setActiveNav("Study rooms"); }}><div className="room-card-top"><span className="room-symbol">◌</span><span className="online-dot">● 3 online</span></div><h3>Lit Circle</h3><p>English · Short stories</p><div className="avatar-stack"><span className="avatar avatar-a">M</span><span className="avatar avatar-b">J</span><span className="avatar avatar-c">S</span><span className="avatar-count">+2</span></div></button>
                  <button type="button" className="room-card room-peach" onClick={() => { setPage("rooms"); setActiveNav("Study rooms"); }}><div className="room-card-top"><span className="room-symbol">⌘</span><span className="online-dot">● 1 online</span></div><h3>Math & Matcha</h3><p>Algebra · Practice room</p><div className="avatar-stack"><span className="avatar avatar-d">A</span><span className="avatar avatar-e">K</span><span className="avatar-count">+4</span></div></button>
                  <button className="room-card room-add" onClick={() => { setPage("rooms"); setActiveNav("Study rooms"); }}><span className="add-circle">+</span><strong>Find your people</strong><span>Join a room or start one</span></button>
                </div>
              </div>
              <aside className="right-column">
                <article className="buddy-card">
                  <div className="card-title"><div><span className="eyebrow">YOUR LEARNING CIRCLE</span><h2>Study buddies <span className="count-pill">4</span></h2></div><button aria-label="See all friends" onClick={() => { setPage("friends"); setActiveNav("Friends"); }}>···</button></div>
                  <div className="buddy-list">
                    <div className="buddy-row"><span className="avatar avatar-a">M</span><div className="buddy-name">Mia Chen<small><i className="status-online" /> Reading a short story</small></div><span className="buddy-petal">✳ 860</span></div>
                    <div className="buddy-row"><span className="avatar avatar-b">J</span><div className="buddy-name">Jay Patel<small><i className="status-online" /> On a 5-day streak</small></div><span className="buddy-petal">✳ 720</span></div>
                    <div className="buddy-row"><span className="avatar avatar-c">S</span><div className="buddy-name">Sofia Reyes<small><i className="status-away" /> Last seen 2h ago</small></div><span className="buddy-petal">✳ 540</span></div>
                  </div>
                  <button className="buddy-cta" onClick={() => { setPage("friends"); setActiveNav("Friends"); }}>View your circle <span>→</span></button>
                </article>
                <article className="weekly-card">
                  <div className="weekly-title"><span className="eyebrow">YOUR WEEK</span><span className="week-label">Oct 6 – 12</span></div>
                  <div className="week-days">{["M", "T", "W", "T", "F", "S", "S"].map((day, i) => <div className={`day-item ${i === 0 ? "day-current" : ""}`} key={`${day}-${i}`}><span>{day}</span><i className={i < 3 ? "day-done" : ""}>{i < 3 ? "✓" : ""}</i></div>)}</div>
                  <div className="weekly-goal"><span className="goal-icon">✿</span><div><strong>3 of 5 days</strong><small>Daily learning goal</small></div><span className="goal-arrow">→</span></div>
                </article>
                <div className="quote-card"><span>“</span><p>Learning is a garden.<br />Friends help it bloom.</p><small>A LITTLE REMINDER FOR YOU</small><i>✿</i></div>
              </aside>
            </section>
          </div>
        )}

        {page === "quests" && (
          <div className="page-wrap simple-page quest-library-page">
            <div className="quest-library-heading">
              <div><div className="eyebrow">GRADE 9 · ENGLISH</div><h1>Choose your next quest</h1><p className="simple-intro">Explore literature topics and earn petals as you learn.</p></div>
              <button className="button button-primary" onClick={startCreatingQuest}>＋ Create a quest</button>
            </div>
            {notice && <p className="notice page-notice" role="status">{notice}</p>}
            <div className="quest-library-toolbar">
              <label className="quest-search"><span>⌕</span><input value={questSearch} onChange={(event) => setQuestSearch(event.target.value)} placeholder="Search topics or quests" /></label>
              <div className="quest-filter-list" aria-label="Filter quests by topic">
                {["All", "Literary Elements", "Literary Devices", "Poetry", "Short Stories", "Informational Writing", "Mythos"].map((topic) => (
                  <button type="button" key={topic} className={questFilter === topic ? "active" : ""} onClick={() => setQuestFilter(topic)}>{topic}</button>
                ))}
              </div>
              <span className="quest-result-count">{filteredQuests.length} quests</span>
            </div>
            <div className="quest-library-grid">
              {filteredQuests.length === 0 ? (
                <div className="quest-empty-state"><span>⌕</span><h2>No quests found</h2><p>Try a different topic or clear your search.</p><button type="button" className="button button-light" onClick={() => { setQuestSearch(""); setQuestFilter("All"); }}>Clear filters</button></div>
              ) : filteredQuests.map((quest) => {
                const canManage = quest.ownerEmail === user.email;
                return (
                  <article className="quest-library-card" key={quest.id}>
                    <div className="quest-library-card-top">
                      <span className="quest-library-icon" aria-hidden="true">✿</span>
                      <span className="tag tag-green">{quest.grade.toUpperCase()}</span>
                    </div>
                    <div className="quest-card-copy">
                      <span className="eyebrow quest-topic-label">{quest.topic}</span>
                      <h2>{quest.title}</h2>
                      <p>{quest.description}</p>
                    </div>
                    <div className="quest-library-meta"><span>✦ {quest.questions.length} questions</span><span>{canManage ? "Created by you" : "Literature quest"}</span></div>
                    <div className="quest-library-actions">
                      <button className="button button-light" onClick={() => openQuest(quest.id)} disabled={quest.questions.length === 0}>Start quest <span>→</span></button>
                      {canManage
                        ? <button className="edit-questions-link" onClick={() => openQuestManager(quest.id)}>Manage</button>
                        : <span className="quest-readonly-label">Read-only</span>}
                    </div>
                    {canManage && <button className="delete-quest-button" onClick={() => deleteQuest(quest)}>Delete</button>}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {page === "new-quest" && (
          <div className="page-wrap simple-page question-editor-page">
            <button className="back-link" onClick={openQuestList}>← &nbsp;Back to quests</button>
            <div className="editor-heading">
              <div><div className="eyebrow">YOUR QUEST · YOUR QUESTIONS</div><h1>Create a literature quest</h1><p className="simple-intro">You’ll be the quest owner and can add questions or manage the quest later.</p></div>
            </div>
            {notice && <p className="notice page-notice" role="status">{notice}</p>}
            <section className="question-form-card quest-create-form-card">
              <form className="question-form" onSubmit={createQuest}>
                <label>Quest title<input value={questForm.title} onChange={(event) => setQuestForm({ ...questForm, title: event.target.value })} placeholder="e.g. Myths and heroes" required /></label>
                <label>Topic<input value={questForm.topic} onChange={(event) => setQuestForm({ ...questForm, topic: event.target.value })} placeholder="e.g. Mythos, poetry, literary devices" required /></label>
                <label>Description<textarea value={questForm.description} onChange={(event) => setQuestForm({ ...questForm, description: event.target.value })} placeholder="What will learners explore in this quest?" rows="3" required /></label>
                <div className="question-form-actions"><button className="button button-primary" type="submit">Create quest <span>→</span></button><button className="cancel-edit-button" type="button" onClick={openQuestList}>Cancel</button></div>
              </form>
            </section>
          </div>
        )}

        {page === "quiz" && selectedQuest && (
          <div className="quiz-page">
            <button className="back-link" onClick={openQuestList}>← &nbsp;Back to quests</button>
            {!completed ? (
              <section className="quiz-card">
                <div className="quiz-head"><span className="eyebrow">{selectedQuest.grade.toUpperCase()} · {selectedQuest.topic.toUpperCase()} · {String(questionIndex + 1).padStart(2, "0")} OF {String(quizQuestions.length).padStart(2, "0")}</span><span className="quiz-points">✳ &nbsp;{score} petals</span></div>
                <div className="quiz-progress">{quizQuestions.map((_, i) => <span key={i} className={i <= questionIndex ? "filled" : ""} />)}</div>
                <div className="quiz-body">
                  <div className="quiz-art" aria-hidden="true">✦</div>
                  <span className="eyebrow">QUICK CHECK</span>
                  <h1>{question.question}</h1>
                  <p>{selectedQuest.description} Choose the best answer to earn petals.</p>
                  <div className="answer-list">
                    {question.answers.map((answer, i) => {
                      const isCorrect = i === question.correct;
                      const isSelected = selectedAnswer === i;
                      let className = "answer-option";
                      if (isSelected) className += " answer-selected";
                      if (selectedAnswer !== null && isCorrect) className += " answer-correct";
                      else if (isSelected) className += " answer-wrong";
                      return <button key={answer} className={className} type="button" aria-pressed={isSelected} onClick={() => chooseAnswer(i)}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span className="answer-text">{answer}</span><span className="answer-indicator">{selectedAnswer !== null && isCorrect ? "✓" : selectedAnswer === i ? "×" : ""}</span></button>;
                    })}
                  </div>
                  {selectedAnswer !== null && <div className={`answer-feedback ${selectedAnswer === question.correct ? "feedback-good" : "feedback-try"}`} role="status"><strong>{selectedAnswer === question.correct ? "Lovely work! +25 petals" : "Not quite — try the next idea."}</strong>{selectedAnswer === question.correct && <span>{question.note}</span>}</div>}
                  <div className="quiz-actions"><span>✳ &nbsp;A little progress goes a long way</span><button className="button button-primary" disabled={selectedAnswer === null} onClick={nextQuestion}>{questionIndex === quizQuestions.length - 1 ? "Finish quest" : "Next question"} <span>→</span></button></div>
                </div>
              </section>
            ) : (
              <section className="completion-card"><div className="completion-flower">✿</div><span className="eyebrow">QUEST COMPLETE · {selectedQuest.topic.toUpperCase()}</span><h1>You’re growing beautifully.</h1><p>You answered {score / 25} of {quizQuestions.length} questions correctly and earned <strong>{score} petals</strong>.</p><div className="completion-stats"><span><strong>{score}</strong><small>petals earned</small></span><span><strong>{quizQuestions.length}/{quizQuestions.length}</strong><small>questions explored</small></span><span><strong>+1</strong><small>day streak</small></span></div><button className="button button-primary" onClick={openQuestList}>More quests <span>→</span></button></section>
            )}
            <div className="quiz-buddy-note"><span className="avatar avatar-a">M</span><span><strong>Mia is learning with you</strong><small>Send her a high five after your quest!</small></span><span className="high-five">✋</span></div>
          </div>
        )}

        {page === "manage" && selectedQuest && canManageSelectedQuest && (
          <div className="page-wrap simple-page question-editor-page">
            <button className="back-link" onClick={openQuestList}>← &nbsp;Back to quests</button>
            <div className="editor-heading">
              <div><div className="eyebrow">{selectedQuest.grade.toUpperCase()} · {selectedQuest.topic.toUpperCase()}</div><h1>{selectedQuest.title}</h1><p className="simple-intro">{selectedQuest.description} Add or edit questions for this quest.</p></div>
              <button className="button button-primary" onClick={() => openQuestionForm()}>＋ Add a question</button>
            </div>

            {notice && <p className="notice page-notice" role="status">{notice}</p>}
            <div className="editor-layout">
              <section className="question-list">
                <div className="editor-section-heading"><div><span className="eyebrow">YOUR QUEST</span><h2>{quizQuestions.length} {quizQuestions.length === 1 ? "question" : "questions"}</h2></div></div>
                {quizQuestions.length === 0 && <div className="empty-questions">No questions yet. Add your first question to make this quest playable.</div>}
                {quizQuestions.map((item, index) => (
                  <article className="question-manage-card" key={item.id}>
                    <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
                    <div className="question-manage-content"><h3>{item.question}</h3><p><strong>Answer:</strong> {item.answers[item.correct]}</p></div>
                    <div className="question-manage-actions"><button className="edit-questions-link" onClick={() => openQuestionForm(item)}>Edit</button><button className="delete-question-button" onClick={() => deleteQuestion(item)}>Delete</button></div>
                  </article>
                ))}
              </section>

              <section className="question-form-card">
                <div className="editor-section-heading"><div><span className="eyebrow">{editingQuestionId ? "UPDATE YOUR QUEST" : "MAKE A NEW QUESTION"}</span><h2>{editingQuestionId ? "Edit question" : "Add a question"}</h2></div></div>
                <form className="question-form" onSubmit={submitQuestion}>
                  <label>Question<textarea value={questionForm.question} onChange={(event) => setQuestionForm({ ...questionForm, question: event.target.value })} placeholder="Write a question about a story or literary element…" rows="3" required /></label>
                  <fieldset><legend>Answer choices</legend>{questionForm.answers.map((answer, index) => <label className="answer-input-row" key={index}><span>{String.fromCharCode(65 + index)}</span><input value={answer} onChange={(event) => setQuestionForm({ ...questionForm, answers: questionForm.answers.map((item, answerIndex) => answerIndex === index ? event.target.value : item) })} placeholder={`Answer choice ${index + 1}`} required /></label>)}</fieldset>
                  <label>Correct answer<select value={questionForm.correct} onChange={(event) => setQuestionForm({ ...questionForm, correct: Number(event.target.value) })}>{questionForm.answers.map((answer, index) => <option value={index} key={index}>{String.fromCharCode(65 + index)} — {answer.trim() || `Answer choice ${index + 1}`}</option>)}</select></label>
                  <label>Explanation<textarea value={questionForm.note} onChange={(event) => setQuestionForm({ ...questionForm, note: event.target.value })} placeholder="Explain why this answer is correct…" rows="3" required /></label>
                  <div className="question-form-actions"><button className="button button-primary" type="submit">{editingQuestionId ? "Save changes" : "Add to quest"} <span>→</span></button>{editingQuestionId && <button className="cancel-edit-button" type="button" onClick={() => openQuestionForm()}>Cancel</button>}</div>
                </form>
              </section>
            </div>
          </div>
        )}

        {page === "rooms" && <RoomsPage user={user} notice={notice} setNotice={setNotice} />}

        {page === "friends" && <FriendsPage notice={notice} setNotice={setNotice} />}

        {page === "progress" && <ProgressPage />}
      </main>
    </div>
  );
}

export default App;
