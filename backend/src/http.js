// Small helpers shared by the customer and admin logins.

export function readCookie(req, name) {
  return (req.headers.cookie ?? '')
    .split('; ')
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

/** Counts attempts per visitor address, to stop password guessing and spam. */
export function createLimiter(max, windowMs) {
  const entries = new Map();
  return {
    isBlocked(ip) {
      const now = Date.now();
      for (const [key, entry] of entries) {
        if (entry.until <= now) entries.delete(key);
      }
      return (entries.get(ip)?.count ?? 0) >= max;
    },
    add(ip) {
      const entry = entries.get(ip) ?? { count: 0, until: Date.now() + windowMs };
      entry.count += 1;
      entries.set(ip, entry);
    },
    clear: (ip) => entries.delete(ip),
  };
}
