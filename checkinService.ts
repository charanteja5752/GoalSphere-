import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '../lib/firebase';

export interface Checkin {
  id: string;
  goalId: string;
  employeeId: string;
  managerId: string;
  actualAchievement: string;
  progressStatus: 'not-started' | 'on-track' | 'completed' | 'delayed';
  comment: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  timestamp: any;
}

const logAction = async (action: string, path: string, details: string) => {
  try {
    await addDoc(collection(db, 'auditLogs'), {
      userId: auth.currentUser?.uid,
      userName: auth.currentUser?.displayName || auth.currentUser?.email,
      action,
      path,
      details,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error('Audit Log Failed', err);
  }
};

export const CheckinService = {
  getCheckinsByGoal: (goalId: string, callback: (checkins: Checkin[]) => void) => {
    const q = query(collection(db, 'checkins'), where('goalId', '==', goalId));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Checkin)));
    });
  },

  createCheckin: async (checkin: Omit<Checkin, 'id' | 'timestamp'>) => {
    try {
      const docRef = await addDoc(collection(db, 'checkins'), {
        ...checkin,
        timestamp: serverTimestamp()
      });
      await logAction('CREATE_CHECKIN', `checkins/${docRef.id}`, `Check-in for goal ${checkin.goalId} (${checkin.quarter})`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'checkins');
    }
  },
  
  getCheckinsByEmployee: (employeeId: string, callback: (checkins: Checkin[]) => void) => {
    const q = query(collection(db, 'checkins'), where('employeeId', '==', employeeId));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Checkin)));
    });
  }
};
