// src/lib/gemini/predict.ts
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

export async function detectHotspots(ward: string) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const q = query(
    collection(db, 'reports'),
    where('ward', '==', ward),
    where('createdAt', '>=', thirtyDaysAgo.toISOString())
  );
  
  const snapshot = await getDocs(q);
  const reports = snapshot.docs.map(d => d.data());
  
  const locationCount: Record<string, number> = {};
  
  reports.forEach(report => {
    if (report.lat && report.lon) {
      const key = `${report.lat.toFixed(3)},${report.lon.toFixed(3)}`;
      locationCount[key] = (locationCount[key] || 0) + 1;
    }
  });
  
  const hotspots = [];
  for (const [location, count] of Object.entries(locationCount)) {
    if (count >= 3) {
      hotspots.push({
        location,
        reportCount: count,
        recommendation: 'COMPLETE REPAIR NEEDED - Temporary fixes failing',
        priority: count >= 5 ? 'HIGH' : 'MEDIUM'
      });
    }
  }
  
  return hotspots;
}

export async function predictMaintenanceNeeds(ward: string) {
  const q = query(
    collection(db, 'reports'),
    where('ward', '==', ward),
    where('type', '==', 'drainage'),
    where('status', '==', 'resolved')
  );
  
  const snapshot = await getDocs(q);
  const reports = snapshot.docs.map(d => d.data());
  
  const patterns = reports.reduce((acc: any, report) => {
    const area = report.location?.substring(0, 10) || 'unknown';
    if (!acc[area]) {
      acc[area] = { count: 0, lastFixed: null };
    }
    acc[area].count++;
    acc[area].lastFixed = report.resolvedAt;
    return acc;
  }, {});
  
  return Object.entries(patterns)
    .filter(([_, data]: any) => data.count > 2)
    .map(([area, data]: any) => ({
      area,
      frequency: data.count,
      lastFixed: data.lastFixed,
      recommendation: 'Schedule permanent infrastructure upgrade'
    }));
}