export function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(price);
}

export function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function calculateTax(subtotal, rate = 0.08) {
  return Math.round(subtotal * rate * 100) / 100;
}

export function calculateShipping(subtotal) {
  if (subtotal >= 500) return 0;
  if (subtotal < 300) return 25;
  return 15;
}

export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}
