import * as queue from './queue.service.js';

export const overview = async (req, res) => res.json({ services: await queue.getOverview(req.user) });

export const manage = async (req, res) => res.json(await queue.getManageView(req.user, req.params.serviceId));

export const tokens = async (req, res) => res.json({ tokens: await queue.listTodayTokens(req.user, req.validatedQuery) });

export const walkIn = async (req, res) =>
  res.status(201).json({ token: await queue.issueWalkIn(req.user, req.params.serviceId, req.body) });

export const callNext = async (req, res) => res.json({ token: await queue.callNext(req.user, req.params.serviceId) });

export const callSpecific = async (req, res) => res.json({ token: await queue.callSpecific(req.user, req.params.tokenId) });

export const recall = async (req, res) => res.json({ token: await queue.recall(req.user, req.params.tokenId) });

export const updateStatus = async (req, res) =>
  res.json({ token: await queue.updateStatus(req.user, req.params.tokenId, req.body) });

export const transfer = async (req, res) => res.json({ token: await queue.transfer(req.user, req.params.tokenId, req.body) });

export const setPriority = async (req, res) =>
  res.json({ token: await queue.setPriority(req.user, req.params.tokenId, req.body.priority) });

export const saveNotes = async (req, res) => res.json({ token: await queue.saveNotes(req.user, req.params.tokenId, req.body.notes) });
