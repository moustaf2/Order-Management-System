import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

export default function AccountDialog({ onClose, onLoggedIn }) {
  const dialog = useRef(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      onLoggedIn(await api(isNew ? '/signup' : '/login', { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="account-title">
      <form onSubmit={submit}>
        <h2 id="account-title">{isNew ? 'Create an account' : 'Log in'}</h2>
        <p className="muted">Your cart, favorites and orders are saved in your account.</p>
        {isNew && (
          <label>
            Name
            <input name="name" autoComplete="name" maxLength="80" required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isNew ? 'new-password' : 'current-password'}
            minLength={isNew ? 8 : undefined}
            aria-describedby={isNew ? 'password-rule' : undefined}
            required
          />
        </label>
        {isNew && <p id="password-rule" className="muted">At least 8 characters.</p>}
        <p className="error" role="alert">{error}</p>
        <div className="dialog-actions">
          <button type="submit" disabled={busy}>
            {isNew ? 'Create account' : 'Log in'}
          </button>
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </div>
        <button
          type="button"
          className="link"
          onClick={() => {
            setIsNew(!isNew);
            setError(null);
          }}
        >
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </dialog>
  );
}
