import { useCallback, useEffect, useMemo, useState } from "react";
import { toFriendlyError } from "../api/ApiClient";

/**
 * Runs an admin request and keeps the result tagged with the parameters it
 * belongs to. The loading and error states are derived while rendering, so a
 * new request never writes state synchronously inside the effect.
 *
 * `fetcher` receives the request parameters and an abort signal.
 */
export default function useAdminData(fetcher, params = {}) {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  // The parameters are part of the request identity, so changing a filter
  // invalidates the previous result and shows the loading state again.
  const key = useMemo(
    () => `${JSON.stringify(params)}#${attempt}`,
    [params, attempt],
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve(fetcher(params, controller.signal))
      .then((data) => {
        if (!active) return;
        setResult({ key, data, error: null });
      })
      .catch((error) => {
        if (!active || controller.signal.aborted) return;
        setResult({ key, data: null, error: toFriendlyError(error).message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [key, fetcher, params]);

  const refetch = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const isCurrent = result.key === key;

  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading: !isCurrent,
    refetch,
  };
}
