import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../../firebase';

export default function Login() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    const email = e.target.elements.email.value.trim();
    const password = e.target.elements.password.value;

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      console.log(`Firebase Auth: signed in ${credential.user.uid}.`);
      setStatus({ type: 'success', message: `Signed in as ${email}.` });
      e.target.reset();
      navigate('/products');
    } catch (error) {
      console.error('Firebase Auth: sign-in failed.', error);
      setStatus({
        type: 'error',
        message: error.code === 'auth/invalid-credential'
          ? 'Incorrect email or password.'
          : 'Could not sign in. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    setStatus(null);

    try {
      await signOut(auth);
      setUser(null);
      console.log('Firebase Auth: signed out.');
      setStatus({ type: 'success', message: 'Signed out successfully.' });
    } catch (error) {
      console.error('Firebase Auth: sign-out failed.', error);
      setStatus({ type: 'error', message: 'Could not sign out. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card form-box">
      <h1>Sign In</h1>
      <p className="muted">Access your saved orders and warranty info.</p>
      {authReady && user ? (
        <div className="form">
          <p>Signed in as <strong>{user.displayName || user.email}</strong>.</p>
          <button type="button" className="btn btn-primary" onClick={handleSignOut} disabled={busy}>
            {busy ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <input name="email" type="email" placeholder="Email address" required />
          <input name="password" type="password" placeholder="Password" required />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      )}
      {status && (
        <p className={`notice ${status.type}`} role="status" aria-live="polite">
          {status.message}
        </p>
      )}
      <p className="muted">
        New to Northline? <Link to="/register" className="text-link">Create an account</Link>
      </p>
    </section>
  );
}
