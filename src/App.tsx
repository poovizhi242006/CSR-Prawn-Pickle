import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { Layout } from './components/layout/Layout'

/**
 * Every page except the homepage downloads only when it is first opened, so the first visit stays light.
 * The router waits for the page before switching, so there is no blank flash.
 */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default })
import HomePage from './pages/HomePage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/our-story', lazy: page(() => import('./pages/OurStoryPage')) },
      { path: '/collection', lazy: page(() => import('./pages/CollectionPage')) },
      { path: '/collection/:slug', lazy: page(() => import('./pages/ProductDetailsPage')) },
      { path: '/flavour-compass', lazy: page(() => import('./pages/FlavourCompassPage')) },
      { path: '/pairings', lazy: page(() => import('./pages/PairingsPage')) },
      { path: '/ingredients', lazy: page(() => import('./pages/IngredientsPage')) },
      { path: '/cart', lazy: page(() => import('./pages/CartPage')) },
      { path: '/sign-in', lazy: page(() => import('./pages/SignInPage')) },
      { path: '/register', lazy: page(() => import('./pages/RegisterPage')) },
      { path: '/forgot-password', lazy: page(() => import('./pages/ForgotPasswordPage')) },
      { path: '/reset-password', lazy: page(() => import('./pages/ResetPasswordPage')) },
      // Signed-in customers only: visitors are sent to sign in, then brought back.
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/checkout', lazy: page(() => import('./pages/CheckoutPage')) },
          { path: '/order-sent', lazy: page(() => import('./pages/OrderSentPage')) },
          { path: '/profile', lazy: page(() => import('./pages/ProfilePage')) },
          { path: '/orders', lazy: page(() => import('./pages/OrdersPage')) },
          { path: '/order-placed/:ref', lazy: page(() => import('./pages/OrderPlacedPage')) },
          { path: '/notifications', lazy: page(() => import('./pages/NotificationsPage')) },
          { path: '/owner/orders', lazy: page(() => import('./pages/OwnerOrdersPage')) },
        ],
      },
      { path: '/contact', lazy: page(() => import('./pages/ContactPage')) },
      { path: '*', lazy: page(() => import('./pages/NotFoundPage')) },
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
