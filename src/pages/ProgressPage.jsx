import React from "react";
import { readProgress } from "../lib/featureStore.js";

export default function ProgressPage() {
  const progress = readProgress();
  const levelStart = (progress.level - 1) * 400;
  const levelProgress = Math.max(8, Math.min(100, ((progress.xp - levelStart) / 400) * 100));
  const achievements = [
    ["✿", "First Quest", "Completed your first learning quest", progress.completedQuests > 0 || progress.achievements.includes("First Quest")],
    ["♨", "Five-Day Spark", "Kept a five-day learning streak", progress.longestStreak >= 5 || progress.achievements.includes("Five-Day Spark")],
    ["♡", "Helpful Friend", "Gave meaningful peer feedback", false],
  ];

  return (
    <div className="page-wrap simple-page progress-page">
      <div className="eyebrow">YOUR GROWTH JOURNEY</div>
      <h1>Progress & achievements</h1>
      <p className="simple-intro">Track your streak, unlock badges, and see how close you are to the next level.</p>

      <section className="progress-overview">
        <article className="level-card">
          <div className="level-ring"><strong>{progress.level}</strong><span>LEVEL</span></div>
          <div className="level-details"><span className="eyebrow">LEVEL PROGRESS</span><h2>{progress.xp - levelStart} / 400 XP</h2><div className="progress-track"><span style={{ width: `${levelProgress}%` }} /></div></div>
        </article>
        <article className="mini-progress-card"><span>✳</span><div><small>TOTAL PETALS</small><strong>{progress.petals}</strong></div></article>
        <article className="mini-progress-card"><span>♨</span><div><small>CURRENT STREAK</small><strong>{progress.streak} days</strong></div></article>
      </section>

      <section className="achievement-grid">
        {achievements.map(([icon, title, description, unlocked]) => (
          <article className={`achievement-card ${unlocked ? "unlocked" : "locked"}`} key={title}>
            <span className="achievement-icon">{icon}</span>
            <div><h2>{title}</h2><p>{description}</p></div>
            <span className="achievement-status">{unlocked ? "UNLOCKED" : "LOCKED"}</span>
          </article>
        ))}
      </section>

      <article className="power-up-card">
        <div><span className="eyebrow">POWER-UPS</span><h2>Choose your next boost</h2></div>
        <div className="power-up-options">
          <button><strong>2× Petals</strong><small>Next quest · 20 petals</small></button>
          <button><strong>Hint Shield</strong><small>Skip one retry · 35 petals</small></button>
          <button><strong>Streak Saver</strong><small>Protect today · 50 petals</small></button>
        </div>
      </article>
    </div>
  );
}
