import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
// A small, real WebSocket relay for room-based co-op movement. Deploy behind a
// TLS reverse proxy for internet play (wss://); localhost is for development.
const rooms = new Map();
const server = createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('ok'); return; }
    const relative = normalize(pathname === '/' ? 'index.html' : pathname.slice(1));
    const file = resolve(root, relative);
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Invalid path');
    readFile(file).then(data => { res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data); }).catch(() => { res.writeHead(404); res.end('Not found'); });
  } catch { res.writeHead(404); res.end('Not found'); }
});

function packet(value) {
  const body = Buffer.from(JSON.stringify(value));
  if (body.length < 126) return Buffer.concat([Buffer.from([0x81, body.length]), body]);
  const head = Buffer.alloc(4); head[0] = 0x81; head[1] = 126; head.writeUInt16BE(body.length, 2);
  return Buffer.concat([head, body]);
}
function broadcast(room) {
  const players = [...room.values()].map(p => ({ id: p.id, name: p.name, x: p.x, y: p.y, z: p.z, yaw: p.yaw, stage: p.stage }));
  const data = packet({ type: 'players', players });
  for (const player of room.values()) if (!player.socket.destroyed) player.socket.write(data);
}
server.on('upgrade', (req, socket) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/ws' || !req.headers['sec-websocket-key']) { socket.destroy(); return; }
  const roomCode = (url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const name = (url.searchParams.get('name') || 'Island explorer').replace(/[<>]/g, '').slice(0, 20);
  if (!roomCode) { socket.destroy(); return; }
  const accept = createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r
Upgrade: websocket\r
Connection: Upgrade\r
Sec-WebSocket-Accept: ${accept}\r
\r
`);
  if (!rooms.has(roomCode)) rooms.set(roomCode, new Map());
  const room = rooms.get(roomCode), player = { id: randomUUID(), name, x: 0, y: 0, z: 0, yaw: 0, stage: 0, socket };
  if (room.size >= 8) { socket.end(packet({ type: 'error', message: 'Room is full (8 players).' })); return; }
  room.set(player.id, player);
  socket.write(packet({ type: 'welcome', id: player.id, room: roomCode }));
  let buffer = Buffer.alloc(0);
  socket.on('data', data => {
    buffer = Buffer.concat([buffer, data]);
    while (buffer.length >= 2) {
      const masked = Boolean(buffer[1] & 0x80); let size = buffer[1] & 0x7f, offset = 2;
      if (size === 126) { if (buffer.length < 4) break; size = buffer.readUInt16BE(2); offset = 4; }
      else if (size === 127) { socket.destroy(); return; }
      if (masked) offset += 4;
      if (buffer.length < offset + size) break;
      const frame = Buffer.from(buffer.subarray(offset, offset + size));
      if (masked) { const key = buffer.subarray(offset - 4, offset); for (let i = 0; i < frame.length; i++) frame[i] ^= key[i % 4]; }
      const opcode = buffer[0] & 0x0f; buffer = buffer.subarray(offset + size);
      if (opcode === 8) { socket.end(); return; }
      if (opcode === 1) try { const m = JSON.parse(frame.toString()); if (m.type === 'move') { player.x = Number(m.x) || 0; player.y = Number(m.y) || 0; player.z = Number(m.z) || 0; player.yaw = Number(m.yaw) || 0; player.stage = Math.max(player.stage, Math.min(5, Number(m.stage) || 0)); } else if (m.type === 'progress') { player.stage = Math.max(player.stage, Math.min(5, Number(m.stage) || 0)); } else if (m.type === 'chat') { const text = String(m.text || '').trim().slice(0, 160); if (text) { const data = packet({ type: 'chat', name: player.name, text }); for (const p of room.values()) p.socket.write(data); } } } catch { /* Ignore malformed player packets. */ }
    }
  });
  socket.on('close', () => { room.delete(player.id); if (!room.size) rooms.delete(roomCode); else broadcast(room); });
  socket.on('error', () => { room.delete(player.id); if (!room.size) rooms.delete(roomCode); });
  const timer = setInterval(() => { if (socket.destroyed || !room.has(player.id)) clearInterval(timer); else broadcast(room); }, 100);
  broadcast(room);
});
const port = Number(process.env.PORT) || 4173;
server.listen(port, '0.0.0.0', () => {});
