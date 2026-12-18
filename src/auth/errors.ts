import { FirebaseError } from 'firebase/app'

/** Turns Firebase Authentication errors into short, friendly messages. Returns '' when nothing should be shown. */
export function authErrorMessage(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Email or password is incorrect.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Please choose a stronger password (at least 6 characters).'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.'
    case 'auth/network-request-failed':
      return 'No connection. Please check your internet and try again.'
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact us.'
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Please allow pop-ups and try again.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '' // The visitor closed the Google window: not an error.
    case 'auth/account-exists-with-different-credential':
      return 'This email is already registered with a password. Sign in with email and password instead.'
    case 'auth/expired-action-code':
      return 'This reset link has expired. Please request a new one.'
    case 'auth/invalid-action-code':
      return 'This reset link is invalid or has already been used. Please request a new one.'
    case 'auth/unauthorized-domain':
      return 'Sign-in is not enabled for this website address yet.'
    case 'auth/requires-recent-login':
      return 'For your security, please sign in again and retry.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
