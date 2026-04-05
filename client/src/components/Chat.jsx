import { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/api';
import { useReveal } from '../hooks/useReveal';

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Chat() {
  const headerRef = useReveal();
  const containerRef = useReveal(0.1);
  const chatWindowRef = useRef(null);
  const inputRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      content:
        "Hey there! 👋 I'm your Smart Daily Assistant.\n\nAsk me anything — I can help with daily tips, quick facts, productivity advice, or just have a fun chat!",
      time: formatTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    const win = chatWindowRef.current;
    if (win) {
      win.scrollTo({ top: win.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, loading]);

  // Auto-resize textarea
  const handleInputChange = (e) => {
    setInput(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    // Add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      time: formatTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    try {
      const res = await sendChatMessage(text);
      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'bot',
        content: res.data.reply,
        model: res.data.model,
        time: formatTime(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.message ||
        'Something went wrong. Please try again.';
      const botMsg = {
        id: `error-${Date.now()}`,
        role: 'bot',
        content: `⚠️ ${errorMsg}`,
        time: formatTime(),
        isError: true,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <section className="section section--chat" id="chat">
      <div className="section__inner">
        {/* Header */}
        <div className="section__header reveal" ref={headerRef}>
          <span className="section__badge">🤖 AI Chat</span>
          <h2 className="section__title">
            Chat with <span className="gradient-text">AI Assistant</span>
          </h2>
          <p className="section__desc">
            Ask anything — daily tips, facts, advice, or just have a witty
            conversation with your personal AI.
          </p>
        </div>

        {/* Chat Container */}
        <div className="chat-container reveal reveal--delay" ref={containerRef}>
          {/* Messages */}
          <div className="chat-window" ref={chatWindowRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-msg chat-msg--${msg.role}`}
              >
                <div className="chat-msg__avatar">
                  {msg.role === 'bot' ? '✦' : '🧑'}
                </div>
                <div className="chat-msg__content">
                  <div className="chat-msg__bubble">
                    {msg.content.split('\n').map((line, i) => (
                      <p key={i}>{line || '\u00A0'}</p>
                    ))}
                  </div>
                  <span className="chat-msg__time">
                    {msg.time}
                    {msg.model && (
                      <span style={{ marginLeft: 8, opacity: 0.6 }}>
                        · {msg.model}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            ))}

            {/* Typing indicator inside chat window */}
            {loading && (
              <div className="chat-msg chat-msg--bot">
                <div className="chat-msg__avatar">✦</div>
                <div className="chat-msg__content">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="chat-input-wrap">
            <div className="chat-input">
              <textarea
                ref={inputRef}
                className="chat-input__field"
                placeholder="Type your message…"
                rows="1"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                className="chat-input__send"
                onClick={handleSend}
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <span className="chat-input__hint">
              Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new
              line
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
