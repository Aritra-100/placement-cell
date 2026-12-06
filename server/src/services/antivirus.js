import net from 'node:net';
import { env } from '../config/env.js';

export function scanBuffer(buffer) {
  if (!env.CLAMAV_HOST) return Promise.resolve({ status: 'skipped' });

  return new Promise((resolve, reject) => {
    let response = '';

    const socket = net.createConnection({ host: env.CLAMAV_HOST, port: env.CLAMAV_PORT }, () => {
      socket.write('zINSTREAM\0');
      const size = Buffer.alloc(4);
      size.writeUInt32BE(buffer.length);
      socket.write(size);
      socket.write(buffer);
      socket.write(Buffer.alloc(4)); 
    });

    socket.setTimeout(5000);
    socket.on('data', (d) => { response += d.toString(); });
    socket.on('timeout', () => { socket.destroy(); reject(new Error('ClamAV scan timed out')); });
    socket.on('error', reject);
    socket.on('end', () => {
      if (response.includes('FOUND')) {
        const signature = response.replace(/^stream:\s*/, '').replace(/\s*FOUND[\s\S]*$/, '').trim();
        resolve({ status: 'infected', signature });
      } else if (response.includes('OK')) {
        resolve({ status: 'clean' });
      } else {
        reject(new Error(`Unexpected ClamAV response: ${response}`));
      }
    });
  });
}