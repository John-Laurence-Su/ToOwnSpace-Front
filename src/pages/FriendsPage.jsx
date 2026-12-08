import React, { useState } from "react";
import { readReviews, saveReviews } from "../lib/featureStore.js";

export default function FriendsPage({ notice, setNotice }) {
  const [tab, setTab] = useState("friends");
  const [query, setQuery] = useState("");
  const [reviews, setReviews] = useState(readReviews);
  const [reviewText, setReviewText] = useState("");
  const friends = [
    ["M", "Mia Chen", "Reading a short story", "860", "avatar-a"],
    ["J", "Jay Patel", "On a 5-day streak", "720", "avatar-b"],
    ["S", "Sofia Reyes", "Last seen 2h ago", "540", "avatar-c"],
    ["A", "Alex Kim", "Learning Algebra", "420", "avatar-d"],
  ];
  const leaderboard = [
    ["Mia Chen", 860],
    ["Jay Patel", 720],
    ["Sofia Reyes", 540],
    ["Alex Kim", 420],
  ];
  const visibleFriends = friends.filter((friend) =>
    friend[1].toLowerCase().includes(query.toLowerCase())
  );

  const submitReview = (event) => {
    event.preventDefault();
    const text = reviewText.trim();
    if (!text) return;
    const next = [
      { id: Date.now(), title: "Literature reflection", text, reactions: 0 },
      ...reviews,
    ];
    setReviews(next);
    saveReviews(next);
    setReviewText("");
    setNotice("Your work is ready for buddy feedback.");
  };

  const reactToReview = (id) => {
    const next = reviews.map((review) =>
      review.id === id
        ? { ...review, reactions: review.reactions + 1 }
        : review
    );
    setReviews(next);
    saveReviews(next);
  };

  return (
    <div className="page-wrap simple-page friends-page">
      <div className="community-heading">
        <div>
          <div className="eyebrow">YOUR LEARNING CIRCLE</div>
          <h1>Friends & community</h1>
          <p className="simple-intro">
            Cheer on your buddies, compare progress, exchange peer feedback, and
            find a squad.
          </p>
        </div>
        <button
          className="button button-primary"
          onClick={() => setNotice("Your invite link is ready to share!")}
        >
          ＋ Invite a friend
        </button>
      </div>
      <div className="community-tabs" role="tablist">
        <button
          className={tab === "friends" ? "active" : ""}
          onClick={() => setTab("friends")}
        >
          Friends
        </button>
        <button
          className={tab === "leaderboard" ? "active" : ""}
          onClick={() => setTab("leaderboard")}
        >
          Leaderboard
        </button>
        <button
          className={tab === "reviews" ? "active" : ""}
          onClick={() => setTab("reviews")}
        >
          Peer review
        </button>
      </div>

      {tab === "friends" && (
        <article className="friends-card">
          <div className="friends-card-head">
            <div>
              <span className="eyebrow">YOUR BUDDIES</span>
              <h2>
                Study buddies{" "}
                <span className="count-pill">{friends.length}</span>
              </h2>
            </div>
            <input
              className="friend-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a friend"
            />
          </div>
          {visibleFriends.map(
            ([initial, name, status, petals, color]) => (
              <div className="friend-full-row" key={name}>
                <span className={`avatar ${color}`}>{initial}</span>
                <div className="buddy-name">
                  {name}
                  <small>{status}</small>
                </div>
                <span className="buddy-petal">✳ {petals} petals</span>
                <button
                  className="friend-wave"
                  onClick={() =>
                    setNotice(`You sent ${name.split(" ")[0]} a high five!`)
                  }
                >
                  ✋ &nbsp;Wave
                </button>
              </div>
            )
          )}
        </article>
      )}

      {tab === "leaderboard" && (
        <article className="leaderboard-card">
          <div className="friends-card-head">
            <div>
              <span className="eyebrow">THIS WEEK</span>
              <h2>Petal leaderboard</h2>
            </div>
            <span className="tag tag-green">FRIENDS ONLY</span>
          </div>
          {leaderboard.map(([name, petals], index) => (
            <div className="leaderboard-row" key={name}>
              <span className="rank">{index + 1}</span>
              <span
                className={`avatar ${["avatar-a", "avatar-b", "avatar-c", "avatar-d"][index]}`}
              >
                {name.charAt(0)}
              </span>
              <strong>{name}</strong>
              <span>✳ {petals}</span>
            </div>
          ))}
        </article>
      )}

      {tab === "reviews" && (
        <div className="review-layout">
          <form className="review-submit" onSubmit={submitReview}>
            <div>
              <span className="eyebrow">ASYNC PEER REVIEW</span>
              <h2>Share something for feedback</h2>
            </div>
            <label>
              Work to review
              <textarea
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                rows="5"
                placeholder="Paste a short reflection, answer, or learning note…"
                required
              />
            </label>
            <button className="button button-primary" type="submit">
              Request feedback →
            </button>
          </form>
          <section className="review-feed">
            <span className="eyebrow">YOUR SUBMISSIONS</span>
            {reviews.length === 0 ? (
              <p className="empty-questions">
                No submissions yet. Add your first piece to receive buddy
                feedback.
              </p>
            ) : (
              reviews.map((review) => (
                <article className="review-card" key={review.id}>
                  <div className="review-card-head">
                    <h2>{review.title}</h2>
                    <button onClick={() => reactToReview(review.id)}>
                      ♡ {review.reactions}
                    </button>
                  </div>
                  <p>{review.text}</p>
                  <div className="review-actions">
                    <button onClick={() => setNotice("Useful feedback and encouragement sent!")}>✓ Helpful</button>
                    <button onClick={() => setNotice("An actionable note was added.")}>Add a note</button>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}
      {notice && <p className="notice page-notice" role="status">{notice}</p>}
    </div>
  );
}
