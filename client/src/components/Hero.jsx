import { useReveal } from '../hooks/useReveal';

export default function Hero() {
  const contentRef = useReveal();
  const visualRef = useReveal(0.1);

  return (
    <section className="hero" id="hero">
      <div className="hero__content reveal" ref={contentRef}>
        <span className="hero__badge">⚡ Powered by Groq AI</span>
        <h1 className="hero__title">
          Your <span className="gradient-text">Smart Daily</span>
          <br />Assistant
        </h1>
        <p className="hero__subtitle">
          Real-time weather insights and intelligent AI chat — everything you
          need to start your day, in one beautiful interface.
        </p>
        <div className="hero__cta">
          <a href="#weather" className="btn btn--primary">
            <span className="btn__icon">🌤</span> Check Weather
          </a>
          <a href="#chat" className="btn btn--glass">
            <span className="btn__icon">💬</span> Start Chatting
          </a>
        </div>
      </div>

      <div className="hero__visual reveal reveal--delay" ref={visualRef}>
        <div className="hero__card hero__card--weather">
          <div className="hero__card-icon">☀️</div>
          <div className="hero__card-temp">28°C</div>
          <div className="hero__card-label">Mumbai, IN</div>
        </div>
        <div className="hero__card hero__card--chat">
          <div className="hero__card-dot"></div>
          <div className="hero__card-msg">Good morning! How can I help?</div>
        </div>
      </div>
    </section>
  );
}
