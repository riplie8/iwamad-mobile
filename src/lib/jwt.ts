export type TokenPayload = {
  user_id: string;
  email?: string;
  iat: number;
  exp: number;
};

const base64Alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64(value: string): string {
  if (typeof atob === 'function') {
    return atob(value);
  }

  // React Native may run without the browser's atob global.
  let bytes = '';
  let buffer = 0;
  let bits = 0;
  for (const character of value.replace(/=+$/, '')) {
    const digit = base64Alphabet.indexOf(character);
    if (digit < 0) {
      throw new Error('Invalid JWT payload encoding');
    }
    buffer = (buffer << 6) | digit;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }
  return bytes;
}

// A JWT is header.payload.signature, each part base64url. Reading the payload needs no key —
// it is encoded, not encrypted. Only the server, which checks the signature, may trust it.
export function decodeTokenPayload(token: string): TokenPayload {
  const part = token.split('.')[1];
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const bytes = decodeBase64(padded);
  const escaped = Array.from(bytes, (byte) => '%' + byte.charCodeAt(0).toString(16).padStart(2, '0'));
  return JSON.parse(decodeURIComponent(escaped.join('')));
}
