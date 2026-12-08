import React, { useState } from "react";
import { emptyQuestionForm } from "../data/quests.js";

export default function ManageQuestPage({ quest, notice, onNotice, onSaveQuestion, onDeleteQuestion, onBack }) {
  const [questionForm, setQuestionForm] = useState(emptyQuestionForm);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  const openQuestionForm = (question = null) => {
    setEditingQuestionId(question?.id || null);
    setQuestionForm(question ? {
      question: question.question,
      answers: [...question.answers],
      correct: question.correct,
      note: question.note,
    } : emptyQuestionForm());
    onNotice("");
  };

  const submitQuestion = (event) => {
    event.preventDefault();
    const cleanQuestion = questionForm.question.trim();
    const cleanAnswers = questionForm.answers.map((answer) => answer.trim());
    const cleanNote = questionForm.note.trim();
    if (!cleanQuestion || cleanAnswers.some((answer) => !answer) || !cleanNote) {
      onNotice("Please fill in the question, all four answers, and the explanation.");
      return;
    }
    onSaveQuestion({
      id: editingQuestionId || `literature-${Date.now()}`,
      question: cleanQuestion,
      answers: cleanAnswers,
      correct: Number(questionForm.correct),
      note: cleanNote,
    }, editingQuestionId);
    setQuestionForm(emptyQuestionForm());
    setEditingQuestionId(null);
  };

  const deleteQuestion = (question) => {
    if (quest.questions.length === 1) {
      onNotice("Keep at least one question in your literature quest.");
      return;
    }
    if (window.confirm("Delete this question from your literature quest?")) onDeleteQuestion(question.id);
  };

  return (
    <div className="page-wrap simple-page question-editor-page">
      <button className="back-link" onClick={onBack}>← &nbsp;Back to quests</button>
      <div className="editor-heading">
        <div><div className="eyebrow">{quest.grade.toUpperCase()} · {quest.topic.toUpperCase()}</div><h1>{quest.title}</h1><p className="simple-intro">{quest.description} Add or edit questions for this quest.</p></div>
        <button className="button button-primary" onClick={() => openQuestionForm()}>＋ Add a question</button>
      </div>
      {notice && <p className="notice page-notice" role="status">{notice}</p>}
      <div className="editor-layout">
        <section className="question-list">
          <div className="editor-section-heading"><div><span className="eyebrow">YOUR QUEST</span><h2>{quest.questions.length} {quest.questions.length === 1 ? "question" : "questions"}</h2></div></div>
          {quest.questions.length === 0 && <div className="empty-questions">No questions yet. Add your first question to make this quest playable.</div>}
          {quest.questions.map((item, index) => (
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
            <div className="question-form-actions">
              <button className="button button-primary" type="submit">{editingQuestionId ? "Save changes" : "Add to quest"} <span>→</span></button>
              {editingQuestionId && <button className="cancel-edit-button" type="button" onClick={() => openQuestionForm()}>Cancel</button>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
