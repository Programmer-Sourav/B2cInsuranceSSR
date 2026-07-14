"use client";

import InsuranceCard from "../molecules/InsuranceCard";
import { useInsuranceList } from "@/hooks/useInsuranceList";

/**
 * Organism: the interactive product grid. Receives server-fetched
 * `initialProducts` as a prop (composition — the RSC parent did the data
 * fetching) and only becomes a client component for the filter/sort
 * interaction itself (keeps client JS minimal, NFR-1).
 */
export default function InsuranceList({ initialProducts, category }) {
  const { products, sort, setSort, isLoading } = useInsuranceList({ initialProducts, category });

  return (
    <section aria-label="Insurance products">
      <div className="brisk-list-toolbar">
        <label htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
        </select>
      </div>

      {isLoading ? (
        <p role="status">Updating results&hellip;</p>
      ) : (
        <div className="brisk-grid">
          {products.map((product) => (
            <InsuranceCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
