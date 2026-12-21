import { createContext } from 'react'
import type { User } from 'firebase/auth'

/** The signed-in customer, as the app needs it. */
export type AuthUser = {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
  /** e.g. ['password'] or ['google.com'] */
  providers: string[]
  createdAt: string | null
  lastSignInAt: string | null
  emailVerified: boolean
}

export const toAuthUser = (u: User): AuthUser => ({
  uid: u.uid,
  displayName: u.displayName,
  email: u.email,
  photoURL: u.photoURL,
  providers: u.providerData.map((p) => p.providerId),
  createdAt: u.metadata.creationTime ?? null,
  lastSignInAt: u.metadata.lastSignInTime ?? null,
  emailVerified: u.emailVerified,
})

export type AuthContextValue = {
  user: AuthUser | null
  /** True until Firebase has restored any saved session. */
  loading: boolean
  signInWithEmail: (email: string, password: string, remember: boolean) => Promise<void>
  signInWithGoogle: (remember: boolean) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  sendReset: (email: string) => Promise<void>
  checkResetCode: (code: string) => Promise<string>
  confirmReset: (code: string, newPassword: string) => Promise<void>
  updateName: (name: string) => Promise<void>
  /** Email sign-ins: checks the current password, then sets the new one. */
  changePassword: (current: string, next: string) => Promise<void>
  /** Re-checks who it is (password, or Google when no password is given), then deletes the sign-in. */
  deleteAccount: (password?: string) => Promise<void>
  signOut: () => Promise<void>
}


/** Where a protected page should go when the customer leaves on purpose (sign out, delete account) instead of the sign-in page. */
export const leaveTo: { path: string | null } = { path: null }

export const AuthContext = createContext<AuthContextValue | null>(null)
