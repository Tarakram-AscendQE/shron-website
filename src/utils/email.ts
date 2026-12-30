/**
 * Whether an email address has a full domain, such as "name@example.com". Browsers also accept
 * "name@example", which cannot receive mail from the internet; this rejects it.
 */
export function hasEmailDomain(address: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(address.trim());
}
