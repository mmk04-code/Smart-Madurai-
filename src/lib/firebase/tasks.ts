// src/lib/firebase/tasks.ts
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  updateDoc,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from './config';

export interface Task {
  id?: string;
  reportId: string;
  workerId: string;
  assignedBy: string;
  assignedAt: Date;
  deadline: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  beforePhoto?: string;
  afterPhoto?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  locationVerified?: boolean;
  notes?: string;
}

export async function assignTask(task: Omit<Task, 'id' | 'assignedAt'>) {
  const tasksRef = collection(db, 'tasks');
  const docRef = await addDoc(tasksRef, {
    ...task,
    assignedAt: new Date().toISOString(),
    status: 'pending',
  });
  
  const reportRef = doc(db, 'reports', task.reportId);
  await updateDoc(reportRef, { 
    status: 'assigned',
    assignedTo: task.workerId 
  });
  
  return docRef.id;
}

export async function getTasksByWorker(workerId: string) {
  const q = query(
    collection(db, 'tasks'),
    where('workerId', '==', workerId),
    orderBy('assignedAt', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function completeTask(
  taskId: string, 
  afterPhoto: string
) {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    status: 'completed',
    afterPhoto,
    completedAt: new Date().toISOString(),
  });
  
  const taskSnap = await getDoc(taskRef);
  const task = taskSnap.data();
  
  if (task?.reportId) {
    const reportRef = doc(db, 'reports', task.reportId);
    await updateDoc(reportRef, { status: 'resolved' });
  }
}

export async function flagForInquiry(workerId: string, reason: string) {
  await addDoc(collection(db, 'disciplinary'), {
    workerId,
    reason,
    date: new Date().toISOString(),
    status: 'pending_inquiry',
  });
}