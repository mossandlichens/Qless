import * as services from './services.service.js';

export const list = async (req, res) => res.json({ services: await services.list(req.user) });

export const create = async (req, res) => res.status(201).json({ service: await services.create(req.user, req.body) });

export const update = async (req, res) => res.json({ service: await services.update(req.user, req.params.id, req.body) });
