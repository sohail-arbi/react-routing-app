import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../firebase';

export default function Register() {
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

    const name = e.target.elements.name.value.trim();
    const email = e.target.elements.email.value.trim();
    const password = e.target.elements.password.value;

    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      console.log(`Firebase Auth: created account ${credential.user.uid}.`);
      setStatus({ type: 'success', message: `Account created for ${name}!` });
      e.target.reset();
      navigate('/products');
    } catch (error) {
      console.error('Firebase Auth: account creation failed.', error);
      setStatus({
        type: 'error',
        message: error.code === 'auth/email-already-in-use'
          ? 'An account already exists for this email.'
          : error.code === 'auth/weak-password'
            ? 'Password must be at least 6 characters.'
            : 'Could not create the account. Please try again.',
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
      <h1>Create Account</h1>
      <p className="muted">Register to track orders and manage returns.</p>
      {authReady && user ? (
        <div className="form">
          <p>Signed in as <strong>{user.displayName || user.email}</strong>.</p>
          <button type="button" className="btn btn-primary" onClick={handleSignOut} disabled={busy}>
            {busy ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <input name="name" type="text" placeholder="Full name" required />
          <input name="email" type="email" placeholder="Email address" required />
          <input name="password" type="password" placeholder="Create password" required />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      )}
      {status && (
        <p className={`notice ${status.type}`} role="status" aria-live="polite">
          {status.message}
        </p>
      )}
      <p className="muted">
        Already have an account? <Link to="/login" className="text-link">Sign in</Link>
      </p>
    </section>
  );
}
