
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'

import { auth } from '../firebase'

// Create Firebase customer account
export async function createCustomerAccount(email, password) {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  )

  await sendEmailVerification(userCredential.user)

  return userCredential.user
}

// Customer login
export async function loginCustomer(email, password) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  )

  return userCredential.user
}

// Customer logout
export async function logoutCustomer() {
  await signOut(auth)
}

// Monitor authentication state
export function monitorAuthState(callback) {
  return onAuthStateChanged(auth, callback)
}
