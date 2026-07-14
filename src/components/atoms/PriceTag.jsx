export default function PriceTag({ amount, period = "yr" }) {
  return (
    <span className="brisk-price">
      &#8377;{amount.toLocaleString("en-IN")}
      <small>/{period}</small>
    </span>
  );
}
