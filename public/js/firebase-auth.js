import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

console.log('Firebase auth module loaded');

const firebaseConfig = {
  apiKey: "AIzaSyBTWV29eflxDGQElziRegie8sMbg-HEoe0",
  authDomain: "mcpdfpro.firebaseapp.com",
  projectId: "mcpdfpro",
  storageBucket: "mcpdfpro.firebasestorage.app",
  messagingSenderId: "198665788795",
  appId: "1:198665788795:web:1b08ebf9298f5af9b971de",
  measurementId: "G-QGFJ1TQYJL"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function sessionLogin(user, redirect = '/') {
  const idToken = await user.getIdToken();
  const res = await fetch('/auth/firebase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, redirect })
  });
  if (res.ok) {
    const data = await res.json();
    window.location.href = data.redirect || '/';
  } else {
    const err = await res.json();
    showError(err.error || 'Authentication failed.');
  }
}

function showError(msg) {
  const el = document.getElementById('auth-error');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

// Email/password login
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const redirect = document.getElementById('redirect-input')?.value || '/';
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      await sessionLogin(user, redirect);
    } catch (err) {
      showError(err.message);
    }
  });
}

// Email/password signup
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  console.log('Signup form found, attaching listener');
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Form submitted, Firebase signup starting...');
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const plan = document.getElementById('plan-input').value;

    if (password !== confirmPassword) return showError('Passwords do not match.');
    if (!document.getElementById('terms').checked) return showError('Please accept the Terms of Service.');

    try {
      console.log('Creating user with email:', email);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: `${firstName} ${lastName}` });
      await sessionLogin(user, `/?signup=success&plan=${plan}`);
    } catch (err) {
      console.error('Signup error:', err);
      showError(err.message);
    }
  });
}

// Google sign-in
document.querySelectorAll('.google-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    try {
      const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
      await sessionLogin(user);
    } catch (err) {
      showError(err.message);
    }
  });
});

// GitHub sign-in
document.querySelectorAll('.github-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    try {
      const { user } = await signInWithPopup(auth, new GithubAuthProvider());
      await sessionLogin(user);
    } catch (err) {
      showError(err.message);
    }
  });
});
