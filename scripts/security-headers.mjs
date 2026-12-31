import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const backend = 'nmwdjakqzssccceedfif.supabase.co';
const transformers = 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js';

// Hash the exact script text after editor assembly, with HTML newline normalization.
function inlineHashes(html) {
  const hashes = [];
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\ssrc\s*=/i.test(attributes) || !code.trim()) continue;
    const hash = createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64');
    hashes.push(`'sha256-${hash}'`);
  }
  return hashes;
}

export async function buildSecurityHeaders(output) {
  const read = name => readFile(join(output, name), 'utf8');
  const pages = await Promise.all(['index.html', 'editor.html', 'registro.html'].map(read));
  // The isolated transcription iframe inherits its parent's policy.
  const studio = await read('assets/divas-video-studio.js');
  const captionFrame = studio.match(/frame\.srcdoc\s*=\s*`([^`]*)`/);
  if (!captionFrame || !captionFrame[1].includes(transformers)) {
    throw new Error('Revisar la política de subtítulos tras el cambio en el editor de video.');
  }
  const captionHashes = inlineHashes(captionFrame[1].replaceAll('<\\/script>', '</script>'));
  if (captionHashes.length !== 1) throw new Error('Se esperaba un script de transcripción.');
  const hashes = [...new Set([...pages.flatMap(inlineHashes), ...captionHashes])];
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'", // The owner and IA panels preview the home page.
    "frame-src 'self' https://www.tiktok.com",
    `script-src 'self' 'wasm-unsafe-eval' ${hashes.join(' ')} ${transformers}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'self' blob:",
    ...['img', 'media', 'font'].map(type => `${type}-src 'self' data: blob: https://${backend}`),
    `connect-src 'self' data: blob: https://${backend} wss://${backend} https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co`
  ].join('; ');
  const lines = [
    '/*',
    '  Strict-Transport-Security: max-age=86400',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: SAMEORIGIN',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), geolocation=(), microphone=(self), payment=(), usb=()',
    '  Content-Security-Policy: ' + policy
  ];
  if (lines.some(line => line.length > 2000)) {
    throw new Error('Una cabecera supera el máximo de 2000 caracteres de Cloudflare.');
  }
  return lines.join('\n') + '\n';
}
