import type { MiddlewareHandler } from "hono";
import { basicAuth } from "hono/basic-auth";

/** A vendor's login. The username is the readout's slug, and it opens that readout only. */
export interface ReadoutLogin {
  slug: string;
  password: string;
}

const MIN_PASSWORD = 16;

/**
 * Reads READOUT_LOGINS: `<readout slug>=<password>`, separated by commas or new lines.
 * Throws on any mistake, so a bad entry stops the deploy instead of opening too much. Messages never repeat a password.
 */
export function parseReadoutLogins(raw: string | undefined, known: string[], operator: { username: string; password: string }): ReadoutLogin[] {
  const logins: ReadoutLogin[] = [];
  const entries = (raw ?? "").split(/[,\n]/).map((e) => e.trim()).filter(Boolean);
  entries.forEach((entry, i) => {
    const at = entry.indexOf("=");
    if (at < 1) throw new Error(`READOUT_LOGINS entry ${i + 1} must look like <readout slug>=<password>.`);
    const slug = entry.slice(0, at).trim();
    const password = entry.slice(at + 1).trim();
    if (!known.includes(slug)) throw new Error(`READOUT_LOGINS entry ${i + 1} doesn't name a readout in the readouts folder.`);
    if (slug === operator.username) throw new Error(`READOUT_LOGINS entry ${i + 1} has the same username as the operator.`);
    if (password.length < MIN_PASSWORD) throw new Error(`READOUT_LOGINS entry ${i + 1} needs a password of at least ${MIN_PASSWORD} characters.`);
    if (password === operator.password) throw new Error(`READOUT_LOGINS entry ${i + 1} must not reuse OPERATOR_PASSWORD.`);
    if (logins.some((l) => l.slug === slug)) throw new Error(`READOUT_LOGINS names the same readout twice (entry ${i + 1}).`);
    if (logins.some((l) => l.password === password)) throw new Error(`READOUT_LOGINS uses one password for two readouts (entry ${i + 1}).`);
    logins.push({ slug, password });
  });
  return logins;
}

type SignedIn = { Variables: { signedInAs: string } };

/**
 * Sign-in for the whole app. The operator opens everything. A vendor opens its own readout page, and every
 * other address answers "not found", including ones added later: this lists what is allowed, not what is blocked.
 */
export function signIn(
  operator: { username: string; password: string },
  logins: ReadoutLogin[],
): [MiddlewareHandler<SignedIn>, MiddlewareHandler<SignedIn>] {
  const checkPassword = basicAuth(
    { ...operator, onAuthSuccess: (c, username) => c.set("signedInAs", username) },
    ...logins.map((l) => ({ username: l.slug, password: l.password })),
  );
  const limitVendors: MiddlewareHandler<SignedIn> = async (c, next) => {
    const username = c.get("signedInAs");
    if (username === operator.username) return next();
    const page = `/readout/${username}/`;
    if (c.req.method === "GET") {
      if (c.req.path === page) return next();
      if (c.req.path === "/" || c.req.path === page.slice(0, -1)) return c.redirect(page);
    }
    return c.text("not found", 404);
  };
  return [checkPassword, limitVendors];
}
