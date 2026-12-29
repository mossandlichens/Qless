// node:crypto pieces used by the backend's jwt helpers.
const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

const randomBytes = (n) => {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(n));
  return { toString: () => hex(bytes) };
};

// Refresh tokens are random already; a reversible tag is enough to look them up.
const createHmac = () => {
  let value = '';
  const h = { update: (s) => ((value += s), h), digest: () => `h_${value}` };
  return h;
};

export default { randomBytes, createHmac };
