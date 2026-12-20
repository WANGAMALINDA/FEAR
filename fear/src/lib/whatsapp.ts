import type { CartLine } from '../types'
import { getProduct } from '../data/products'

// Store contact numbers. International format, no leading zero, no "+".
export const ORDER_CONTACTS = [
  { label: 'Order line 1', number: '27730605165' },
  { label: 'Order line 2', number: '27664948899' },
]

export function formatCurrency(value: number) {
  return `R${value.toFixed(2)}`
}

export function buildOrderMessage(lines: CartLine[], subtotal: number) {
  const header = 'Hi FEAR, I\'d like to order:'
  const items = lines
    .map(
      (line) => {
        const product = getProduct(line.productId)
        if (!product) return null
        return `• ${product.name} — ${product.colorway}, size ${line.size} x${line.quantity} — ${formatCurrency(
          product.price * line.quantity,
        )}`
      },
    )
    .filter(Boolean)
    .join('\n')
  const footer = `Subtotal: ${formatCurrency(subtotal)}\n\nName:\nDelivery address:`
  return [header, items, footer].join('\n\n')
}

export function buildWhatsAppLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
