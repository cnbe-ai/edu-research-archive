import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAYfD11SHJ7NGs2UApgg6HyCwB89JIWnBU',
  authDomain: 'edu-research-archive.firebaseapp.com',
  projectId: 'edu-research-archive',
  storageBucket: 'edu-research-archive.firebasestorage.app',
  messagingSenderId: '452339391782',
  appId: '1:452339391782:web:4b35883b27c10e23d5f5e7',
};

// 관리자 권한(글 작성·수정·삭제)을 허용할 Google 이메일 주소
export const ADMIN_EMAIL = 'cnbe70@gmail.com';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(app);

export function isAdminUser(user) {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}
