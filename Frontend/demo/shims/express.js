// Just enough of Express 5 for the Qless backend's routers to run in the browser:
// Router/app with use/get/post/patch/put/delete, path params, async error handling,
// error middleware, and a res object that can stream (for Server-Sent Events).

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

const compile = (path, prefix) => {
  if (path instanceof RegExp) return { test: (p) => (path.test(p) ? { params: {}, rest: '' } : null) };
  const parts = path.split('/').filter(Boolean);
  return {
    test(p) {
      const segs = p.split('/').filter(Boolean);
      if (prefix ? segs.length < parts.length : segs.length !== parts.length) return null;
      const params = {};
      for (let i = 0; i < parts.length; i++) {
        if (parts[i].startsWith(':')) params[parts[i].slice(1)] = decodeURIComponent(segs[i]);
        else if (parts[i] !== segs[i]) return null;
      }
      return { params, rest: `/${segs.slice(parts.length).join('/')}` };
    },
  };
};

export function Router() {
  const stack = [];
  const router = (req, res, done) => router.handle(req, res, done);

  router.use = (...args) => {
    const path = typeof args[0] === 'string' ? args.shift() : '/';
    for (const fn of args.flat()) stack.push({ matcher: compile(path, true), fn, mount: true });
    return router;
  };
  for (const method of METHODS) {
    router[method] = (path, ...fns) => {
      for (const fn of fns.flat()) stack.push({ matcher: compile(path, false), fn, method: method.toUpperCase() });
      return router;
    };
  }

  router.handle = (req, res, done) => {
    const basePath = req.path;
    let i = 0;
    const next = (err) => {
      req.path = basePath;
      const layer = stack[i++];
      if (!layer) return done(err);
      if (layer.method && layer.method !== req.method) return next(err);
      const m = layer.matcher.test(basePath);
      if (!m) return next(err);
      const isErrorHandler = layer.fn.length === 4;
      if (err ? !isErrorHandler : isErrorHandler) return next(err);
      req.params = { ...req.params, ...m.params };
      if (layer.mount) req.path = m.rest;
      try {
        const out = err ? layer.fn(err, req, res, next) : layer.fn(req, res, next);
        if (out && typeof out.then === 'function') out.catch(next);
      } catch (e) {
        next(e);
      }
    };
    next();
  };
  return router;
}

export default function express() {
  const app = Router();
  app.set = () => app;
  app.listen = () => ({ close() {} });
  return app;
}
express.Router = Router;
express.json = () => (_req, _res, next) => next();
express.static = () => (_req, _res, next) => next();
