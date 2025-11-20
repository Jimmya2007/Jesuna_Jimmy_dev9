// firebaseConfig.ts
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyC-PJDRE2KNwKqpezy7RSpuaoIWhSQqJN0",
  authDomain: "nineandbacc-fd78c.firebaseapp.com",
  projectId: "nineandbacc-fd78c",
  storageBucket: "nineandbacc-fd78c.appspot.com",
  messagingSenderId: "583681446673",
  appId: "1:583681446673:android:db95dd20e736d8259172b0",
};

// Initialize Firebase only if it hasn't been initialized yet
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
