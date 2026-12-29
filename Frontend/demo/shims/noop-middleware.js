// helmet, cors, morgan, cookie-parser and express-rate-limit: nothing to do in the browser.
export default () => (_req, _res, next) => next();
