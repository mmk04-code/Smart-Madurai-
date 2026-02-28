// src/lib/firebase/auth.ts
import { 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';

export interface User {
  uid: string;
  email: string;
  role: 'citizen' | 'worker' | 'admin' | 'superadmin';
  name: string;
  ward?: string;
  district?: string;
  employeeId?: string;
}

export async function signIn(email: string, password: string): Promise<User> {
  try {
    // 1. Authenticate with Firebase
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    
    // 2. Get user profile from Firestore
    const userDoc = await getDoc(doc(db, 'users', uid));
    
    if (!userDoc.exists()) {
      throw new Error('User profile not found');
    }
    
    const userData = userDoc.data();
    
    // 3. Return user with role
    return {
      uid,
      email: userCredential.user.email!,
      role: userData.role,
      name: userData.name,
      ward: userData.ward,
      district: userData.district,
      employeeId: userData.employeeId,
    };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function signOut() {
  await firebaseSignOut(auth);
}