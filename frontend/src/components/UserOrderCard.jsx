import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { cancelLabel, cancelShopOrder, refundDue } from '../orderCancel'
import { updateRealtimeOrderStatus } from '../redux/userSlice'
import { notify, errMsg } from '../toast'

function UserOrderCard({ data }) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const role = useSelector(state => state.user.userData?.role)
  const [cancellingShop, setCancellingShop] = useState(null)

  if (!data) return null

  const shopOrders = data.shopOrders || []
  const overallStatus = shopOrders.find(so => so.status !== "cancelled")?.status
    || (shopOrders.length ? "cancelled" : "pending")
  const refund = refundDue(data)

  const handleCancel = async (shopOrder) => {
    const shopId = shopOrder.shop?._id || shopOrder.shop

    if (!window.confirm(`Cancel your order from ${shopOrder.shop?.name || "this shop"}? This cannot be undone.`)) return

    setCancellingShop(shopId)

    try {
      const result = await cancelShopOrder(data._id, shopId)
      dispatch(updateRealtimeOrderStatus({ ...result.data, orderId: data._id, shopId }))
      notify.success("Order cancelled")
    } catch (error) {
      notify.error(errMsg(error, "Could not cancel the order"))
    } finally {
      setCancellingShop(null)
    }
  }

  const getStatusColor = (status) => {
    const s = status?.toLowerCase()
    if (s === "pending") return "text-yellow-600 bg-yellow-100"
    if (s === "accepted" || s === "preparing") return "text-blue-600 bg-blue-100"
    if (s === "out for delivery" || s === "out of delivery") return "text-purple-600 bg-purple-100"
    if (s === "delivered") return "text-green-600 bg-green-100"
    if (s === "cancelled") return "text-red-600 bg-red-100"
    return "text-gray-600 bg-gray-100"
  }

  return (
    <div className='bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 p-5 border border-[#ffe5de]'>

      {/* Top Row */}
      <div className='flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-5'>
        <div>
          <h2 className='text-xl font-bold text-gray-800'>
            Order #{data?._id?.slice(-6) || "N/A"}
          </h2>
          <p className='text-sm text-gray-500 mt-1'>
            Date: {new Date(data?.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })}
          </p>
        </div>

        <div className='text-left sm:text-right space-y-1'>
          <p className='text-sm text-gray-500'>
            Payment:{" "}
            <span className='uppercase text-gray-700 font-medium'>
              {data?.paymentMethod || "N/A"}
            </span>
          </p>

          <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(overallStatus)}`}>
            {overallStatus}
          </div>
        </div>
      </div>

      {/* Shop Orders */}
      <div className='space-y-5'>
        {data?.shopOrders?.map((shopOrder, index) => (
          <div
            key={index}
            className='border border-[#ffe5de] rounded-2xl p-4 bg-[#fffaf8]'
          >
            {/* Shop Name */}
            <h3 className='text-xl font-semibold text-gray-800 mb-4'>
              {shopOrder?.shop?.name || "Shop"}
            </h3>

            {/* Items */}
            <div className='space-y-4'>
              {shopOrder?.items?.map((item, i) => (
                <div
                  key={i}
                  className='flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white p-3 rounded-xl border border-gray-100 shadow-sm'
                >
                  <img
                    src={item?.image}
                    alt={item?.name}
                    className='w-full sm:w-[120px] h-[90px] object-cover rounded-xl border'
                  />

                  <div className='flex-1'>
                    <p className='text-lg font-medium text-gray-800'>
                      {item?.name}
                    </p>
                    <p className='text-gray-500 text-sm mt-1'>
                      Qty: {item?.quantity} × ₹{item?.price}
                    </p>
                  </div>

                  <p className='text-[#ff4d2d] font-semibold text-base'>
                    ₹{item?.quantity * item?.price}
                  </p>
                </div>
              ))}
            </div>

            {/* Divider */}
            <hr className='my-4 border-gray-200' />

            {/* Subtotal */}
            <div className='flex flex-wrap justify-between items-center gap-3'>
              <p className='text-lg font-semibold text-gray-800'>
                Subtotal: ₹{shopOrder?.totalAmount || 0}
              </p>

              {shopOrders.length > 1 && (
                <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(shopOrder.status)}`}>
                  {shopOrder.status}
                </span>
              )}

              {role === "user" && shopOrder.status === "pending" && (
                <button
                  onClick={() => handleCancel(shopOrder)}
                  disabled={cancellingShop !== null}
                  className='border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50'
                >
                  {cancellingShop === (shopOrder.shop?._id || shopOrder.shop) ? "Cancelling..." : "Cancel Order"}
                </button>
              )}
            </div>

            {shopOrder.status === "cancelled" && (
              <p className='mt-3 text-sm font-medium text-red-600'>{cancelLabel(shopOrder.cancelledBy)}</p>
            )}
          </div>
        ))}
      </div>

      {refund > 0 && (
        <p className='mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900'>
          Refund pending: ₹{refund}
        </p>
      )}

      {/* Bottom Row */}
      <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-6'>
        <p className='text-2xl font-bold text-gray-800'>
          Total: ₹{data?.totalAmount || 0}
        </p>

        <button
          onClick={() => navigate(`/track-order/${data._id}`)}
          className='bg-[#ff4d2d] hover:bg-[#e64526] hover:scale-105 transition-all duration-200 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg'
        >
          Track Order
        </button>
      </div>
    </div>
  )
}

export default UserOrderCard