import Link from "next/link";
import PriceTag from "../atoms/PriceTag";

/** Molecule: a single product card used inside the organism-level list. */
export default function InsuranceCard({ product }) {
  return (
    <article className="brisk-card" aria-labelledby={`product-${product.id}`}>
      <h3 id={`product-${product.id}`}>{product.name}</h3>
      <p className="brisk-card__category">{product.category}</p>
      <PriceTag amount={product.base_premium} />
      <Link href={`/insurance/${product.id}`} className="brisk-btn brisk-btn--secondary">
        View plans
      </Link>
    </article>
  );
}
