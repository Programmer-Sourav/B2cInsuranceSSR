"use client";

import { useEffect, useState, useCallback } from "react";

/**
 * Client-side hook for the INTERACTIVE part of browsing (filter/sort
 * changes after initial load). The initial list itself is rendered by the
 * server component (RSC) for performance/SEO — this hook only re-fetches
 * when the user changes filters, via a plain read API route.
 */
export function useInsuranceList({ initialProducts, category }) {
  const [products, setProducts] = useState(initialProducts);
  const [sort, setSort] = useState("newest");
  const [isLoading, setIsLoading] = useState(false);

  const refetch = useCallback(
    async (nextSort) => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({ category: category || "", sort: nextSort });
        const res = await fetch(`/api/policies?${params.toString()}`);
        const data = await res.json();
        setProducts(data.products);
      } finally {
        setIsLoading(false);
      }
    },
    [category]
  );

  useEffect(() => {
    if (sort !== "newest") refetch(sort);
  }, [sort, refetch]);

  return { products, sort, setSort, isLoading };
}
