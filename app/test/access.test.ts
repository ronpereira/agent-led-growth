import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Hono } from "hono";
import { parseReadoutLogins, signIn } from "../src/access.ts";

const operator = { username: "operator", password: "operator-password-123" };
const known = ["algolia-2027-01-08", "layout-sample"];
const ALGOLIA = "algolia-test-password";
const SAMPLE = "sample-test-password";

const app = new Hono();
app.use("*", ...signIn(operator, parseReadoutLogins(`algolia-2027-01-08=${ALGOLIA},\nlayout-sample=${SAMPLE}`, known, operator)));
app.all("*", (c) => c.text("opened"));

const open = (url: string, login?: [string, string], method = "GET") =>
  app.request(url, { method, headers: login ? { Authorization: `Basic ${btoa(login.join(":"))}` } : {} });
const vendor: [string, string] = ["algolia-2027-01-08", ALGOLIA];

test("a vendor's login opens its own readout", async () => {
  const page = await open("/readout/algolia-2027-01-08/", vendor);
  assert.equal(await page.text(), "opened");
  for (const url of ["/", "/readout/algolia-2027-01-08"]) {
    const r = await open(url, vendor);
    assert.equal(r.status, 302, url);
    assert.equal(r.headers.get("location"), "/readout/algolia-2027-01-08/");
  }
});

test("a vendor's login opens no other address the server has", async () => {
  const source = await readFile(path.join(import.meta.dirname, "..", "src", "server.ts"), "utf8");
  const routes = [...source.matchAll(/app\.(get|post|put|patch|delete)\("([^"]+)"/g)].filter((m) => !["/", "/healthz"].includes(m[2]));
  assert.ok(routes.length >= 12);
  for (const [, method, route] of routes) {
    const url = route.replace(":slug", "layout-sample").replace(/:\w+/g, "x");
    assert.equal((await open(url, vendor, method.toUpperCase())).status, 404, `${method} ${url}`);
  }
  for (const url of [
    "/readout/algolia-2027-01-08/pilot",
    "/api/readouts/algolia-2027-01-08",
    "/readout/algolia-2027-01-08/../layout-sample/",
    "/readout/algolia-2027-01-08/%2e%2e/layout-sample/",
    "/readout/algolia-2027-01-08%2F..%2Flayout-sample/",
    "//readout/layout-sample/",
  ]) assert.equal((await open(url, vendor)).status, 404, url);
  assert.equal((await open("/readout/algolia-2027-01-08/", vendor, "POST")).status, 404);
});

test("the operator still opens everything", async () => {
  for (const url of ["/", "/api/vendors", "/readout", "/readout/algolia-2027-01-08/pilot", "/readout/layout-sample/"]) {
    assert.equal(await (await open(url, ["operator", operator.password])).text(), "opened", url);
  }
});

test("a missing, wrong or mixed-up login is refused", async () => {
  const bad: ([string, string] | undefined)[] = [undefined, [vendor[0], "wrong"], [vendor[0], operator.password], ["operator", ALGOLIA], [vendor[0], SAMPLE], ["", ""]];
  for (const login of bad) assert.equal((await open("/readout/algolia-2027-01-08/", login)).status, 401);
});

test("no vendor logins are needed, and a mistake in them stops the app without showing a password", () => {
  assert.deepEqual(parseReadoutLogins(undefined, known, operator), []);
  for (const raw of [
    ALGOLIA,
    `opkey=${ALGOLIA}`,
    "layout-sample=short",
    `layout-sample=${operator.password}`,
    `layout-sample=${ALGOLIA},algolia-2027-01-08=${ALGOLIA}`,
    `layout-sample=${ALGOLIA},layout-sample=${SAMPLE}`,
  ]) {
    assert.throws(() => parseReadoutLogins(raw, known, operator), (e: Error) => !/test-password|operator-password|=short/.test(e.message), raw);
  }
  assert.throws(() => parseReadoutLogins(`layout-sample=${SAMPLE}`, known, { ...operator, username: "layout-sample" }));
});
