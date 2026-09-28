import type { CartLine } from '../types'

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
      (l) =>
        `• ${l.productName} — ${l.color}, size ${l.size} x${l.quantity} — ${formatCurrency(
          l.price * l.quantity,
        )}`,
    )
    .join('\n')
  const footer = `Subtotal: ${formatCurrency(subtotal)}\n\nName:\nDelivery address:`
  return [header, items, footer].join('\n\n')
}

export function buildWhatsAppLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
