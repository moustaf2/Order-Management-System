/** Calls the backend. Failures throw an error whose message can be shown as is. */
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  let data;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await res.json();
  } catch {
    throw new Error('The store did not answer. Try again in a moment.');
  }
  if (!res.ok) {
    throw Object.assign(new Error(data.error), { status: res.status });
  }
  return data;
}

const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
export const formatPrice = (cents) => euros.format(cents / 100);
