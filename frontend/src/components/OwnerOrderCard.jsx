import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { apiBase as serverUrl } from '../api';
import { updateOrderStatus, updateRealtimeOrderStatus } from '../redux/userSlice'
import { cancelLabel, cancelShopOrder, refundDue } from '../orderCancel'
import { notify, errMsg } from '../toast'

function OwnerOrderCard({ data }) {
  const dispatch = useDispatch()
  const userId = useSelector(state => state.user.userData?._id)
  const [cancelling, setCancelling] = useState(false)

  if (!data || !data.shopOrders) return null

  const allCancelled = data.shopOrders.every(so => so.status === "cancelled")
  const deliveryFee = data.totalAmount - data.shopOrders.reduce((sum, so) => sum + so.totalAmount, 0)

  const getStatusColor = (status) => {
    const s = status?.toLowerCase()
    if (s === "pending") return "text-yellow-600 bg-yellow-100"
    if (s === "preparing") return "text-blue-600 bg-blue-100"
    if (s === "out of delivery") return "text-purple-600 bg-purple-100"
    if (s === "delivered") return "text-green-600 bg-green-100"
    if (s === "cancelled") return "text-red-600 bg-red-100"
    return "text-gray-600 bg-gray-100"
  }

  const handleStatusChange = async (orderId, shopId, status) => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/update-status/${orderId}/${shopId}`,
        { status },
        { withCredentials: true }
      )

      dispatch(updateOrderStatus({
        orderId,
        shopId,
        status,
        assignedDeliveryBoy: result.data?.assignedDeliveryBoy,
        assignment: result.data?.assignment
      }))
    } catch (error) {
      notify.error(errMsg(error, "Could not update the order status"))
    }
  }

  const handleCancel = async (orderId, shopId) => {
    if (!window.confirm("Cancel this customer's order? This cannot be undone.")) return

    setCancelling(true)

    try {
      const result = await cancelShopOrder(orderId, shopId)
      dispatch(updateRealtimeOrderStatus({ ...result.data, orderId, shopId }))
      notify.success("Order cancelled")
    } catch (error) {
      notify.error(errMsg(error, "Could not cancel the order"))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className='space-y-6'>
      {data.shopOrders.map((shopOrder, index) => {
        return (
          <div
            key={index}
            className='bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 p-5 border border-[#ffe5de]'
          >

            {/* Top Row */}
            <div className='flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-5'>
              <div>
                <h2 className='text-lg font-bold text-gray-800'>
                  {data?.customer?.fullName || "Customer"}
                </h2>
                <p className='text-sm text-gray-600 mt-1'>{data?.customer?.email}</p>
                <p className='text-sm text-gray-600'>{data?.customer?.mobile}</p>
              </div>

              <div className={`px-3 py-1 rounded-full text-sm font-semibold capitalize w-fit ${getStatusColor(shopOrder.status)}`}>
                {shopOrder.status}
              </div>
            </div>

            {/* Address */}
            <div className='mb-5'>
              <p className='text-sm font-medium text-gray-700 mb-1'>Delivery Address</p>
              <p className='text-sm text-gray-600 leading-6'>
                {data?.deliveryAddress?.text || "No address available"}
              </p>
            </div>

            {/* Items */}
            <div className='mb-5'>
              <h3 className='font-semibold text-gray-800 mb-3'>Items</h3>

              <div className='space-y-3'>
                {shopOrder.items.map((item, i) => (
                  <div
                    key={i}
                    className='flex justify-between items-center bg-[#fffaf8] border border-[#ffe5de] rounded-xl px-4 py-3'
                  >
                    <div>
                      <p className='font-medium text-gray-800'>{item.name}</p>
                      <p className='text-sm text-gray-500'>
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className='font-semibold text-[#ff4d2d]'>
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Control */}
            <div className='flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mt-4'>
              <div>
                <p className='text-sm font-medium text-gray-700 mb-1'>Update Status</p>
                {shopOrder.status === "delivered" ? (
                  <p className='text-sm text-green-700'>Delivered, confirmed by the customer&apos;s OTP</p>
                ) : shopOrder.status === "cancelled" ? (
                  <p className='text-sm text-red-600'>{cancelLabel(shopOrder.cancelledBy)}</p>
                ) : (
                <select
                  value={shopOrder.status}
                  disabled={Boolean(shopOrder.assignedDeliveryBoy) && shopOrder.status === "out of delivery"}
                  aria-label="Order status"
                  onChange={(e) => {
                    const selectedStatus = e.target.value
                    const shopId = shopOrder?.shop?._id || shopOrder?.shop
                    handleStatusChange(data._id, shopId, selectedStatus)
                  }}
                  className='border border-orange-300 rounded-xl px-3 py-2 text-sm capitalize outline-none focus:ring-2 focus:ring-[#ff4d2d] bg-white disabled:opacity-60 disabled:cursor-not-allowed'
                >
                  <option value="pending">pending</option>
                  <option value="preparing">preparing</option>
                  <option value="out of delivery">out of delivery</option>
                </select>
                )}
              </div>

              {!shopOrder.assignedDeliveryBoy
                && !["delivered", "cancelled"].includes(shopOrder.status)
                && String(shopOrder.owner?._id || shopOrder.owner) === String(userId) && (
                <button
                  onClick={() => handleCancel(data._id, shopOrder.shop?._id || shopOrder.shop)}
                  disabled={cancelling}
                  className='border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 w-fit'
                >
                  {cancelling ? "Cancelling..." : "Cancel Order"}
                </button>
              )}

              <div className='text-lg font-bold text-gray-800'>
                Total: <span className='text-[#ff4d2d]'>₹{shopOrder.totalAmount}</span>
              </div>
            </div>

            {shopOrder.status === "cancelled" && refundDue(data) > 0 && (
              <div className='mt-5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900'>
                <p className='font-semibold'>
                  Refund pending: ₹{shopOrder.totalAmount}
                  {allCancelled && deliveryFee > 0 ? ` + ₹${deliveryFee} delivery fee` : ""}
                </p>
                {data.razorpayPaymentId && (
                  <p className='break-all'>Razorpay payment: {data.razorpayPaymentId}</p>
                )}
              </div>
            )}

            {shopOrder.status === "out of delivery" && (
              <div className='mt-5 bg-[#f8fafc] border border-gray-200 p-4 rounded-2xl'>
                {shopOrder.assignedDeliveryBoy ? (
                  <>
                    <h4 className='font-semibold text-gray-800 mb-1'>Delivery Partner</h4>
                    <p className='text-sm text-gray-700'>
                      {shopOrder.assignedDeliveryBoy.fullName || "A partner has accepted this order"}
                      {shopOrder.assignedDeliveryBoy.mobile ? ` · ${shopOrder.assignedDeliveryBoy.mobile}` : ""}
                    </p>
                  </>
                ) : (
                  <>
                    <h4 className='font-semibold text-gray-800 mb-1'>Waiting for a delivery partner</h4>
                    <p className='text-sm text-gray-500'>
                      The order stays open until a partner accepts it.
                    </p>

                    {shopOrder.assignment?.availableDeliveryBoys?.length > 0 && (
                      <div className='space-y-2 mt-3'>
                        <p className='text-sm font-medium text-gray-700'>Online when you sent it</p>
                        {shopOrder.assignment.availableDeliveryBoys.map((boy, i) => (
                          <div
                            key={boy._id || i}
                            className='flex justify-between items-center bg-white rounded-xl px-4 py-3 border border-gray-100 shadow-sm'
                          >
                            <p className='font-medium text-gray-800'>{boy.fullName}</p>
                            <p className='text-sm text-gray-500'>{boy.mobile}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default OwnerOrderCard