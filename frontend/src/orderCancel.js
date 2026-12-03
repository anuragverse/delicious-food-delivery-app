import axios from 'axios'
import { apiBase } from './api'

export const cancelShopOrder = (orderId, shopId) =>
  axios.post(`${apiBase}/api/order/cancel/${orderId}/${shopId}`, {}, { withCredentials: true })

export const cancelLabel = (cancelledBy) => {
  if (cancelledBy === "deliveryBoy") return "Undelivered: the customer did not respond"
  if (cancelledBy === "owner") return "Cancelled by the restaurant"
  return "Cancelled by the customer"
}

export const refundDue = (order) => {
  if (order?.paymentMethod !== "online" || !order.payment) return 0

  const shopOrders = order.shopOrders || []
  const cancelled = shopOrders.filter((so) => so.status === "cancelled")

  if (cancelled.length === 0) return 0
  if (cancelled.length === shopOrders.length) return order.totalAmount

  return cancelled.reduce((sum, so) => sum + so.totalAmount, 0)
}
