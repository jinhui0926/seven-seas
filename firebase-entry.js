import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: "AIzaSyD9InQpRDrOS6FtXJZ2OgTJY3PLQVXlUtA",
  authDomain: "seven-seas-ce579.firebaseapp.com",
  projectId: "seven-seas-ce579",
  storageBucket: "seven-seas-ce579.firebasestorage.app",
  messagingSenderId: "545344202279",
  appId: "1:545344202279:web:d66e7b1efc975f08d2d002",
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });
let user = null, ready = false;
const emit = () => window.dispatchEvent(new CustomEvent('fbchange'));
onAuthStateChanged(auth, u => { user = u; ready = true; emit(); });
getRedirectResult(auth).catch(() => {});
const ref = slot => doc(db, 'users', user.uid, 'saves', slot);
window.FBX = {
  get ready() { return ready; },
  get user() { return user ? { name: user.displayName || '', email: user.email || '', uid: user.uid } : null; },
  async signIn() {
    try { await signInWithPopup(auth, provider); }
    catch (e) { if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) await signInWithRedirect(auth, provider); else throw e; }
  },
  signOut: () => signOut(auth),
  async save(slot, meta, data) { await setDoc(ref(slot), { meta, data, v: 1, at: serverTimestamp() }); },
  async load(slot) { const s = await getDoc(ref(slot)); return s.exists() ? s.data() : null; },
  async remove(slot) { await deleteDoc(ref(slot)); },
};
emit();
