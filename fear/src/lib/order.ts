import type { CartLine } from "../types";
import { getProduct } from "../data/products";
import { CURRENCY } from "../data/products";

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export function formatOrderMessage(
  lines: CartLine[],
  customer: CustomerDetails,
  subtotal: number
): string {
  const itemLines = lines
    .map((line) => {
      const product = getProduct(line.productId);
      if (!product) return null;
      const lineTotal = product.price * line.quantity;
      return `• ${product.name} (${product.colorway}), size ${line.size} × ${line.quantity} — ${CURRENCY}${lineTotal}`;
    })
    .filter(Boolean)
    .join("\n");

  const parts = [
    "New order from the FEAR site",
    "",
    itemLines,
    "",
    `Subtotal: ${CURRENCY}${subtotal}`,
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Delivery address: ${customer.address}`,
  ];

  if (customer.notes.trim()) {
    parts.push(`Notes: ${customer.notes.trim()}`);
  }

  return parts.join("\n");
}

export function buildWhatsAppLink(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
