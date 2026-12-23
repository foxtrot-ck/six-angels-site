// A simple limit on password tries, in memory per server instance (the club sites' login, the private preview's).

/**
 * Counts a try and says whether it may be checked. Counted before the check, which takes a moment: guesses sent at the
 * same time all count. Clear the key once the password was right. Keys whose tries have all expired are forgotten:
 * the map is kept in the order of the last try, so only those at its start are looked at.
 */
export function takeTry(tries: Map<string, number[]>, key: string, now: number, windowMs: number, max: number): boolean {
  const since = now - windowMs;
  for (const [k, times] of tries) {
    if (times.at(-1)! > since) break;
    tries.delete(k);
  }
  const mine = (tries.get(key) ?? []).filter(t => t > since);
  if (mine.length >= max) return false;
  tries.delete(key); // to the end
  tries.set(key, [...mine, now]);
  return true;
}
