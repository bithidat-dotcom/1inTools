import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import config from '../../firebase-applet-config.json';

let firebaseApp: FirebaseApp;
let firestore: Firestore;

export const getFirebaseApp = () => {
  if (getApps().length > 0) return getApp();
  
  const firebaseConfig = config.webConfig;
  if (!firebaseConfig || !firebaseConfig.apiKey) {
    console.warn('Firebase config missing apiKey. Firebase features may not work.');
  }
  return initializeApp(firebaseConfig || {});
};

export const getDb = () => {
  if (!firestore) {
    firestore = getFirestore(getFirebaseApp());
  }
  return firestore;
};
