import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { message as Message } from '../components/Protected';
import './Quiz.css';

const answerLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function Quiz() {
  const { id: quizId } = useParams();
  const [quizData, setQuizData] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [attemptResult, setAttemptResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isCurrentRequest = true;

    api.get(`/quizzes/${quizId}`)
      .then((response) => {
        if (isCurrentRequest) {
          setQuizData(response.data);
          setErrorMessage('');
        }
      })
      .catch((requestError) => {
        if (isCurrentRequest) setErrorMessage(failedMessage(requestError));
      });

    return () => { isCurrentRequest = false; };
  }, [quizId]);

  if (errorMessage && !quizData) {
    return <Message error={errorMessage} />;
  }

  if (!quizData) {
    return <p className="muted">Loading quiz…</p>;
  }

  const quizQuestions = quizData.quiz.questions || [];
  const answeredCount = quizQuestions.filter((_, questionIndex) => (
    selectedAnswers[questionIndex] !== undefined
  )).length;
  const completionPercent = quizQuestions.length
    ? Math.round((answeredCount / quizQuestions.length) * 100)
    : 0;

  const submitQuiz = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (answeredCount !== quizQuestions.length) {
      setErrorMessage('Choose an answer for every question before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post(`/quizzes/${quizId}/attempt`, {
        answers: quizQuestions.map((_, questionIndex) => selectedAnswers[questionIndex]),
      });
      setAttemptResult(response.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) {
      setErrorMessage(failedMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const restartQuiz = () => {
    setSelectedAnswers({});
    setAttemptResult(null);
    setErrorMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (attemptResult) {
    const { attempt, results, passMark } = attemptResult;

    return (
      <main className="quiz-page">
        <header className={`quiz-result-hero ${attempt.passed ? 'is-passed' : 'is-incomplete'}`}>
          <Link className="quiz-back-link" to={`/learn/${quizData.quiz.courseId}`}>← Back to course</Link>
          <span className="quiz-eyebrow">Quiz complete</span>
          <div className="quiz-score">{attempt.score}<span>%</span></div>
          <h1>{attempt.passed ? 'Great work!' : 'Keep practicing'}</h1>
          <p>
            You got <strong>{attempt.correct} of {attempt.total}</strong> correct.
            {' '}The pass mark is {passMark}%.
          </p>
          <div className="quiz-result-actions">
            <button className="btn" onClick={restartQuiz}>Try again</button>
            <Link className="btn ghost" to={`/learn/${quizData.quiz.courseId}`}>Return to course</Link>
          </div>
        </header>

        <section className="quiz-review" aria-labelledby="quiz-review-title">
          <div className="quiz-section-heading">
            <span className="quiz-eyebrow">Answer review</span>
            <h2 id="quiz-review-title">See how you did</h2>
            <p>Correct answers are highlighted in green.</p>
          </div>
          {results.map((questionResult, questionIndex) => (
            <article className="quiz-question-card quiz-review-card" key={`${questionIndex}-${questionResult.question}`}>
              <div className="quiz-question-heading">
                <span className="quiz-question-number">{String(questionIndex + 1).padStart(2, '0')}</span>
                <h3>{questionResult.question}</h3>
              </div>
              <div className="quiz-options">
                {questionResult.options.map((optionText, optionIndex) => {
                  const isCorrectAnswer = optionIndex === questionResult.correctIndex;
                  const isSelectedAnswer = optionIndex === questionResult.selected;
                  const optionState = isCorrectAnswer ? 'is-correct' : isSelectedAnswer ? 'is-wrong' : '';

                  return (
                    <div className={`quiz-option ${optionState}`} key={`${questionIndex}-${optionIndex}`}>
                      <span className="quiz-option-letter">{answerLetters[optionIndex]}</span>
                      <span className="quiz-option-text">{optionText}</span>
                      {isCorrectAnswer && <span className="quiz-option-note">Correct answer</span>}
                      {isSelectedAnswer && !isCorrectAnswer && <span className="quiz-option-note">Your answer</span>}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>
      </main>
    );
  }

  const previousScores = quizData.attempts || [];

  return (
    <main className="quiz-page">
      <header className="quiz-hero">
        <Link className="quiz-back-link" to={`/learn/${quizData.quiz.courseId}`}>← Back to course</Link>
        <div className="quiz-hero-content">
          <div>
            <span className="quiz-eyebrow">Knowledge check</span>
            <h1>{quizData.quiz.title}</h1>
            <p>Take your time and choose the best answer for each question.</p>
          </div>
          <div className="quiz-question-count">
            <strong>{quizQuestions.length}</strong>
            <span>{quizQuestions.length === 1 ? 'question' : 'questions'}</span>
          </div>
        </div>
        <div className="quiz-progress-block">
          <div className="quiz-progress-label">
            <span>Your progress</span>
            <strong>{answeredCount} of {quizQuestions.length} answered</strong>
          </div>
          <div
            className="quiz-progress-track"
            role="progressbar"
            aria-label="Quiz questions answered"
            aria-valuemin="0"
            aria-valuemax={quizQuestions.length}
            aria-valuenow={answeredCount}
          >
            <span style={{ width: `${completionPercent}%` }} />
          </div>
        </div>
      </header>

      {previousScores.length > 0 && (
        <aside className="quiz-attempt-history">
          <span className="quiz-history-icon" aria-hidden="true">↗</span>
          <p>
            Previous scores <strong>{previousScores.map((previousAttempt) => `${previousAttempt.score}%`).join(' · ')}</strong>
          </p>
        </aside>
      )}

      <form className="quiz-form" onSubmit={submitQuiz}>
        {quizQuestions.map((quizQuestion, questionIndex) => (
          <fieldset className="quiz-question-card" key={quizQuestion._id || questionIndex}>
            <legend className="quiz-question-heading">
              <span className="quiz-question-number">{String(questionIndex + 1).padStart(2, '0')}</span>
              <span className="quiz-question-text">{quizQuestion.question}</span>
            </legend>
            <div className="quiz-options">
              {quizQuestion.options.map((optionText, optionIndex) => {
                const isSelected = selectedAnswers[questionIndex] === optionIndex;

                return (
                  <label className={`quiz-option ${isSelected ? 'is-selected' : ''}`} key={optionIndex}>
                    <input
                      type="radio"
                      name={`question-${quizQuestion._id || questionIndex}`}
                      value={optionIndex}
                      checked={isSelected}
                      onChange={() => setSelectedAnswers((currentAnswers) => ({
                        ...currentAnswers,
                        [questionIndex]: optionIndex,
                      }))}
                    />
                    <span className="quiz-option-letter">{answerLetters[optionIndex]}</span>
                    <span className="quiz-option-text">{optionText}</span>
                    <span className="quiz-option-check" aria-hidden="true">✓</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="quiz-submit-panel">
          <div>
            <strong>{answeredCount === quizQuestions.length ? 'Ready to submit?' : 'You’re making progress'}</strong>
            <span>{answeredCount} of {quizQuestions.length} questions answered</span>
          </div>
          <button className="btn" type="submit" disabled={isSubmitting || quizQuestions.length === 0}>
            {isSubmitting ? 'Submitting…' : 'Submit answers'} <span aria-hidden="true">→</span>
          </button>
        </div>
        <Message error={errorMessage} />
      </form>
    </main>
  );
}
