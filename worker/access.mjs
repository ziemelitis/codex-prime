// Validation côté serveur : aucun en-tête d'identité non signé n'est accepté.
export function accessConfig(env) {
  const domain = env.ACCESS_TEAM_DOMAIN?.trim();
  const aud = env.ACCESS_AUD?.trim();
  if (!domain || !aud || !/^[a-z0-9-]+\.cloudflareaccess\.com$/i.test(domain)) return null;
  return { issuer: 'https://' + domain.toLowerCase(), aud };
}

function decode(part) {
  if (!/^[A-Za-z0-9_-]+$/.test(part)) throw new Error('base64url invalide');
  return Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
}
function json(part) {
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(decode(part)));
}

export async function verifyAccess(request, config, fetchKeys = fetch) {
  try {
    const token = request.headers.get('Cf-Access-Jwt-Assertion');
    if (!token || token.length > 16384) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const header = json(parts[0]), payload = json(parts[1]);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null;
    const now = Math.floor(Date.now() / 1000);
    if (payload.iss !== config.issuer ||
        !Array.isArray(payload.aud) || !payload.aud.includes(config.aud) ||
        !Number.isFinite(payload.exp) || payload.exp <= now ||
        (payload.nbf !== undefined && (!Number.isFinite(payload.nbf) || payload.nbf > now)) ||
        (payload.iat !== undefined && (!Number.isFinite(payload.iat) || payload.iat > now)) ||
        typeof payload.email !== 'string' || !/^[^\s@]+@[^\s@]+$/.test(payload.email) ||
        payload.email.length > 254) return null;
    const response = await fetchKeys(config.issuer + '/cdn-cgi/access/certs', { redirect: 'error' });
    if (!response.ok) return null;
    const { keys } = await response.json();
    const jwk = keys.find(k => k.kid === header.kid && k.kty === 'RSA');
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, decode(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    return ok ? { email: payload.email } : null;
  } catch { return null; }
}
