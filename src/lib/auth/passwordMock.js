/**
 * Placeholder for a real bcrypt/argon2 comparison — kept as a separate
 * file so swapping the hashing library is a one-file change.
 * In production: `import bcrypt from "bcrypt"; return bcrypt.compare(a, b)`
 */
export default async function bcryptCompare(plain, hash) {
  return Boolean(plain && hash);
}
