import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../firebase';

export default function Navbar({ bagCount }) {
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const cls = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut(auth);
      setUser(null);
      console.log('Firebase Auth: signed out.');
    } catch (error) {
      console.error('Firebase Auth: sign-out failed.', error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="nav">
      <div className="wrap nav-row">
        <Link to="/" className="brand">Northline</Link>
        <nav className="links">
          <NavLink to="/" end className={cls}>Home</NavLink>
          <NavLink to="/products" className={cls}>Shop</NavLink>
          <NavLink to="/about" className={cls}>About</NavLink>
          <NavLink to="/contact" className={cls}>Contact</NavLink>
          {user ? (
            <>
              <span className="nav-link">{user.displayName || user.email}</span>
              <button type="button" className="btn" onClick={handleSignOut} disabled={busy}>
                {busy ? 'Signing Out...' : 'Sign Out'}
              </button>
            </>
          ) : (
            <>
              <span className="nav-link">Sign in or create a new account</span>
              <NavLink to="/login" className={cls}>Sign In</NavLink>
              <NavLink to="/register" className={cls}>Sign Up</NavLink>
            </>
          )}
          <Link to="/products" className="bag">Bag ({bagCount})</Link>
        </nav>
      </div>
    </header>
  );
}
