import { ApiError } from '../utils/ApiError.js';

// Validates and replaces req[source] with the parsed (typed, defaulted) value.
export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(ApiError.badRequest('Validation failed', result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message }))));
    }
    if (source === 'query') req.validatedQuery = result.data;
    else req[source] = result.data;
    next();
  };
