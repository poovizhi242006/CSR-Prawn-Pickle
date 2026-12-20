import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'
import { firebaseApp } from './firebase'

/**
 * Orders and notifications. Customers read only their own; see firestore.rules.
 * Kept apart from firebase.ts so visitors who are not signed in never download the database code.
 */
export const db = getFirestore(firebaseApp)

// Local testing only: `npm run dev:emulator` talks to the Firebase emulators, never the live project.
if (import.meta.env.VITE_USE_EMULATORS === 'true') connectFirestoreEmulator(db, '127.0.0.1', 8080)
