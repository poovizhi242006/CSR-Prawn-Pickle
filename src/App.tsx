import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { Layout } from './components/layout/Layout'
import { SignedOutProvider } from './auth/SignedOutProvider'
import { ACCOUNTS, DIRECT_ORDERS } from './data/site'

/**
 * Every page except the homepage downloads only when it is first opened, so the first visit stays light.
 * The router waits for the page before switching, so there is no blank flash.
 */
const RELOAD_KEY = 'csr-reloaded-for-update'
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => {
  try {
    return { Component: (await load()).default }
  } catch (err) {
    // A tab opened before a new version went live asks for page files that no longer exist.
    // Reload once to fetch the new version (at most once a minute, so a real outage can't loop).
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    if (Date.now() - last > 60_000) {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
      window.location.reload()
      return new Promise<never>(() => {})
    }
    throw err
  }
}
import HomePage from './pages/HomePage'

/** /collection?type=prawn → /?type=prawn#collection, keeping any filters or search. */
function CollectionRedirect() {
  const { search } = useLocation()
  return <Navigate to={`/${search}#collection`} replace />
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/our-story', lazy: page(() => import('./pages/OurStoryPage')) },
      // The collection lives on the homepage now: old links (with any filters) land on it.
      { path: '/collection', element: <CollectionRedirect /> },
      { path: '/collection/:slug', lazy: page(() => import('./pages/ProductDetailsPage')) },
      { path: '/flavour-compass', lazy: page(() => import('./pages/FlavourCompassPage')) },
      { path: '/pairings', lazy: page(() => import('./pages/PairingsPage')) },
      { path: '/ingredients', lazy: page(() => import('./pages/IngredientsPage')) },
      { path: '/cart', lazy: page(() => import('./pages/CartPage')) },
      ...(ACCOUNTS
        ? [
            { path: '/sign-in', lazy: page(() => import('./pages/SignInPage')) },
            { path: '/register', lazy: page(() => import('./pages/RegisterPage')) },
            { path: '/forgot-password', lazy: page(() => import('./pages/ForgotPasswordPage')) },
            { path: '/reset-password', lazy: page(() => import('./pages/ResetPasswordPage')) },
          ]
        : // Accounts off: old account links lead home.
          [
            ...['/sign-in', '/register', '/forgot-password', '/reset-password', '/owner/orders'].map((path) => ({ path, element: <Navigate to="/" replace /> })),
            { path: '/profile', element: <Navigate to="/settings" replace /> },
            { path: '/settings', lazy: page(() => import('./pages/SettingsPage')) },
          ]),
      // Signed-in customers only while ACCOUNTS is on: visitors are sent to sign in, then brought back.
      {
        element: ACCOUNTS ? <ProtectedRoute /> : undefined,
        children: [
          { path: '/checkout', lazy: page(() => import('./pages/CheckoutPage')) },
          { path: '/order-sent', lazy: page(() => import('./pages/OrderSentPage')) },
          ...(ACCOUNTS ? [{ path: '/profile', lazy: page(() => import('./pages/ProfilePage')) }] : []),
          { path: '/orders', lazy: page(() => import('./pages/OrdersPage')) },
          // Website-order pages: while CSR orders through WhatsApp only (DIRECT_ORDERS off), they lead to My Orders.
          DIRECT_ORDERS
            ? { path: '/order-placed/:ref', lazy: page(() => import('./pages/OrderPlacedPage')) }
            : { path: '/order-placed/:ref', element: <Navigate to="/orders" replace /> },
          DIRECT_ORDERS
            ? { path: '/notifications', lazy: page(() => import('./pages/NotificationsPage')) }
            : { path: '/notifications', element: <Navigate to="/orders" replace /> },
          ...(ACCOUNTS ? [{ path: '/owner/orders', lazy: page(() => import('./pages/OwnerOrdersPage')) }] : []),
        ],
      },
      { path: '/contact', lazy: page(() => import('./pages/ContactPage')) },
      { path: '*', lazy: page(() => import('./pages/NotFoundPage')) },
    ],
  },
])

// Firebase sign-in downloads only when accounts are on.
const AuthProvider = lazy(() => import('./auth/AuthContext').then((m) => ({ default: m.AuthProvider })))
const Accounts = ({ children }: { children: ReactNode }) =>
  ACCOUNTS ? (
    <Suspense fallback={null}>
      <AuthProvider>{children}</AuthProvider>
    </Suspense>
  ) : (
    <SignedOutProvider>{children}</SignedOutProvider>
  )

export default function App() {
  return (
    <Accounts>
      <RouterProvider router={router} />
    </Accounts>
  )
}
