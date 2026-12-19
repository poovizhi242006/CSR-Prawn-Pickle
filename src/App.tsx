import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { Layout } from './components/layout/Layout'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import CollectionPage from './pages/CollectionPage'
import ContactPage from './pages/ContactPage'
import FlavourCompassPage from './pages/FlavourCompassPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import HomePage from './pages/HomePage'
import IngredientsPage from './pages/IngredientsPage'
import NotFoundPage from './pages/NotFoundPage'
import OrderSentPage from './pages/OrderSentPage'
import OrdersPage from './pages/OrdersPage'
import NotificationsPage from './pages/NotificationsPage'
import OrderPlacedPage from './pages/OrderPlacedPage'
import OwnerOrdersPage from './pages/OwnerOrdersPage'
import OurStoryPage from './pages/OurStoryPage'
import PairingsPage from './pages/PairingsPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SignInPage from './pages/SignInPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/our-story', element: <OurStoryPage /> },
      { path: '/collection', element: <CollectionPage /> },
      { path: '/collection/:slug', element: <ProductDetailsPage /> },
      { path: '/flavour-compass', element: <FlavourCompassPage /> },
      { path: '/pairings', element: <PairingsPage /> },
      { path: '/ingredients', element: <IngredientsPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/sign-in', element: <SignInPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      // Signed-in customers only: visitors are sent to sign in, then brought back.
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/checkout', element: <CheckoutPage /> },
          { path: '/order-sent', element: <OrderSentPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/order-placed/:ref', element: <OrderPlacedPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/owner/orders', element: <OwnerOrdersPage /> },
        ],
      },
      { path: '/contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
