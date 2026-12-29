// Unsigned stand-in for JWTs: same payload and expiry rules, no signature (nothing leaves the browser).
const SECONDS = { s: 1, m: 60, h: 3600, d: 86400 };
const toSeconds = (v) => (typeof v === 'number' ? v : Number(v.slice(0, -1)) * SECONDS[v.slice(-1)]);

const sign = (payload, _secret, { expiresIn } = {}) => {
  const iat = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat, ...(expiresIn && { exp: iat + toSeconds(expiresIn) }) };
  return `demo.${btoa(JSON.stringify(body))}`;
};

const verify = (token) => {
  const [tag, body] = token.split('.');
  if (tag !== 'demo' || !body) throw new Error('invalid token');
  const payload = JSON.parse(atob(body));
  if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error('jwt expired');
  return payload;
};

export default { sign, verify };
