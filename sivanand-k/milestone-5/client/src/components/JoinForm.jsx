import { useState } from 'react';

export default function JoinForm({ onJoin, connected }) {
  const [username, setUsername] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const name = username.trim();
    if (name && connected) onJoin(name);
  }

  return (
    <section className="join-card">
      <div className="eyebrow"><span className="eyebrow-dot" /> LIVE COMMUNITY POLL</div>
      <h1>Make your voice<br />count.</h1>
      <p className="intro">Join the conversation and see what developers are choosing in real time.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">Your name</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="e.g. Alex"
          maxLength={32}
          autoComplete="name"
          required
        />
        <button className="primary-button join-button" type="submit" disabled={!connected}>
          {connected ? 'Join the poll' : 'Connecting…'}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      <div className="connection-note">
        <span className={`connection-dot ${connected ? 'is-connected' : ''}`} />
        {connected ? 'Connected to LivePoll' : 'Connecting to LivePoll'}
      </div>
    </section>
  );
}
