import { useCallback, useEffect, useState } from 'react';

const BACKEND_DOWN = {
  backend: { ok: false, error: 'No answer. Check the terminal running npm run dev.' },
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

function StatusRow({ name, tech, status, detail }) {
  const state = !status ? 'checking' : status.ok ? 'ok' : 'down';
  const label = { checking: 'Checking…', ok: 'Connected', down: 'Not connected' }[state];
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

export default function App() {
  const [health, setHealth] = useState(null);

  const check = useCallback(async () => {
    setHealth(null);
    setHealth(await fetchHealth());
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const db = health?.database;

  return (
    <main>
      <h1>Order Management System: Admin</h1>
      <p className="intro">Local connection check</p>
      <ul aria-live="polite">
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
