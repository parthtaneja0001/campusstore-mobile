// ₹ formatting for numeric(10,2) prices: whole rupees stay "₹499",
// fractional prices always show two decimals ("₹49.50").
export function formatPrice(price: number): string {
  return `₹${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
