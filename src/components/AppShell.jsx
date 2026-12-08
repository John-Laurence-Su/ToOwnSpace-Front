import React from "react";

const pageTitles = {
  home: "Overview",
  quests: "Quests",
  quiz: "Quest",
  manage: "Quest editor",
  "new-quest": "Create a quest",
  rooms: "Study rooms",
  friends: "Friends",
};

export function AppShell({ user, page, selectedQuest, activeNav, notice, onNavigate, onSignOut, children }) {
  const title = page === "quiz"
    ? selectedQuest?.title || pageTitles.quiz
    : page === "manage"
      ? `${selectedQuest?.title || "Quest"} editor`
      : pageTitles[page] || pageTitles.home;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand sidebar-brand" onClick={() => onNavigate("home")}>
          <span className="brand-mark">T</span> ToOwnSpace
        </button>
        <div className="workspace-label">YOUR SPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {["Home", "Quests", "Study rooms", "Friends"].map((item, index) => {
            const target = ["home", "quests", "rooms", "friends"][index];
            const icon = ["⌂", "✳", "▧", "♡"][index];
            const isActive = activeNav === item;
            return (
              <button key={item} className={`nav-item ${isActive ? "active" : ""}`} onClick={() => onNavigate(target)}>
                <span className="nav-icon">{icon}</span>{item}
                {item === "Friends" && <span className="nav-badge">2</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-invite">
            <div className="invite-icon">✷</div>
            <h3>Better together</h3>
            <p>Invite a friend and earn 50 petals each.</p>
            <button onClick={() => onNavigate("friends")}>Invite a friend <span>↗</span></button>
          </div>
          <button className="profile-button" onClick={onSignOut}>
            <span className="avatar avatar-you">{user.name.charAt(0)}</span>
            <span className="profile-name">{user.name}<small>Seedling · Level 4</small></span>
            <span className="profile-menu">···</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Your space <span>/</span> <strong>{title}</strong></div>
          <div className="topbar-right">
            <div className="streak-pill"><span>♨</span> 3 day streak</div>
            <button className="icon-button" aria-label="Notifications" onClick={() => notice("You’re all caught up on notifications.")}>♧<i /></button>
            <button className="avatar avatar-small" aria-label={`${user.name}'s account`} onClick={onSignOut}>{user.name.charAt(0)}</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
