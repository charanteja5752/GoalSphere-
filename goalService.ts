import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '../lib/firebase';

export interface Goal {
  id: string;
  title: string;
  description: string;
  thrustArea: string;
  uomType: 'numeric' | 'percentage' | 'timeline' | 'zero-based';
  target: string;
  weightage: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  employeeId: string;
  managerId: string;
  isLocked: boolean;
  sharedGoalId?: string;
  comment?: string;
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

export const GoalService = {
  getGoalsByEmployee: (employeeId: string, callback: (goals: Goal[]) => void) => {
    const q = query(
      collection(db, 'goals'), 
      where('employeeId', '==', employeeId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const goals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal));
      callback(goals);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'goals');
    });
  },

  getGoalsByManager: (managerId: string, callback: (goals: Goal[]) => void) => {
    const q = query(
      collection(db, 'goals'), 
      where('managerId', '==', managerId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const goals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal));
      callback(goals);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'goals');
    });
  },

  createGoal: async (goal: Omit<Goal, 'id'>) => {
    try {
      const docRef = await addDoc(collection(db, 'goals'), {
        ...goal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isLocked: false
      });
      await logAction('CREATE_GOAL', `goals/${docRef.id}`, `New goal: ${goal.title}`);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'goals');
    }
  },

  updateGoal: async (goalId: string, updates: Partial<Goal>) => {
    try {
      const docRef = doc(db, 'goals', goalId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      await logAction('UPDATE_GOAL', `goals/${goalId}`, `Updated: ${Object.keys(updates).join(', ')}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `goals/${goalId}`);
    }
  }
};
