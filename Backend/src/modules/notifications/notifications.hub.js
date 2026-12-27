// In-memory registry of open Server-Sent Event streams, keyed by channel:
//   user:<id> – private events for one person (their notifications, position)
//   org:<id>  – queue-changed pings for staff dashboards and display boards
// Org events carry ids only, never personal data, because display boards are public.
// For multiple API instances, swap this for Redis pub/sub.
const channels = new Map();

export const subscribe = (channel, res) => {
  if (!channels.has(channel)) channels.set(channel, new Set());
  channels.get(channel).add(res);
};

export const unsubscribe = (channel, res) => {
  const set = channels.get(channel);
  set?.delete(res);
  if (set?.size === 0) channels.delete(channel);
};

const push = (channel, event, data) => {
  const set = channels.get(channel);
  if (!set) return;
  const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) res.write(frame);
};

export const pushToUser = (userId, event, data) => push(`user:${userId}`, event, data);
export const pushToOrg = (organizationId, event, data) => push(`org:${organizationId}`, event, data);

// Opens an SSE response and subscribes it to the given channels until the client disconnects.
export const openStream = (req, res, channelNames) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();
  res.write('event: ready\ndata: {}\n\n');

  channelNames.forEach((c) => subscribe(c, res));
  const heartbeat = setInterval(() => res.write(': ping\n\n'), 25_000);
  req.on('close', () => {
    clearInterval(heartbeat);
    channelNames.forEach((c) => unsubscribe(c, res));
  });
};
