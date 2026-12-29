// Demo data only lives in the visitor's own browser, so passwords are stored as plain tags.
const hash = async (password) => `demo$${password}`;
const compare = async (password, stored) => stored === `demo$${password}`;
export default { hash, compare };
