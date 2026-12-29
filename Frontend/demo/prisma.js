// A small in-memory stand-in for PrismaClient, covering the subset of the query API the
// Qless backend uses (where/select/include/orderBy/take, relation filters, _count,
// aggregate, groupBy, unique constraints). Lets the real backend services run in the browser.

const ENUM_ORDER = {
  role: ['ADMIN', 'RECEPTIONIST', 'PROVIDER', 'CUSTOMER'],
  industry: ['HEALTHCARE', 'SALON', 'SERVICE_CENTER', 'BANK', 'GOVERNMENT', 'OTHER'],
  status: ['WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'TRANSFERRED'],
  source: ['ONLINE', 'WALK_IN', 'TRANSFER'],
};

// Scalar fields with their defaults (null = optional). Mirrors Backend/prisma/schema.prisma.
const MODELS = {
  organization: {
    fields: { name: null, industry: null, address: null, phone: null, email: null },
    relations: {
      services: { model: 'service', many: true, foreign: 'organizationId' },
      users: { model: 'user', many: true, foreign: 'organizationId' },
    },
  },
  user: {
    fields: {
      name: null, email: null, phone: null, passwordHash: null, role: 'CUSTOMER', title: null, room: null,
      isActive: true, organizationId: null, serviceId: null, lastLoginAt: null,
    },
    unique: [['email']],
    relations: {
      organization: { model: 'organization', local: 'organizationId' },
      service: { model: 'service', local: 'serviceId' },
      tokens: { model: 'token', many: true, foreign: 'userId' },
      servedTokens: { model: 'token', many: true, foreign: 'providerId' },
      refreshTokens: { model: 'refreshToken', many: true, foreign: 'userId' },
      notifications: { model: 'notification', many: true, foreign: 'userId' },
    },
  },
  refreshToken: {
    fields: { tokenHash: null, userId: null, expiresAt: null, revokedAt: null },
    unique: [['tokenHash']],
    noUpdatedAt: true,
    relations: { user: { model: 'user', local: 'userId' } },
  },
  service: {
    fields: { organizationId: null, name: null, description: null, prefix: 'A', avgServiceMinutes: 10, isActive: true },
    relations: {
      organization: { model: 'organization', local: 'organizationId' },
      providers: { model: 'user', many: true, foreign: 'serviceId' },
      tokens: { model: 'token', many: true, foreign: 'serviceId' },
    },
  },
  token: {
    fields: {
      number: null, displayCode: null, serviceDate: null, status: 'WAITING', source: 'ONLINE', priority: 0,
      serviceId: null, userId: null, customerName: null, customerPhone: null, providerId: null, notes: null,
      transferredFromId: null, calledAt: null, servedAt: null, completedAt: null,
    },
    unique: [['serviceId', 'serviceDate', 'number']],
    relations: {
      service: { model: 'service', local: 'serviceId' },
      user: { model: 'user', local: 'userId' },
      provider: { model: 'user', local: 'providerId' },
      notifications: { model: 'notification', many: true, foreign: 'tokenId' },
    },
  },
  notification: {
    fields: { userId: null, tokenId: null, type: null, message: null, isRead: false },
    noUpdatedAt: true,
    relations: { user: { model: 'user', local: 'userId' }, token: { model: 'token', local: 'tokenId' } },
  },
};

export const DATE_FIELDS = ['createdAt', 'updatedAt', 'lastLoginAt', 'expiresAt', 'revokedAt', 'serviceDate', 'calledAt', 'servedAt', 'completedAt'];

class PrismaClientKnownRequestError extends Error {
  constructor(message, { code }) {
    super(message);
    this.code = code;
  }
}
export const Prisma = { PrismaClientKnownRequestError };

const cmpValue = (v) => (v instanceof Date ? v.getTime() : v);
const same = (a, b) => cmpValue(a) === cmpValue(b);

export function createClient(db, { onChange } = {}) {
  // db: { organization: Map, user: Map, ... } keyed by id.
  const rows = (model) => db[model];
  const byId = (model, id) => (id == null ? null : (rows(model).get(id) ?? null));

  const related = (model, record, name) => {
    const rel = MODELS[model].relations[name];
    if (rel.many) return [...rows(rel.model).values()].filter((r) => r[rel.foreign] === record.id);
    return byId(rel.model, record[rel.local]);
  };

  const matchScalar = (value, filter) => {
    if (filter === undefined) return true;
    if (filter === null || typeof filter !== 'object' || filter instanceof Date) return same(value, filter);
    const insensitive = filter.mode === 'insensitive';
    const norm = (v) => (insensitive && typeof v === 'string' ? v.toLowerCase() : v);
    for (const [op, arg] of Object.entries(filter)) {
      if (arg === undefined || op === 'mode') continue;
      const v = cmpValue(value);
      const a = cmpValue(arg);
      switch (op) {
        case 'equals': if (!same(value, arg)) return false; break;
        case 'not': if (matchScalar(value, arg)) return false; break;
        case 'in': if (!arg.some((x) => same(value, x))) return false; break;
        case 'notIn': if (arg.some((x) => same(value, x))) return false; break;
        case 'lt': if (!(v != null && v < a)) return false; break;
        case 'lte': if (!(v != null && v <= a)) return false; break;
        case 'gt': if (!(v != null && v > a)) return false; break;
        case 'gte': if (!(v != null && v >= a)) return false; break;
        case 'contains': if (!(typeof value === 'string' && norm(value).includes(norm(arg)))) return false; break;
        case 'startsWith': if (!(typeof value === 'string' && norm(value).startsWith(norm(arg)))) return false; break;
        default: throw new Error(`Demo store: unsupported filter "${op}"`);
      }
    }
    return true;
  };

  const isEmpty = (w) => !w || Object.values(w).every((v) => v === undefined);

  const matches = (model, record, where) => {
    if (!where) return true;
    const { relations } = MODELS[model];
    for (const [key, cond] of Object.entries(where)) {
      if (cond === undefined) continue;
      if (key === 'AND') {
        if (![].concat(cond).every((w) => matches(model, record, w))) return false;
      } else if (key === 'OR') {
        if (!cond.some((w) => matches(model, record, w))) return false;
      } else if (key === 'NOT') {
        const conds = [].concat(cond).filter((w) => !isEmpty(w));
        if (conds.some((w) => matches(model, record, w))) return false;
      } else if (relations[key]) {
        const rel = relations[key];
        if (rel.many) {
          const list = related(model, record, key);
          if (cond.some && !list.some((r) => matches(rel.model, r, cond.some))) return false;
          if (cond.every && !list.every((r) => matches(rel.model, r, cond.every))) return false;
          if (cond.none && list.some((r) => matches(rel.model, r, cond.none))) return false;
        } else {
          const target = related(model, record, key);
          const inner = cond.is ?? cond;
          if (cond === null || cond.is === null) {
            if (target) return false;
          } else if (!target || !matches(rel.model, target, inner)) return false;
        }
      } else if (!matchScalar(record[key], cond)) return false;
    }
    return true;
  };

  const sortBy = (list, orderBy) => {
    if (!orderBy) return list;
    const keys = [].concat(orderBy).flatMap((o) => Object.entries(o));
    const rank = (field, v) => (ENUM_ORDER[field] ? ENUM_ORDER[field].indexOf(v) : cmpValue(v));
    return [...list].sort((a, b) => {
      for (const [field, dir] of keys) {
        const x = rank(field, a[field]);
        const y = rank(field, b[field]);
        if (x === y) continue;
        if (x == null) return 1;
        if (y == null) return -1;
        const c = x < y ? -1 : 1;
        return dir === 'desc' ? -c : c;
      }
      return 0;
    });
  };

  const query = (model, { where, orderBy, take, skip } = {}) => {
    let list = [...rows(model).values()].filter((r) => matches(model, r, where));
    list = sortBy(list, orderBy);
    if (skip) list = list.slice(skip);
    if (take !== undefined) list = list.slice(0, take);
    return list;
  };

  const countRelations = (model, record, spec) => {
    const out = {};
    for (const [name, opt] of Object.entries(spec.select)) {
      if (!opt) continue;
      const rel = MODELS[model].relations[name];
      const list = related(model, record, name);
      out[name] = opt.where ? list.filter((r) => matches(rel.model, r, opt.where)).length : list.length;
    }
    return out;
  };

  // Shapes a stored record into a fresh result object, following select/include.
  const shape = (model, record, { select, include } = {}) => {
    const { fields, relations } = MODELS[model];
    const scalars = ['id', ...Object.keys(fields), 'createdAt', ...(MODELS[model].noUpdatedAt ? [] : ['updatedAt'])];
    const out = {};
    const nested = (name, opt) => {
      const rel = relations[name];
      if (rel.many) {
        const args = opt === true ? {} : opt;
        const list = sortBy(related(model, record, name).filter((r) => matches(rel.model, r, args.where)), args.orderBy);
        return (args.take !== undefined ? list.slice(0, args.take) : list).map((r) => shape(rel.model, r, args));
      }
      const target = related(model, record, name);
      return target ? shape(rel.model, target, opt === true ? {} : opt) : null;
    };
    if (select) {
      for (const [key, opt] of Object.entries(select)) {
        if (!opt) continue;
        if (key === '_count') out._count = countRelations(model, record, opt);
        else if (relations[key]) out[key] = nested(key, opt);
        else out[key] = record[key];
      }
      return out;
    }
    for (const key of scalars) out[key] = record[key];
    for (const [key, opt] of Object.entries(include ?? {})) {
      if (!opt) continue;
      if (key === '_count') out._count = countRelations(model, record, opt);
      else out[key] = nested(key, opt);
    }
    return out;
  };

  const assertUnique = (model, record) => {
    for (const keys of MODELS[model].unique ?? []) {
      for (const other of rows(model).values()) {
        if (other.id !== record.id && keys.every((k) => same(other[k], record[k]))) {
          throw new PrismaClientKnownRequestError(`Unique constraint failed on ${keys.join(', ')}`, { code: 'P2002' });
        }
      }
    }
  };

  const build = (model, data) => {
    const now = new Date();
    const record = { id: crypto.randomUUID(), ...MODELS[model].fields, createdAt: now };
    if (!MODELS[model].noUpdatedAt) record.updatedAt = now;
    for (const [k, v] of Object.entries(data)) if (v !== undefined) record[k] = v;
    return record;
  };

  const applyUpdate = (model, record, data) => {
    const next = { ...record };
    for (const [k, v] of Object.entries(data)) {
      if (v === undefined) continue;
      if (v && typeof v === 'object' && !(v instanceof Date) && 'increment' in v) next[k] = (next[k] ?? 0) + v.increment;
      else next[k] = v;
    }
    if (!MODELS[model].noUpdatedAt && data.updatedAt === undefined) next.updatedAt = new Date();
    return next;
  };

  const changed = () => onChange?.();

  const delegate = (model) => ({
    async findMany(args = {}) {
      return query(model, args).map((r) => shape(model, r, args));
    },
    async findFirst(args = {}) {
      const [r] = query(model, { ...args, take: 1 });
      return r ? shape(model, r, args) : null;
    },
    async findUnique(args) {
      const [r] = query(model, { where: args.where, take: 1 });
      return r ? shape(model, r, args) : null;
    },
    async count({ where } = {}) {
      return query(model, { where }).length;
    },
    async aggregate({ where, _max, _min }) {
      const list = query(model, { where });
      const agg = (spec, pick) =>
        Object.fromEntries(Object.keys(spec).map((f) => {
          const vals = list.map((r) => r[f]).filter((v) => v != null);
          return [f, vals.length ? vals.reduce(pick) : null];
        }));
      return {
        ...(_max && { _max: agg(_max, (a, b) => (cmpValue(b) > cmpValue(a) ? b : a)) }),
        ...(_min && { _min: agg(_min, (a, b) => (cmpValue(b) < cmpValue(a) ? b : a)) }),
      };
    },
    async groupBy({ by, where, _count }) {
      const groups = new Map();
      for (const r of query(model, { where })) {
        const key = by.map((f) => String(cmpValue(r[f]))).join('|');
        if (!groups.has(key)) groups.set(key, { row: Object.fromEntries(by.map((f) => [f, r[f]])), n: 0 });
        groups.get(key).n += 1;
      }
      return [...groups.values()].map(({ row, n }) => ({ ...row, ...(_count && { _count: { _all: n } }) }));
    },
    async create({ data, select, include }) {
      const record = build(model, data);
      assertUnique(model, record);
      rows(model).set(record.id, record);
      changed();
      return shape(model, record, { select, include });
    },
    async createMany({ data }) {
      for (const d of data) {
        const record = build(model, d);
        assertUnique(model, record);
        rows(model).set(record.id, record);
      }
      changed();
      return { count: data.length };
    },
    async update({ where, data, select, include }) {
      const [record] = query(model, { where, take: 1 });
      if (!record) throw new PrismaClientKnownRequestError('Record to update not found', { code: 'P2025' });
      const next = applyUpdate(model, record, data);
      assertUnique(model, next);
      rows(model).set(next.id, next);
      changed();
      return shape(model, next, { select, include });
    },
    async updateMany({ where, data }) {
      const list = query(model, { where });
      for (const r of list) rows(model).set(r.id, applyUpdate(model, r, data));
      if (list.length) changed();
      return { count: list.length };
    },
    async deleteMany({ where } = {}) {
      const list = query(model, { where });
      for (const r of list) rows(model).delete(r.id);
      if (list.length) changed();
      return { count: list.length };
    },
  });

  const client = Object.fromEntries(Object.keys(MODELS).map((m) => [m, delegate(m)]));
  client.$transaction = (ops) => Promise.all(ops);
  client.$disconnect = async () => {};
  return client;
}

export const emptyDb = () => Object.fromEntries(Object.keys(MODELS).map((m) => [m, new Map()]));
