import { useEffect, useState } from "react";

const SLOW_AFTER_MS = 8000;

export default function LoadingSpinner({ label = "Loading products..." }) {
  // Free hosting tiers sleep when idle; explain the wait instead of looking stuck.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="text-center py-5" role="status" aria-live="polite">
      <div className="spinner-border text-primary" aria-hidden="true"></div>
      <p className="text-muted mt-3 mb-0">{label}</p>
      {slow && (
        <p className="small text-muted mt-2 mb-0">Still working — the server may be waking up. This can take up to a minute.</p>
      )}
    </div>
  );
}
