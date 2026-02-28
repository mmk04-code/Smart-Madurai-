// src/lib/firebase/users.ts
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc,
  query,
  where 
} from 'firebase/firestore';
import { db } from './config';
import type { User } from './auth';

export async function createUserProfile(user: Partial<User>) {
  const userRef = doc(db, 'users', user.uid!);
  await setDoc(userRef, {
    ...user,
    createdAt: new Date().toISOString(),
  });
}

export async function getUserById(uid: string) {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? userSnap.data() : null;
}

export async function getUsersByRole(role: string, ward?: string) {
  let q;
  if (ward) {
    q = query(
      collection(db, 'users'), 
      where('role', '==', role),
      where('ward', '==', ward)
    );
  } else {
    q = query(collection(db, 'users'), where('role', '==', role));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function getUsersByZone(district: string, ward?: string) {
  const constraints = [where('district', '==', district)];
  if (ward) {
    constraints.push(where('ward', '==', ward));
  }
  
  const q = query(collection(db, 'users'), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}