import { useCallback, useEffect, useState } from "react";
import { fetchProductById, fetchProducts } from "../api/ProductsApi";
import { toFriendlyError } from "../api/ApiClient";

/**
 * The result is tagged with the request it belongs to, so the loading and
 * error states are derived while rendering instead of being reset inside the
 * effect — a new request simply has a different tag.
 */
export function useProducts() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ tag: null, products: [], error: null });

  const tag = `products:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchProducts({ signal: controller.signal })
      .then((products) => {
        if (!active) return;
        setResult({ tag, products, error: null });
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setResult({ tag, products: [], error: toFriendlyError(err).message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [tag]);

  const refetch = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const isCurrent = result.tag === tag;

  return {
    products: isCurrent ? result.products : [],
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    refetch,
  };
}

export function useProduct(id) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ tag: null, product: null, error: null });

  const tag = `product:${id}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchProductById(id, { signal: controller.signal })
      .then((product) => {
        if (!active) return;
        setResult({ tag, product, error: null });
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setResult({ tag, product: null, error: toFriendlyError(err).message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, tag]);

  const refetch = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const isCurrent = result.tag === tag;

  return {
    product: isCurrent ? result.product : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    refetch,
  };
}
