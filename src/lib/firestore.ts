import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  query, 
  where, 
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { getDb, getFirebaseAuth } from './firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const auth = getFirebaseAuth();
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const addProjectToFirestore = async (project: any) => {
  const auth = getFirebaseAuth();
  const db = getDb();
  if (!auth.currentUser) throw new Error("User must be authenticated");

  try {
    await addDoc(collection(db, 'projects'), {
      ...project,
      ownerId: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'projects');
  }
};

export const addTeamMemberToFirestore = async (member: any) => {
  const auth = getFirebaseAuth();
  const db = getDb();
  if (!auth.currentUser) throw new Error("User must be authenticated");

  try {
    await addDoc(collection(db, 'team'), {
      ...member,
      ownerId: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'team');
  }
};

export const subscribeToProjects = (userId: string, callback: (projects: any[]) => void) => {
  const db = getDb();
  const q = query(collection(db, 'projects'), where('ownerId', '==', userId));
  
  return onSnapshot(q, (snapshot) => {
    const projects = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(projects);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  });
};

export const subscribeToTeam = (userId: string, callback: (team: any[]) => void) => {
  const db = getDb();
  const q = query(collection(db, 'team'), where('ownerId', '==', userId));
  
  return onSnapshot(q, (snapshot) => {
    const team = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(team);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'team');
  });
};

export const sendMessageToFirestore = async (text: string) => {
  const auth = getFirebaseAuth();
  const db = getDb();
  if (!auth.currentUser) throw new Error("User must be authenticated");

  try {
    await addDoc(collection(db, 'messages'), {
      text,
      senderName: auth.currentUser.displayName || 'Team Member',
      senderId: auth.currentUser.uid,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'messages');
  }
};

export const subscribeToMessages = (callback: (messages: any[]) => void) => {
  const db = getDb();
  const q = query(collection(db, 'messages'), where('timestamp', '!=', null)); // Simplified for now
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: (doc.data().timestamp as Timestamp)?.toDate()
    })).sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
    callback(messages);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  });
};
