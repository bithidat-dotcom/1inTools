import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import config from '../../firebase-applet-config.json';

let firebaseApp: FirebaseApp;
let firestore: Firestore;
let auth: Auth;

export const getFirebaseApp = () => {
  if (getApps().length > 0) return getApp();
  
  const firebaseConfig = config as any;
  if (!firebaseConfig || !firebaseConfig.apiKey) {
    console.warn('Firebase config missing apiKey. Firebase features may not work.');
  }
  return initializeApp(firebaseConfig);
};

export const getDb = () => {
  if (!firestore) {
    const dbId = (config as any).firestoreDatabaseId;
    firestore = getFirestore(getFirebaseApp(), dbId || '(default)');
  }
  return firestore;
};

export const getFirebaseAuth = () => {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
  }
  return auth;
};
