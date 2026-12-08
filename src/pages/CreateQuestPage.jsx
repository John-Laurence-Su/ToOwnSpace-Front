import React, { useState } from "react";

export default function CreateQuestPage({ notice, onCreate, onCancel }) {
  const [questForm, setQuestForm] = useState({ title: "", topic: "", description: "" });

  const submit = (event) => {
    event.preventDefault();
    const title = questForm.title.trim();
    const topic = questForm.topic.trim();
    const description = questForm.description.trim();
    if (!title || !topic || !description) {
      onCreate(null);
      return;
    }
    onCreate({ title, topic, description });
  };

  return (
    <div className="page-wrap simple-page question-editor-page">
      <button className="back-link" onClick={onCancel}>← &nbsp;Back to quests</button>
      <div className="editor-heading">
        <div><div className="eyebrow">YOUR QUEST · YOUR QUESTIONS</div><h1>Create a literature quest</h1><p className="simple-intro">You’ll be the quest owner and can add questions or manage the quest later.</p></div>
      </div>
      {notice && <p className="notice page-notice" role="status">{notice}</p>}
      <section className="question-form-card quest-create-form-card">
        <form className="question-form" onSubmit={submit}>
          <label>Quest title<input value={questForm.title} onChange={(event) => setQuestForm({ ...questForm, title: event.target.value })} placeholder="e.g. Myths and heroes" required /></label>
          <label>Topic<input value={questForm.topic} onChange={(event) => setQuestForm({ ...questForm, topic: event.target.value })} placeholder="e.g. Mythos, poetry, literary devices" required /></label>
          <label>Description<textarea value={questForm.description} onChange={(event) => setQuestForm({ ...questForm, description: event.target.value })} placeholder="What will learners explore in this quest?" rows="3" required /></label>
          <div className="question-form-actions"><button className="button button-primary" type="submit">Create quest <span>→</span></button><button className="cancel-edit-button" type="button" onClick={onCancel}>Cancel</button></div>
        </form>
      </section>
    </div>
  );
}
