import React, { useState } from "react";
import { createLocalAccount, signInLocalAccount } from "../lib/localAuth.js";

export default function AuthPage({ onAuthenticated }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [notice, setNotice] = useState("");

  const authenticate = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice("");
    try {
      const account = isSignUp
        ? await createLocalAccount({ name: nameInput, email: emailInput, password: passwordInput })
        : await signInLocalAccount({ email: emailInput.trim(), password: passwordInput });
      onAuthenticated(account);
      if (isSignUp) setPasswordInput("");
    } catch (error) {
      setNotice(`Could not ${isSignUp ? "create your account" : "sign in"}: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Please wait…" : isSignUp ? "Create my account" : "Sign in"} {!isSubmitting && <span>→</span>}
            </button>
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
