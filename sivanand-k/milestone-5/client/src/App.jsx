import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import JoinForm from './components/JoinForm.jsx';
import Poll from './components/Poll.jsx';

const SERVER_URL = 'http://localhost:3001';

export default function App() {
  const socketRef = useRef(null);
  const usernameRef = useRef('');
  const [connected, setConnected] = useState(false);
  const [username, setUsername] = useState('');
  const [results, setResults] = useState(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const socket = io(SERVER_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (usernameRef.current) socket.emit('join-poll', usernameRef.current);
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('poll-results', setResults);
    socket.on('vote-accepted', () => {
      setHasVoted(true);
      setError('');
    });
    socket.on('vote-error', (message) => setError(message));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  function joinPoll(name) {
    usernameRef.current = name;
    setUsername(name);
    setError('');
    socketRef.current?.emit('join-poll', name);
  }

  function submitVote() {
    if (!selectedOption || hasVoted) return;
    setError('');
    socketRef.current?.emit('submit-vote', selectedOption);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="LivePoll home">
          <span className="brand-mark"><span /><span /><span /></span>
          LivePoll
        </a>
        <span className="header-tagline">A little signal from the community</span>
      </header>
      <div className="page-content">
        {username ? (
          <Poll
            username={username}
            selectedOption={selectedOption}
            onSelect={(option) => {
              setSelectedOption(option);
              setError('');
            }}
            onSubmit={submitVote}
            results={results}
            hasVoted={hasVoted}
            error={error}
          />
        ) : (
          <JoinForm onJoin={joinPoll} connected={connected} />
        )}
      </div>
      <footer className="site-footer">
        <span>One question. Every voice.</span>
        <span>LivePoll <span className="footer-separator">/</span> 01</span>
      </footer>
    </div>
  );
}
