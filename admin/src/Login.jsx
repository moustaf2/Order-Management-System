import { useState } from 'react';

async function logIn(username, password) {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const body = await res.json();
    return res.ok ? null : body.error;
  } catch {
    return 'The backend did not answer. Try again in a moment.';
  }
}

export default function Login({ onSignedIn }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    const problem = await logIn(form.get('username'), form.get('password'));
    setBusy(false);
    if (problem) setError(problem);
    else onSignedIn();
  }

  return (
    <main className="login">
      <h1>Admin Login</h1>
      <p className="intro">Order Management System</p>
      <form onSubmit={submit}>
        <label>
          Username
          <input name="username" autoComplete="username" autoCapitalize="none" required autoFocus />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="error" role="alert">{error}</p>
        <button type="submit" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  );
}
