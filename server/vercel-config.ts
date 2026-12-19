import { readFileSync } from 'node:fs';

/**
 * Reads the routing and header rules from vercel.json, so the local production server
 * (server/preview.ts) and the tests apply exactly what Vercel applies, from the same file.
 *
 * Only the pattern syntax this project uses is supported: literal paths with `(.*)` and
 * negative lookahead groups such as `((?!api/).*)`. Anything else throws, so a new rule in
 * vercel.json cannot be silently ignored by the test server.
 */
type HeaderRule = { source: string; headers: { key: string; value: string }[] };
type Rewrite = { source: string; destination: string };
type Redirect = {
  source: string;
  destination: string;
  permanent?: boolean;
  has?: { type: string; value?: string }[];
};
export type VercelConfig = { rewrites: Rewrite[]; headers: HeaderRule[]; redirects: Redirect[] };

export function readVercelConfig(file = new URL('../vercel.json', import.meta.url)): VercelConfig {
  const config = JSON.parse(readFileSync(file, 'utf8')) as Partial<VercelConfig>;
  return {
    rewrites: config.rewrites ?? [],
    headers: config.headers ?? [],
    redirects: config.redirects ?? [],
  };
}

/** Turns a vercel.json `source` into an anchored RegExp. */
export function sourcePattern(source: string): RegExp {
  if (!source.startsWith('/')) throw new Error(`Unsupported vercel.json source: ${source}`);
  // Vercel sources are path-to-regexp; this project only uses regex groups, so escape the rest.
  let out = '';
  for (let i = 0; i < source.length;) {
    if (source[i] === '(') {
      let depth = 0;
      let j = i;
      for (; j < source.length; j++) {
        if (source[j] === '(') depth++;
        if (source[j] === ')' && --depth === 0) break;
      }
      const group = source.slice(i, j + 1);
      if (!/^\((\(\?![\w/-]+\))?\.\*\)$/.test(group)) {
        throw new Error(`Unsupported vercel.json pattern group: ${group}`);
      }
      out += group;
      i = j + 1;
    } else {
      if (/[:*+?]/.test(source[i])) throw new Error(`Unsupported vercel.json source: ${source}`);
      out += source[i].replace(/[.^$|[\]{}\\]/g, '\\$&');
      i++;
    }
  }
  return new RegExp(`^${out}$`);
}

/** The headers Vercel sends for `path`: every matching rule, later rules winning on the same key. */
export function headersFor(config: VercelConfig, path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rule of config.headers) {
    if (!sourcePattern(rule.source).test(path)) continue;
    for (const { key, value } of rule.headers) out[key.toLowerCase()] = value;
  }
  return out;
}

/** Where Vercel sends a path that matches no file: the first matching rewrite, or null (404). */
export function rewriteFor(config: VercelConfig, path: string): string | null {
  for (const rule of config.rewrites) {
    if (sourcePattern(rule.source).test(path)) return rule.destination;
  }
  return null;
}

/**
 * The redirect Vercel answers for a request, or null. Only the one shape this project uses is
 * supported: a whole-site redirect (`/:path*` to an absolute `https://host/:path*`) limited to one
 * exact host by a `has` host condition. Anything else throws, like `sourcePattern`. The query string
 * goes along, as Vercel passes it through on redirects.
 */
export function redirectFor(
  config: VercelConfig,
  host: string,
  path: string,
  search = '',
): { status: 307 | 308; location: string } | null {
  for (const rule of config.redirects) {
    const conditions = rule.has ?? [];
    if (
      rule.source !== '/:path*' ||
      !/^https:\/\/[a-z0-9.-]+\/:path\*$/.test(rule.destination) ||
      conditions.length !== 1 ||
      conditions[0].type !== 'host' ||
      !conditions[0].value
    ) {
      throw new Error(`Unsupported vercel.json redirect: ${JSON.stringify(rule)}`);
    }
    // Host names are case-insensitive and may carry a port; Vercel matches the name itself.
    if (host.toLowerCase().replace(/:\d+$/, '') !== conditions[0].value.toLowerCase()) continue;
    const location = rule.destination.replace(':path*', path.replace(/^\//, '')) + search;
    return { status: rule.permanent === false ? 307 : 308, location };
  }
  return null;
}
