import React from "react";

export default function HomePage({ user, featuredQuest, onNavigate, onOpenQuest }) {
  return (
    <div className="page-wrap">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">MONDAY, OCTOBER 6, 2026 <span className="welcome-spark">✳</span></div>
          <h1>Good morning, {user.name.split(" ")[0]} <span>☀</span></h1>
          <p>A fresh week is a fresh chance to grow. You’ve got this.</p>
        </div>
        <button className="button button-primary" onClick={() => onNavigate("quests")}>Explore quests <span>→</span></button>
      </section>
      <section className="stats-grid" aria-label="Learning stats">
        <article className="stat-card"><div className="stat-icon icon-lilac">✳</div><div><span className="stat-label">TOTAL PETALS</span><strong>1,240</strong><small className="positive">↑ 120 this week</small></div><span className="stat-decoration">✳</span></article>
        <article className="stat-card"><div className="stat-icon icon-peach">♨</div><div><span className="stat-label">DAY STREAK</span><strong>3 days</strong><small>Your longest is 8 days</small></div><span className="stat-decoration">⌁</span></article>
        <article className="stat-card"><div className="stat-icon icon-mint">◷</div><div><span className="stat-label">TIME LEARNED</span><strong>4.5 hrs</strong><small className="positive">↑ 35 min this week</small></div><span className="stat-decoration">⌁</span></article>
      </section>
      <section className="dashboard-grid">
        <div className="main-column">
          <div className="section-heading">
            <div><span className="eyebrow">PICK UP YOUR PACE</span><h2>Keep growing</h2></div>
            <button className="text-link" onClick={() => onNavigate("quests")}>All quests <span>→</span></button>
          </div>
          {featuredQuest && (
            <article className="quest-card">
              <div className="quest-illustration"><div className="cell cell-one">✿</div><div className="cell cell-two">✦</div><div className="cell cell-three">✳</div><span>✧</span></div>
              <div className="quest-info">
                <div className="quest-topline"><span className="tag tag-green">{featuredQuest.grade.toUpperCase()}</span><span className="quest-time">◷ &nbsp;12 min</span></div>
                <h3>{featuredQuest.title}</h3>
                <p>English <span>·</span> {featuredQuest.topic}</p>
                <div className="progress-meta"><span>QUEST QUESTIONS</span><span>{featuredQuest.questions.length} questions</span></div>
                <div className="progress-track"><span style={{ width: featuredQuest.questions.length ? "22%" : "0%" }} /></div>
                <div className="quest-actions">
                  <button className="button button-light" onClick={() => onOpenQuest(featuredQuest.id)}>Start quest <span>→</span></button>
                  <button className="edit-questions-link" onClick={() => onNavigate("quests")}>Browse topics</button>
                </div>
              </div>
            </article>
          )}
          <div className="section-heading room-heading">
            <div><span className="eyebrow">LEARN BETTER, TOGETHER</span><h2>Your study rooms</h2></div>
            <button className="text-link" onClick={() => onNavigate("rooms")}>See all <span>→</span></button>
          </div>
          <div className="room-cards">
            <article className="room-card room-lilac"><div className="room-card-top"><span className="room-symbol">◌</span><span className="online-dot">● 3 online</span></div><h3>Lit Circle</h3><p>English · Short stories</p><div className="avatar-stack"><span className="avatar avatar-a">M</span><span className="avatar avatar-b">J</span><span className="avatar avatar-c">S</span><span className="avatar-count">+2</span></div></article>
            <article className="room-card room-peach"><div className="room-card-top"><span className="room-symbol">⌘</span><span className="online-dot">● 1 online</span></div><h3>Math & Matcha</h3><p>Algebra · Practice room</p><div className="avatar-stack"><span className="avatar avatar-d">A</span><span className="avatar avatar-e">K</span><span className="avatar-count">+4</span></div></article>
            <button className="room-card room-add" onClick={() => onNavigate("rooms")}><span className="add-circle">+</span><strong>Find your people</strong><span>Join a room or start one</span></button>
          </div>
        </div>
        <aside className="right-column">
          <article className="buddy-card">
            <div className="card-title"><div><span className="eyebrow">YOUR LEARNING CIRCLE</span><h2>Study buddies <span className="count-pill">4</span></h2></div><button aria-label="See all friends" onClick={() => onNavigate("friends")}>···</button></div>
            <div className="buddy-list">
              <div className="buddy-row"><span className="avatar avatar-a">M</span><div className="buddy-name">Mia Chen<small><i className="status-online" /> Reading a short story</small></div><span className="buddy-petal">✳ 860</span></div>
              <div className="buddy-row"><span className="avatar avatar-b">J</span><div className="buddy-name">Jay Patel<small><i className="status-online" /> On a 5-day streak</small></div><span className="buddy-petal">✳ 720</span></div>
              <div className="buddy-row"><span className="avatar avatar-c">S</span><div className="buddy-name">Sofia Reyes<small><i className="status-away" /> Last seen 2h ago</small></div><span className="buddy-petal">✳ 540</span></div>
            </div>
            <button className="buddy-cta" onClick={() => onNavigate("friends")}>View your circle <span>→</span></button>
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
  );
}
