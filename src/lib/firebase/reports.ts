// src/lib/firebase/reports.ts
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  limit,
  updateDoc,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from './config';
import { getNearestFirst } from '../utils/haversine';

export interface Report {
  id?: string;
  title: string;
  description: string;
  type: 'garbage' | 'drainage' | 'toilet' | 'plastic' | 'illegal_discharge';
  lat: number;
  lon: number;
  address: string;
  ward: string;
  district: string;
  images: string[];
  status: 'pending' | 'assigned' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  citizenId: string;
  createdAt: Date;
  likes: number;
  aiAnalysis?: {
    category: string;
    confidence: number;
    recommendations: string[];
  };
}

export async function createReport(report: Omit<Report, 'id' | 'createdAt'>) {
  const reportsRef = collection(db, 'reports');
  const docRef = await addDoc(reportsRef, {
    ...report,
    createdAt: new Date().toISOString(),
    likes: 0,
  });
  return docRef.id;
}

export async function getReportsByLocation(
  userLat: number,
  userLon: number,
  radius: number = 5
) {
  const reportsRef = collection(db, 'reports');
  const snapshot = await getDocs(reportsRef);
  const reports = snapshot.docs.map(doc => ({ 
    id: doc.id, 
    ...doc.data() 
  })) as Report[];
  
  return getNearestFirst(userLat, userLon, reports, radius);
}

export async function getReportsByWard(ward: string, status?: string) {
  let q = query(
    collection(db, 'reports'),
    where('ward', '==', ward),
    orderBy('createdAt', 'desc')
  );
  
  if (status) {
    q = query(q, where('status', '==', status));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateReportStatus(id: string, status: Report['status']) {
  const reportRef = doc(db, 'reports', id);
  await updateDoc(reportRef, { status });
}

export async function likeReport(reportId: string) {
  const reportRef = doc(db, 'reports', reportId);
  const reportSnap = await getDoc(reportRef);
  const currentLikes = reportSnap.data()?.likes || 0;
  await updateDoc(reportRef, { likes: currentLikes + 1 });
}