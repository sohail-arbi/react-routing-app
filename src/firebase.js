import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBiOwd0jwBlU1ZmaN1GR0Lq-zuM8Vm2Ync',
  authDomain: 'reactroutingquiz.firebaseapp.com',
  projectId: 'reactroutingquiz',
  storageBucket: 'reactroutingquiz.firebasestorage.app',
  messagingSenderId: '463508189138',
  appId: '1:463508189138:web:74c49e037b75b98f4ee20b',
  measurementId: 'G-X78J2S8VJC',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
