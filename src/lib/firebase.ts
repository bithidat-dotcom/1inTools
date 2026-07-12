import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Get config from the injected file if it exists, otherwise use environment variables
// In AI Studio, the config is automatically provided.
const getFirebaseConfig = () => {
  try {
    // We can fetch the config if we want, or just rely on standard env vars if available.
    // For AI studio web platform:
    const config = require('../../firebase-applet-config.json');
    return config.webConfig;
  } catch (e) {
    return {};
  }
};

const app = initializeApp(getFirebaseConfig());
export const db = getFirestore(app);
