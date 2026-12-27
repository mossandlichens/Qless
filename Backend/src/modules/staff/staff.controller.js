import * as staff from './staff.service.js';

export const list = async (req, res) => res.json({ staff: await staff.list(req.user, req.validatedQuery) });

export const create = async (req, res) => res.status(201).json({ user: await staff.create(req.user, req.body) });

export const update = async (req, res) => res.json({ user: await staff.update(req.user, req.params.id, req.body) });
