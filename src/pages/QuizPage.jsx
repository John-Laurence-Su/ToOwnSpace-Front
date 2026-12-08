import React from "react";

export default function QuizPage({
  quest,
  questionIndex,
  selectedAnswer,
  score,
  completed,
  onChooseAnswer,
  onNextQuestion,
  onBack,
}) {
  const questions = quest.questions;
  const question = questions[questionIndex];

  if (!question) {
    return (
      <div className="quiz-page">
        <button className="back-link" onClick={onBack}>← &nbsp;Back to quests</button>
        <p className="notice" role="status">This quest has no questions yet.</p>
      </div>
    );
  }

  return (
    <div className="quiz-page">
      <button className="back-link" onClick={onBack}>← &nbsp;Back to quests</button>
      {!completed ? (
        <section className="quiz-card">
          <div className="quiz-head"><span className="eyebrow">{quest.grade.toUpperCase()} · {quest.topic.toUpperCase()} · {String(questionIndex + 1).padStart(2, "0")} OF {String(questions.length).padStart(2, "0")}</span><span className="quiz-points">✳ &nbsp;{score} petals</span></div>
          <div className="quiz-progress">{questions.map((_, index) => <span key={index} className={index <= questionIndex ? "filled" : ""} />)}</div>
          <div className="quiz-body">
            <div className="quiz-art">✿</div>
            <span className="eyebrow">QUICK CHECK</span>
            <h1>{question.question}</h1>
            <p>{quest.description} Choose the best answer to earn petals.</p>
            <div className="answer-list">
              {question.answers.map((answer, index) => {
                const isCorrect = index === question.correct;
                const isSelected = selectedAnswer === index;
                let className = "answer-option";
                if (selectedAnswer !== null && isCorrect) className += " answer-correct";
                else if (isSelected) className += " answer-wrong";
                return (
                  <button key={answer} className={className} onClick={() => onChooseAnswer(index)} disabled={selectedAnswer !== null}>
                    <span className="answer-letter">{String.fromCharCode(65 + index)}</span>{answer}
                    <span className="answer-indicator">{selectedAnswer !== null && isCorrect ? "✓" : selectedAnswer === index ? "×" : ""}</span>
                  </button>
                );
              })}
            </div>
            {selectedAnswer !== null && (
              <div className={`answer-feedback ${selectedAnswer === question.correct ? "feedback-good" : "feedback-try"}`} role="status">
                <strong>{selectedAnswer === question.correct ? "Lovely work! +25 petals" : "Not quite — you’ve got this."}</strong>
                <span>{question.note}</span>
              </div>
            )}
            <div className="quiz-actions">
              <span>✳ &nbsp;A little progress goes a long way</span>
              <button className="button button-primary" disabled={selectedAnswer === null} onClick={onNextQuestion}>
                {questionIndex === questions.length - 1 ? "Finish quest" : "Next question"} <span>→</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="completion-card">
          <div className="completion-flower">✿</div>
          <span className="eyebrow">QUEST COMPLETE · {quest.topic.toUpperCase()}</span>
          <h1>You’re growing beautifully.</h1>
          <p>You answered {score / 25} of {questions.length} questions correctly and earned <strong>{score} petals</strong>.</p>
          <div className="completion-stats">
            <span><strong>{score}</strong><small>petals earned</small></span>
            <span><strong>{questions.length}/{questions.length}</strong><small>questions explored</small></span>
            <span><strong>+1</strong><small>day streak</small></span>
          </div>
          <button className="button button-primary" onClick={onBack}>More quests <span>→</span></button>
        </section>
      )}
      <div className="quiz-buddy-note"><span className="avatar avatar-a">M</span><span><strong>Mia is learning with you</strong><small>Send her a high five after your quest!</small></span><span className="high-five">✋</span></div>
    </div>
  );
}
