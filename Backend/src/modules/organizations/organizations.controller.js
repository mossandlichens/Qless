import * as organizations from './organizations.service.js';

export const listPublic = async (req, res) =>
  res.json({ organizations: await organizations.listPublic(req.validatedQuery) });

export const getMine = async (req, res) => res.json({ organization: await organizations.getMine(req.user.organizationId) });

export const updateMine = async (req, res) =>
  res.json({ organization: await organizations.updateMine(req.user.organizationId, req.body) });
