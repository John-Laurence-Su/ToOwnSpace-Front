import React, { useState } from "react";
import { readRooms, saveRooms, roomQuests, roomQuestChoices, readCustomRoomQuests, saveCustomRoomQuests } from "../lib/featureStore.js";

export default function RoomsPage({ user, notice, setNotice }) {
  const [rooms, setRooms] = useState(readRooms);
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id || "");
  const [createOpen, setCreateOpen] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [topic, setTopic] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [messages, setMessages] = useState(() => [{ id: 1, author: "Mia", text: "Welcome in! What are we studying today?" }]);
  const [joinedRoomId, setJoinedRoomId] = useState("");
  const [roomMessages, setRoomMessages] = useState({
    "lit-circle": [{ id: 1, author: "Mia", text: "Welcome in! What are we studying today?" }],
    "math-matcha": [{ id: 2, author: "Alex", text: "Let’s solve a few algebra problems together." }],
  });
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [challengeAnswer, setChallengeAnswer] = useState(null);
  const [challengeScore, setChallengeScore] = useState(0);
  const [message, setMessage] = useState("");
  const [roomSearch, setRoomSearch] = useState("");
  const [challengeStarted, setChallengeStarted] = useState(false);
  const [selectedQuestId, setSelectedQuestId] = useState("");
  const [customRoomQuests, setCustomRoomQuests] = useState(readCustomRoomQuests);
  const [addQuestOpen, setAddQuestOpen] = useState(false);
  const [memberQuest, setMemberQuest] = useState({ title: "", prompt: "", answers: ["", "", "", ""], correct: 0, explanation: "" });

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId);

  const joinRoom = (room) => {
    setSelectedRoomId(room.id);
    setJoinedRoomId(room.id);
    setSelectedQuestId("");
    setChallengeStarted(false);
    setChallengeIndex(0);
    setChallengeAnswer(null);
    setChallengeScore(0);
    setNotice(`You joined ${room.name}. Start the room challenge whenever you're ready.`);
  };

  const submitRoom = (event) => {
    event.preventDefault();
    if (!roomName.trim() || !topic.trim()) return;
    const room = {
      id: `room-${Date.now()}`,
      name: roomName.trim(),
      topic: topic.trim(),
      visibility,
      online: 1,
      members: [user.name],
    };
    const nextRooms = [...rooms, room];
    setRooms(nextRooms);
    saveRooms(nextRooms);
    setSelectedRoomId(room.id);
    setJoinedRoomId(room.id);
    setChallengeStarted(false);
    setChallengeIndex(0);
    setChallengeAnswer(null);
    setChallengeScore(0);
    setRoomName("");
    setTopic("");
    setCreateOpen(false);
    setNotice(`${room.name} is ready. It is ${visibility}.`);
  };

  const sendRoomMessage = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !selectedRoom) return;
    setRoomMessages((current) => ({
      ...current,
      [selectedRoom.id]: [...(current[selectedRoom.id] || []), { id: Date.now(), author: user.name, text }],
    }));
    setMessage("");
  };

  const defaultQuestChoices = selectedRoom ? (roomQuestChoices[selectedRoom.id] || []) : [];
  const memberQuestChoices = selectedRoom ? (customRoomQuests[selectedRoom.id] || []) : [];
  const availableQuestChoices = [...defaultQuestChoices, ...memberQuestChoices];
  const activeQuestChoice = availableQuestChoices.find((choice) => choice.id === selectedQuestId) || availableQuestChoices[0] || null;
  const selectedRoomQuests = activeQuestChoice?.questions || [];
  const activeRoomQuest = selectedRoomQuests[challengeIndex] || null;

  const chooseRoomAnswer = (answerIndex) => {
    if (challengeAnswer !== null || !activeRoomQuest) return;
    setChallengeAnswer(answerIndex);
    if (answerIndex === activeRoomQuest.correct) setChallengeScore((current) => current + 25);
  };

  const nextRoomChallenge = () => {
    if (challengeIndex >= selectedRoomQuests.length - 1) {
      setChallengeIndex(selectedRoomQuests.length);
      setChallengeAnswer(null);
      return;
    }
    setChallengeIndex((current) => current + 1);
    setChallengeAnswer(null);
  };

  const filteredRooms = rooms.filter((room) => {
    const searchable = `${room.name} ${room.topic}`.toLowerCase();
    return searchable.includes(roomSearch.trim().toLowerCase());
  });

  const submitMemberQuest = (event) => {
    event.preventDefault();
    if (!selectedRoom) return;
    const title = memberQuest.title.trim();
    const prompt = memberQuest.prompt.trim();
    const answers = memberQuest.answers.map((answer) => answer.trim());
    const explanation = memberQuest.explanation.trim();
    if (!title || !prompt || answers.some((answer) => !answer) || !explanation) {
      setNotice("Fill in the quest title, question, all four answers, and explanation.");
      return;
    }
    const choice = {
      id: `member-${Date.now()}`,
      title,
      description: `Created by ${user.name}`,
      icon: "＋",
      questions: [{ id: `member-question-${Date.now()}`, prompt, answers, correct: Number(memberQuest.correct), explanation }],
    };
    const next = { ...customRoomQuests, [selectedRoom.id]: [...(customRoomQuests[selectedRoom.id] || []), choice] };
    setCustomRoomQuests(next);
    saveCustomRoomQuests(next);
    setSelectedQuestId(choice.id);
    setMemberQuest({ title: "", prompt: "", answers: ["", "", "", ""], correct: 0, explanation: "" });
    setAddQuestOpen(false);
    setNotice(`${title} was added to ${selectedRoom.name}.`);
  };

  return (
    <div className="page-wrap simple-page study-rooms-page">
      <div className="room-page-heading">
        <div><div className="eyebrow">FOCUS TOGETHER</div><h1>Study rooms</h1><p className="simple-intro">Drop into a live room, chat with learners, schedule a session, or create a private study circle.</p></div>
        <button className="button button-primary" onClick={() => setCreateOpen(!createOpen)}>＋ Create room</button>
      </div>

      {createOpen && <form className="room-create-panel" onSubmit={submitRoom}>
        <label>Room name<input value={roomName} onChange={(event) => setRoomName(event.target.value)} placeholder="Poetry power hour" required /></label>
        <label>Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="English · Poetry" required /></label>
        <label>Visibility<select value={visibility} onChange={(event) => setVisibility(event.target.value)}><option value="public">Public — discoverable</option><option value="private">Private — invite only</option></select></label>
        <button className="button button-primary" type="submit">Start room</button>
      </form>}

      {notice && <p className="notice page-notice" role="status">{notice}</p>}

      <div className="room-layout">
        {!joinedRoomId ? (
          <div className="room-discovery">
            <div className="room-discovery-head">
              <div><span className="eyebrow">DISCOVER A STUDY CIRCLE</span><h2>Find a room</h2></div>
              <label className="room-search-bar"><span>⌕</span><input value={roomSearch} onChange={(event) => setRoomSearch(event.target.value)} placeholder="Search by room name or topic" /></label>
            </div>

            {filteredRooms.length > 0 ? (
              <div className="room-discovery-grid">
                {filteredRooms.map((room) => (
                  <article className="room-discovery-card" key={room.id}>
                    <div className="room-discovery-card-head"><span className="room-symbol">{room.visibility === "private" ? "◇" : "◌"}</span><span className="tag tag-green">{room.visibility.toUpperCase()}</span></div>
                    <h3>{room.name}</h3>
                    <p>{room.topic}</p>
                    <div className="room-members"><span className="avatar avatar-a">M</span><span className="avatar avatar-b">J</span><span className="avatar avatar-c">S</span><span className="room-member-count">{room.members?.length || 1} members</span></div>
                    <div className="room-card-footer"><span className="room-online">● {room.online} online</span><button type="button" className="button button-primary" onClick={() => joinRoom(room)}>Join room →</button></div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="room-empty-state"><span>⌕</span><h3>No rooms found</h3><p>Try another room name or subject.</p><button type="button" className="button button-light" onClick={() => setRoomSearch("")}>Clear search</button></div>
            )}
          </div>
        ) : selectedRoom && (
          <section className="room-workspace">
            <div className="room-workspace-head">
              <div><span className="tag tag-green">JOINED ROOM</span><h2>{selectedRoom.name}</h2><p>{selectedRoom.topic}</p></div>
              <button type="button" className="button button-light" onClick={() => { setJoinedRoomId(""); setChallengeStarted(false); setChallengeAnswer(null); }}>← All rooms</button>
            </div>

            <div className="room-workspace-grid">
              <section className="room-challenge-panel">
                {!challengeStarted ? (
                  <div className="room-challenge-intro">
                    <span className="room-challenge-flower">✿</span>
                    <span className="eyebrow">CHOOSE A ROOM QUEST</span>
                    <h3>What will {selectedRoom.name} practice today?</h3>
                    <p>Select a quest, then start it when everyone is ready.</p>
                    <div className="room-quest-choice-grid">
                      {availableQuestChoices.map((choice) => (
                        <button type="button" key={choice.id} className={`room-quest-choice ${activeQuestChoice?.id === choice.id ? "selected" : ""}`} onClick={() => { setSelectedQuestId(choice.id); setChallengeIndex(0); setChallengeAnswer(null); setChallengeScore(0); }}>
                          <span className="room-quest-choice-icon">{choice.icon}</span>
                          <strong>{choice.title}</strong>
                          <small>{choice.description}</small>
                          <span>{choice.questions.length} questions</span>
                        </button>
                      ))}
                    </div>
                    <div className="room-challenge-intro-actions">
                      <button type="button" className="button button-primary" disabled={!activeQuestChoice} onClick={() => { setChallengeStarted(true); setChallengeIndex(0); setChallengeAnswer(null); setChallengeScore(0); }}>Start selected quest →</button>
                      <button type="button" className="button button-light" onClick={() => setAddQuestOpen(!addQuestOpen)}>＋ Add a quest</button>
                    </div>
                    {addQuestOpen && (
                      <form className="member-quest-form" onSubmit={submitMemberQuest}>
                        <label>Quest title<input value={memberQuest.title} onChange={(event) => setMemberQuest({ ...memberQuest, title: event.target.value })} placeholder="e.g. Theme review" required /></label>
                        <label>Question<textarea value={memberQuest.prompt} onChange={(event) => setMemberQuest({ ...memberQuest, prompt: event.target.value })} placeholder="Write one question for the group" rows="3" required /></label>
                        <fieldset><legend>Answer choices</legend>{memberQuest.answers.map((answer, index) => <label key={index}><span>{String.fromCharCode(65 + index)}</span><input value={answer} onChange={(event) => setMemberQuest({ ...memberQuest, answers: memberQuest.answers.map((item, answerIndex) => answerIndex === index ? event.target.value : item) })} required /></label>)}</fieldset>
                        <label>Correct answer<select value={memberQuest.correct} onChange={(event) => setMemberQuest({ ...memberQuest, correct: Number(event.target.value) })}>{memberQuest.answers.map((answer, index) => <option key={index} value={index}>{String.fromCharCode(65 + index)} — {answer.trim() || `Answer ${index + 1}`}</option>)}</select></label>
                        <label>Explanation<textarea value={memberQuest.explanation} onChange={(event) => setMemberQuest({ ...memberQuest, explanation: event.target.value })} placeholder="Explain the correct answer" rows="2" required /></label>
                        <div className="member-quest-actions"><button type="submit" className="button button-primary">Add to room →</button><button type="button" className="cancel-edit-button" onClick={() => setAddQuestOpen(false)}>Cancel</button></div>
                      </form>
                    )}
                  </div>
                ) : challengeIndex < selectedRoomQuests.length && activeRoomQuest ? (
                  <>
                    <div className="room-challenge-top"><span className="eyebrow">ROOM CHALLENGE</span><span className="room-score">✳ {challengeScore} pts</span></div>
                    <div className="room-challenge-progress">{selectedRoomQuests.map((_, index) => <span key={index} className={index <= challengeIndex ? "filled" : ""} />)}</div>
                    <span className="room-question-count">QUESTION {challengeIndex + 1} OF {selectedRoomQuests.length}</span>
                    <h3>{activeRoomQuest.prompt}</h3>
                    <div className="room-answer-list">
                      {activeRoomQuest.answers.map((answer, index) => {
                        const isCorrect = index === activeRoomQuest.correct;
                        const isSelected = challengeAnswer === index;
                        const className = `room-answer ${challengeAnswer !== null && isCorrect ? "correct" : ""} ${isSelected && challengeAnswer !== activeRoomQuest.correct ? "wrong" : ""}`;
                        return <button type="button" aria-pressed={isSelected} key={answer} className={className} onClick={() => chooseRoomAnswer(index)}><span>{String.fromCharCode(65 + index)}</span><b className="room-answer-text">{answer}</b>{challengeAnswer !== null && isCorrect ? <b>✓</b> : isSelected ? <b>×</b> : null}</button>;
                      })}
                    </div>
                    {challengeAnswer !== null && challengeAnswer === activeRoomQuest.correct && <div className="room-answer-feedback"><strong>Correct · +25 points</strong><span>{activeRoomQuest.explanation}</span></div>}
                    {challengeAnswer !== null && challengeAnswer !== activeRoomQuest.correct && <div className="room-answer-feedback try"><strong>Not quite — choose again next time</strong></div>}
                    <button type="button" className="button button-primary room-next-button" disabled={challengeAnswer === null} onClick={nextRoomChallenge}>{challengeIndex === selectedRoomQuests.length - 1 ? "Finish challenge" : "Next question"} →</button>
                  </>
                ) : (
                  <div className="room-challenge-complete"><span>✿</span><h3>Room challenge complete</h3><p>You earned <strong>{challengeScore} points</strong> with your study group.</p><button type="button" className="button button-light" onClick={() => { setChallengeStarted(false); setChallengeIndex(0); setChallengeAnswer(null); setChallengeScore(0); }}>Back to room</button></div>
                )}
              </section>

              <section className="room-chat-panel">
                <div className="room-chat-head"><div><span className="eyebrow">GROUP CHAT</span><h3>{selectedRoom.name}</h3></div><span className="room-online">● {selectedRoom.online} online</span></div>
                <div className="room-chat" aria-live="polite">
                  {(roomMessages[selectedRoom.id] || []).map((item) => <div className="chat-message" key={item.id}><span className="avatar avatar-a">{item.author.charAt(0)}</span><div><strong>{item.author}</strong><p>{item.text}</p></div><button type="button" onClick={() => setNotice(`You reacted to ${item.author}'s message.`)}>♡</button></div>)}
                </div>
                <form className="room-chat-form" onSubmit={sendRoomMessage}><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Message ${selectedRoom.name}`} /><button type="submit">Send →</button></form>
              </section>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
