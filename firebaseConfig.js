import { initializeApp } from 'firebase/app';

import {
    getAuth,
} from 'firebase/auth';

import {
    getFirestore,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAcwQJRaA4an46VOsoy12Vpq1he9F3ZVQc",
  authDomain: "kredflow-ac98c.firebaseapp.com",
  databaseURL: "https://kredflow-ac98c-default-rtdb.firebaseio.com",
  projectId: "kredflow-ac98c",
  storageBucket: "kredflow-ac98c.firebasestorage.app",
  messagingSenderId: "207986575876",
  appId: "1:207986575876:web:2b213f48e87660bff0c351"
};

const app =
  initializeApp(firebaseConfig);

export const auth =
  getAuth(app);

export const db =
  getFirestore(app);