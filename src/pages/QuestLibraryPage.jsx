import React from "react";

export default function QuestLibraryPage({ quests, user, notice, onCreate, onStart, onManage, onDelete }) {
  return (
    <div className="page-wrap simple-page quest-library-page">
      <div className="quest-library-heading">
        <div><div className="eyebrow">GRADE 9 · ENGLISH</div><h1>Choose your next quest</h1><p className="simple-intro">Explore literature topics and earn petals as you learn.</p></div>
        <button className="button button-primary" onClick={onCreate}>＋ Create a quest</button>
      </div>
      {notice && <p className="notice page-notice" role="status">{notice}</p>}
      <div className="quest-library-grid">
        {quests.map((quest) => {
          const canManage = quest.ownerEmail === user.email;
          return (
            <article className="quest-library-card" key={quest.id}>
              <div className="quest-library-card-top"><span className="quest-library-icon">✿</span><span className="tag tag-green">{quest.grade.toUpperCase()}</span></div>
              <span className="eyebrow quest-topic-label">{quest.topic}</span>
              <h2>{quest.title}</h2>
              <p>{quest.description}</p>
              <div className="quest-library-meta"><span>✳ &nbsp;{quest.questions.length} {quest.questions.length === 1 ? "question" : "questions"}</span><span>{canManage ? "Created by you" : "Literature quest"}</span></div>
              <div className="quest-library-actions">
                <button className="button button-light" onClick={() => onStart(quest.id)} disabled={quest.questions.length === 0}>Start quest <span>→</span></button>
                {canManage
                  ? <button className="edit-questions-link" onClick={() => onManage(quest.id)}>Manage quest</button>
                  : <span className="quest-readonly-label">Read-only</span>}
              </div>
              {canManage && <button className="delete-quest-button" onClick={() => onDelete(quest)}>Delete quest</button>}
            </article>
          );
        })}
      </div>
    </div>
  );
}
