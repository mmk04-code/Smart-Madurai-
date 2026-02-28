// src/lib/firebase/multiTenant.ts
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './config';

export async function getReportsByUserRole(
  role: string,
  userId: string,
  ward?: string,
  district?: string
) {
  if (role === 'admin' && ward) {
    return getReportsByWard(ward);
  }
  
  if (role === 'superadmin' && district) {
    return getReportsByDistrict(district);
  }
  
  if (role === 'citizen') {
    return getAllPublicReports();
  }
  
  throw new Error('Unauthorized access');
}

async function getReportsByWard(ward: string) {
  const q = query(collection(db, 'reports'), where('ward', '==', ward));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function getReportsByDistrict(district: string) {
  const q = query(collection(db, 'reports'), where('district', '==', district));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function getAllPublicReports() {
  const q = query(collection(db, 'reports'), where('status', '!=', 'resolved'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}