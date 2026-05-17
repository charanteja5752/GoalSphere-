import { 
  collection, 
  getDocs, 
  updateDoc, 
  doc, 
  addDoc,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
  department?: string;
  managerId?: string;
}

export const UserService = {
  getAllUsers: (callback: (users: UserProfile[]) => void) => {
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      const users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      callback(users);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
  },

  updateUser: async (uid: string, updates: Partial<UserProfile>) => {
    try {
      const docRef = doc(db, 'users', uid);
      await updateDoc(docRef, updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }
};

export const SharedGoalService = {
  getAll: (callback: (goals: any[]) => void) => {
    return onSnapshot(collection(db, 'sharedGoals'), (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  },
  create: async (goal: any) => {
    await addDoc(collection(db, 'sharedGoals'), {
      ...goal,
      createdAt: serverTimestamp()
    });
  }
};
