import type { ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from './context'

const off = () => Promise.reject(new Error('Customer accounts are switched off (ACCOUNTS in src/data/site.ts).'))

/** Nobody is ever signed in. Used while ACCOUNTS is off, so Firebase sign-in is never downloaded. */
const SIGNED_OUT: AuthContextValue = {
  user: null,
  loading: false,
  signInWithEmail: off,
  signInWithGoogle: off,
  register: off,
  sendReset: off,
  checkResetCode: off,
  confirmReset: off,
  updateName: off,
  changePassword: off,
  deleteAccount: off,
  signOut: () => Promise.resolve(),
}

export function SignedOutProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={SIGNED_OUT}>{children}</AuthContext.Provider>
}
