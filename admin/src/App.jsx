import { useCallback, useEffect, useState } from 'react';
import Dashboard from './Dashboard.jsx';
import Login from './Login.jsx';

async function fetchSignedIn() {
  try {
    const res = await fetch('/api/admin/session');
    return (await res.json()).signedIn === true;
  } catch {
    return false;
  }
}

export default function App() {
  // null until the backend says whether this browser is already logged in.
  const [signedIn, setSignedIn] = useState(null);

  useEffect(() => {
    fetchSignedIn().then(setSignedIn);
  }, []);

  const onSignedOut = useCallback(() => setSignedIn(false), []);

  if (signedIn === null) return <main>Loading…</main>;
  if (!signedIn) return <Login onSignedIn={() => setSignedIn(true)} />;
  return <Dashboard onSignedOut={onSignedOut} />;
}
