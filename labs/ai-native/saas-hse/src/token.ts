import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Token minimal (HMAC-SHA256) supaya lab tanpa dependensi. Di produksi: JWT dari IdP
 * (mis. Amazon Cognito) yang diverifikasi dengan JWKS, issuer, audience, dan exp.
 */
export type Peran = 'pengamat' | 'supervisor';
export type Klaim = { sub: string; tenant: string; peran: Peran; exp: number };

export function terbitkan(klaim: Klaim, rahasia: string): string {
  const isi = Buffer.from(JSON.stringify(klaim)).toString('base64url');
  const tanda = createHmac('sha256', rahasia).update(isi).digest('base64url');
  return `${isi}.${tanda}`;
}

export function verifikasi(token: string | undefined, rahasia: string, sekarangMs = Date.now()): Klaim | null {
  const [isi, tanda, ...sisa] = (token ?? '').split('.');
  if (!isi || !tanda || sisa.length > 0) return null;
  const harus = createHmac('sha256', rahasia).update(isi).digest();
  const dapat = Buffer.from(tanda, 'base64url');
  if (dapat.length !== harus.length || !timingSafeEqual(dapat, harus)) return null;
  const klaim = JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as Klaim;
  return klaim.exp * 1000 > sekarangMs ? klaim : null;
}
