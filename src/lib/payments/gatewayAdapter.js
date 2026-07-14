/**
 * SOLID — Open/Closed: UI/checkout code depends on this interface only.
 * Adding a new gateway (Stripe, PayU, ...) means adding a new adapter file
 * and one line in `resolveGateway`, never touching checkout components.
 */

const razorpayAdapter = {
  name: "razorpay",
  async createOrder({ amountInPaise, currency }) {
    // Call Razorpay's order API here.
    return { orderId: "order_mock", amount: amountInPaise, currency };
  },
  async verifyPayment({ orderId, paymentId, signature }) {
    // Verify signature with Razorpay's webhook secret here.
    return Boolean(orderId && paymentId && signature);
  }
};

const stripeAdapter = {
  name: "stripe",
  async createOrder({ amountInPaise, currency }) {
    return { orderId: "pi_mock", amount: amountInPaise, currency };
  },
  async verifyPayment({ orderId, paymentId, signature }) {
    return Boolean(orderId && paymentId);
  }
};

const GATEWAYS = { razorpay: razorpayAdapter, stripe: stripeAdapter };

export function resolveGateway(gatewayName) {
  const adapter = GATEWAYS[gatewayName];
  if (!adapter) throw new Error(`Unknown payment gateway: ${gatewayName}`);
  return adapter;
}
