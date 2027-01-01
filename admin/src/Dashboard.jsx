import { useCallback, useEffect, useState } from 'react';
import Orders from './Orders.jsx';

const BACKEND_DOWN = {
  backend: { ok: false, error: 'The backend did not answer.' },
  database: { ok: false, error: 'Unknown until the backend answers.' },
};

async function fetchHealth() {
  try {
    const res = await fetch('/api/health');
    // The backend also answers with JSON when only the database is down.
    return await res.json();
  } catch {
    return BACKEND_DOWN;
  }
}

// Vite serves the user interface on its own port during development.
const USER_INTERFACE_URL = import.meta.env.DEV
  ? `http://${window.location.hostname}:5173/`
  : '/';

async function checkUserInterface() {
  try {
    const res = await fetch(USER_INTERFACE_URL, { mode: 'no-cors', cache: 'no-store' });
    // Another port gives an "opaque" answer: it is running, but can't be read.
    if (res.ok || res.type === 'opaque') return { ok: true };
  } catch {
    // Handled below, like an error answer.
  }
  return { ok: false, error: 'The user interface did not answer.' };
}

function StatusRow({ name, tech, status, detail }) {
  const state = !status ? 'checking' : status.ok ? 'ok' : 'down';
  const label = { checking: 'Checking…', ok: 'Working', down: 'Not working' }[state];
  return (
    <li className="row">
      <div>
        <strong>{name}</strong> <span className="tech">{tech}</span>
        <p className="detail">{status?.error ?? detail}</p>
      </div>
      <span className={`badge ${state}`}>{label}</span>
    </li>
  );
}

export default function Dashboard({ onSignedOut }) {
  const [health, setHealth] = useState(null);
  const [logoutFailed, setLogoutFailed] = useState(false);

  const check = useCallback(async () => {
    setHealth(null);
    const [result, userInterface] = await Promise.all([
      fetchHealth(),
      checkUserInterface(),
    ]);
    setHealth({ ...result, userInterface });
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  async function logOut() {
    setLogoutFailed(false);
    try {
      const res = await fetch('/api/admin/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      onSignedOut();
    } catch {
      setLogoutFailed(true);
    }
  }

  const db = health?.database;

  return (
    <main>
      <div className="header">
        <h1>User Admin Interface</h1>
        <button type="button" className="secondary" onClick={logOut}>
          Log out
        </button>
      </div>
      {logoutFailed && (
        <p className="error" role="alert">Could not log out. Try again.</p>
      )}
      <Orders onSignedOut={onSignedOut} />
      <h2>Which pages are working</h2>
      <ul className="status" aria-live="polite">
        <StatusRow
          name="User interface"
          tech="React"
          status={health?.userInterface}
          detail={<a href={USER_INTERFACE_URL}>Open the page</a>}
        />
        <StatusRow
          name="Admin interface"
          tech="React"
          status={{ ok: true }}
          detail="This page is running."
        />
        <StatusRow
          name="Backend"
          tech="Node.js + Express"
          status={health?.backend}
          detail="Answers requests from this page."
        />
        <StatusRow
          name="Database"
          tech="PostgreSQL"
          status={db}
          detail={
            db?.ok
              ? `${db.name}, version ${db.version}, server time ${new Date(db.time).toLocaleTimeString()}`
              : 'Waiting for the backend.'
          }
        />
      </ul>
      <button type="button" onClick={check} disabled={!health}>
        Check again
      </button>
    </main>
  );
}
