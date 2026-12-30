const OPTIONS = ['Python', 'JavaScript', 'Java', 'C++'];

export default function Poll({
  username,
  selectedOption,
  onSelect,
  onSubmit,
  results,
  hasVoted,
  error,
}) {
  const totalVotes = results?.totalVotes ?? 0;
  const counts = results?.counts ?? {};

  return (
    <main className="poll-card">
      <div className="poll-topline">
        <div className="eyebrow"><span className="eyebrow-dot" /> LIVE POLL</div>
        <span className="welcome-name">Hi, {username}</span>
      </div>
      <h1>Which programming<br className="desktop-break" /> language do you prefer?</h1>
      <p className="poll-subtitle">Choose your favorite. The results update as votes come in.</p>

      <div className="options-list" role="radiogroup" aria-label="Programming language">
        {OPTIONS.map((option, index) => {
          const count = counts[option] ?? 0;
          const percentage = totalVotes ? Math.round((count / totalVotes) * 100) : 0;
          const isSelected = selectedOption === option;

          return (
            <button
              className={`option-card ${isSelected ? 'selected' : ''}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              key={option}
              onClick={() => onSelect(option)}
              disabled={hasVoted}
            >
              <span className="option-index">0{index + 1}</span>
              <span className="option-content">
                <span className="option-label">{option}</span>
                <span className="progress-track" aria-hidden="true">
                  <span className="progress-fill" style={{ width: `${percentage}%` }} />
                </span>
              </span>
              <span className="option-results">
                <span className="option-percent">{percentage}%</span>
                <span className="option-votes">{count} {count === 1 ? 'vote' : 'votes'}</span>
              </span>
            </button>
          );
        })}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      <div className="poll-footer">
        <span className="total-votes">
          <strong>{totalVotes}</strong> {totalVotes === 1 ? 'vote cast' : 'votes cast'}
        </span>
        <button
          className="primary-button submit-button"
          type="button"
          onClick={onSubmit}
          disabled={!selectedOption || hasVoted}
        >
          {hasVoted ? 'Vote submitted' : 'Submit vote'}
          {!hasVoted && <span aria-hidden="true">→</span>}
        </button>
      </div>
      {hasVoted && <p className="thanks-message">Thanks for voting — your choice is in.</p>}
    </main>
  );
}
