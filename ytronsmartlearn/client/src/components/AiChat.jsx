import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { message as Message } from './Protected';

const quickActions = [
  {
    mode: 'summarize',
    label: 'Summarize lesson',
    prompt: 'Summarize this lesson.',
  },
  {
    mode: 'explain',
    label: 'Explain simply',
    prompt: 'Explain this lesson in beginner-friendly language.',
  },
  {
    mode: 'practice',
    label: 'Practice questions',
    prompt: 'Give me practice questions on this lesson.',
  },
  {
    mode: 'analogy',
    label: 'Give an analogy',
    prompt: 'Give me an analogy for this topic.',
  },
  {
    mode: 'next',
    label: 'What next?',
    prompt: 'What should I study next?',
  },
];

export default function AiChat({ courseId, lessonId }) {
  const [conversation, setConversation] = useState([]);
  const [draftMessage, setDraftMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatSessionId, setChatSessionId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const messageEndRef = useRef(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, isSending]);

  const sendMessage = async (messageText, mode = 'chat') => {
    if (!messageText.trim() || isSending) return;

    setErrorMessage('');
    setIsSending(true);
    setConversation((currentConversation) => [
      ...currentConversation,
      { role: 'user', message: messageText },
    ]);
    setDraftMessage('');

    try {
      const response = await api.post('/ai/chat', {
        message: messageText,
        mode,
        courseId,
        lessonId,
        sessionId: chatSessionId,
      });

      setChatSessionId(response.data.sessionId);
      setConversation((currentConversation) => [
        ...currentConversation,
        { role: 'assistant', message: response.data.reply },
      ]);
    } catch (error) {
      setErrorMessage(failedMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  const submitMessage = (event) => {
    event.preventDefault();
    sendMessage(draftMessage);
  };

  return (
    <div className="card chat">
      <div className="row" style={{ marginBottom: 8 }}>
        {quickActions.map(({ mode, label, prompt }) => (
          <button
            key={mode}
            className="btn sm ghost"
            disabled={isSending}
            style={{ color: 'var(--brand)' }}
            onClick={() => sendMessage(prompt, mode)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="msgs">
        {!conversation.length && (
          <p className="muted">
            Ask anything about this course. The assistant knows your course
            outline, current lesson and progress.
          </p>
        )}

        {conversation.map((entry, index) => (
          <div key={index} className={`bub ${entry.role}`}>
            {entry.message}
          </div>
        ))}

        {isSending && <div className="bub assistant muted">Thinking…</div>}
        <div ref={messageEndRef} />
      </div>

      <Message error={errorMessage} />

      <form
        className="row"
        style={{ flexWrap: 'nowrap', marginTop: 8 }}
        onSubmit={submitMessage}
      >
        <input
          placeholder="Ask a question…"
          value={draftMessage}
          maxLength={2000}
          onChange={(event) => setDraftMessage(event.target.value)}
        />
        <button className="btn" disabled={isSending}>
          Send
        </button>
      </form>
    </div>
  );
}

export function AssistantPage() {
  const { courseId: selectedCourseId } = useParams();

  return (
    <>
      <h1>AI Learning Assistant</h1>
      <AiChat courseId={selectedCourseId} />
    </>
  );
}
