import React, { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import useGetCurrentUser from './hooks/useGetCurrentUser'
import { useDispatch, useSelector } from 'react-redux'
import Home from './pages/Home'
import Footer from './components/Footer'
import useGetCity from './hooks/useGetCity'
import useGetMyshop from './hooks/useGetMyShop'
import CreateEditShop from './pages/CreateEditShop'
import AddItem from './pages/AddItem'
import EditItem from './pages/EditItem'
import useGetShopByCity from './hooks/useGetShopByCity'
import useGetItemsByCity from './hooks/useGetItemsByCity'
import CartPage from './pages/CartPage'
import CheckOut from './pages/CheckOut'
import OrderPlaced from './pages/OrderPlaced'
import MyOrders from './pages/MyOrders'
import useGetMyOrders from './hooks/useGetMyOrders'
import useUpdateLocation from './hooks/useUpdateLocation'
import TrackOrderPage from './pages/TrackOrderPage'
import Shop from './pages/Shop'
import { io } from 'socket.io-client'
import Toaster from './components/Toaster'
import { apiBase, getToken } from './api'
import { notify } from './toast'
import {
  addMyOrder,
  incrementUnreadOrderCount,
  setAssignedDeliveryBoy,
  setSocket,
  updateRealtimeOrderStatus
} from './redux/userSlice'

const serverUrl = apiBase;

function App() {
  const { userData, socket, authChecked } = useSelector(state => state.user)
  const dispatch = useDispatch()

  useGetCurrentUser()
  useUpdateLocation()
  useGetCity()
  useGetMyshop()
  useGetShopByCity()
  useGetItemsByCity()
  useGetMyOrders()

  // socket connect
  useEffect(() => {
    if (!userData?._id) return

    // The server identifies the user from this token (not from anything we send later)
    const socketInstance = io(serverUrl, {
      auth: { token: getToken() },
      transports: ["websocket"]
    })

    dispatch(setSocket(socketInstance))

    socketInstance.on('connect', () => {
      console.log("Socket connected:", socketInstance.id)
    })

    return () => {
      socketInstance.disconnect()
    }
  }, [userData?._id, dispatch])

  // owner realtime new order
  useEffect(() => {
    if (!socket || !userData?._id || userData.role !== "owner") return

    const handleGlobalNewOrder = (data) => {
      console.log("GLOBAL OWNER RECEIVED newOrder:", data)

      dispatch(addMyOrder(data))
      dispatch(incrementUnreadOrderCount())
    }

    socket.off("newOrder", handleGlobalNewOrder)
    socket.on("newOrder", handleGlobalNewOrder)

    return () => {
      socket.off("newOrder", handleGlobalNewOrder)
    }
  }, [socket, userData, dispatch])

  useEffect(() => {
    if (!socket || !userData?._id) return

    const handleStatus = ({ orderId, shopId, status, cancelledBy, cancelledAt, shopName }) => {
      dispatch(updateRealtimeOrderStatus({ orderId, shopId, status, cancelledBy, cancelledAt }))

      if (status !== "cancelled") return

      if (userData.role === "user" && cancelledBy === "owner") {
        notify.info(`${shopName} cancelled your order`)
      } else if (userData.role === "user" && cancelledBy === "deliveryBoy") {
        notify.info(`Your order from ${shopName} was closed: the delivery partner could not reach you`)
      } else if (userData.role === "owner" && cancelledBy === "customer") {
        notify.info("A customer cancelled an order")
      } else if (userData.role === "owner" && cancelledBy === "deliveryBoy") {
        notify.info("An order was not delivered: the customer did not respond")
      }
    }

    const handleAssigned = ({ orderId, shopId, assignedDeliveryBoy }) => {
      dispatch(setAssignedDeliveryBoy({ orderId, shopId, assignedDeliveryBoy }))
    }

    socket.on("update-status", handleStatus)
    socket.on("delivery-boy-assigned", handleAssigned)

    return () => {
      socket.off("update-status", handleStatus)
      socket.off("delivery-boy-assigned", handleAssigned)
    }
  }, [socket, userData?._id, userData?.role, dispatch])

  // Wait until we know whether the visitor is signed in (prevents redirecting a
  // refresh on /my-orders to the sign-in / home page)
  if (!authChecked) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-[#fff9f6]'>
        <div className='flex flex-col items-center gap-3'>
          <h1 className='text-3xl font-bold text-[#ff4d2d]'>Delicious</h1>
          <p className='text-gray-500 text-sm'>Loading...</p>
        </div>
        <Toaster />
      </div>
    )
  }

  return (
    <div className='min-h-screen flex flex-col bg-[#fff9f6]'>
      <div className='flex-1'>
        <Routes>
          <Route path='/signup' element={!userData ? <SignUp /> : <Navigate to={"/"} />} />
          <Route path='/signin' element={!userData ? <SignIn /> : <Navigate to={"/"} />} />
          <Route path='/forgot-password' element={!userData ? <ForgotPassword /> : <Navigate to={"/signin"} />} />
          <Route path='/' element={userData ? <Home /> : <Landing />} />
          <Route path='/create-edit-shop' element={userData ? <CreateEditShop /> : <Navigate to={"/signin"} />} />
          <Route path='/add-item' element={userData ? <AddItem /> : <Navigate to={"/signin"} />} />
          <Route path='/edit-item/:itemId' element={userData ? <EditItem /> : <Navigate to={"/signin"} />} />
          <Route path='/cart' element={userData ? <CartPage /> : <Navigate to={"/signin"} />} />
          <Route path='/checkout' element={userData ? <CheckOut /> : <Navigate to={"/signin"} />} />
          <Route path='/order-placed' element={userData ? <OrderPlaced /> : <Navigate to={"/signin"} />} />
          <Route path='/my-orders' element={userData ? <MyOrders /> : <Navigate to={"/signin"} />} />
          <Route path='/track-order/:orderId' element={userData ? <TrackOrderPage /> : <Navigate to={"/signin"} />} />
          <Route path='/shop/:shopId' element={userData ? <Shop /> : <Navigate to={"/signin"} />} />
          <Route path='*' element={<Navigate to={"/"} replace />} />
        </Routes>
      </div>

      {userData && <Footer />}
      <Toaster />
    </div>
  )
}

export default App