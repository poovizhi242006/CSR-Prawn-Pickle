import {
  browserLocalPersistence,
  browserSessionPersistence,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
} from 'firebase/auth'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { auth } from '../lib/firebase'
import { AuthContext, leaveTo, toAuthUser, type AuthContextValue, type AuthUser } from './context'

// "Remember me" keeps the session after the browser closes; otherwise it ends with the tab session.
const persistenceFor = (remember: boolean) => (remember ? browserLocalPersistence : browserSessionPersistence)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (u) leaveTo.path = null
        setUser(u ? toAuthUser(u) : null)
        setLoading(false)
      }),
    [],
  )

  // Firebase doesn't announce profile changes, so refresh our copy after updating one.
  const refresh = useCallback(() => {
    if (auth.currentUser) setUser(toAuthUser(auth.currentUser))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async signInWithEmail(email, password, remember) {
        await setPersistence(auth, persistenceFor(remember))
        await signInWithEmailAndPassword(auth, email.trim(), password)
      },
      async signInWithGoogle(remember) {
        await setPersistence(auth, persistenceFor(remember))
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        await signInWithPopup(auth, provider)
      },
      async register(name, email, password) {
        await setPersistence(auth, browserLocalPersistence)
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await updateProfile(cred.user, { displayName: name.trim() })
        refresh()
      },
      async sendReset(email) {
        await sendPasswordResetEmail(auth, email.trim(), { url: `${window.location.origin}/sign-in` })
      },
      checkResetCode: (code) => verifyPasswordResetCode(auth, code),
      confirmReset: (code, newPassword) => confirmPasswordReset(auth, code, newPassword),
      async updateName(name) {
        if (!auth.currentUser) return
        await updateProfile(auth.currentUser, { displayName: name.trim() })
        refresh()
      },
      async changePassword(current, next) {
        const u = auth.currentUser
        if (!u?.email) throw new Error('auth/no-current-user')
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, current))
        await updatePassword(u, next)
      },
      async deleteAccount(password) {
        const u = auth.currentUser
        if (!u) throw new Error('auth/no-current-user')
        if (password !== undefined && u.email) {
          await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password))
        } else {
          const provider = new GoogleAuthProvider()
          provider.setCustomParameters({ prompt: 'select_account', login_hint: u.email ?? '' })
          await reauthenticateWithPopup(u, provider)
        }
        await deleteUser(u)
      },
      signOut: () => firebaseSignOut(auth),
    }),
    [user, loading, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
