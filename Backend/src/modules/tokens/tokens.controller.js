import * as tokens from './tokens.service.js';

export const book = async (req, res) => res.status(201).json({ token: await tokens.book(req.user, req.body.serviceId) });

export const listMine = async (req, res) => res.json({ tokens: await tokens.listMine(req.user.id) });

export const getOne = async (req, res) => res.json({ token: await tokens.getOne(req.user, req.params.id) });

export const cancel = async (req, res) => res.json({ token: await tokens.cancel(req.user.id, req.params.id) });
