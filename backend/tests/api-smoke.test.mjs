import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { app } from "../dist/app.js";

let server;
let baseUrl = "";

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe("backend phase 1 smoke checks", () => {
  it("returns a healthy API response", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true, service: "portfolio-api", status: "ok" });
  });

  it("returns a stable not found envelope for unknown routes", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(response.status, 404);
    const body = await response.json();
    assert.equal(body.success, false);
    assert.equal(body.error?.code, "NOT_FOUND");
  });

  it("rejects malformed login data before database access", async () => {
    const response = await fetch(`${baseUrl}/api/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "bad", password: "" }) });
    assert.equal(response.status, 422);
    const body = await response.json();
    assert.equal(body.error?.code, "VALIDATION_ERROR");
  });

  it("rejects protected requests without a session cookie", async () => {
    const response = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error?.code, "UNAUTHORIZED");
  });

  it("validates public contact submissions before writing anything", async () => {
    const response = await fetch(`${baseUrl}/api/public/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ senderName: "A", email: "bad", subject: "x", body: "short" }) });
    assert.equal(response.status, 422);
    const body = await response.json();
    assert.equal(body.error?.code, "VALIDATION_ERROR");
  });

  it("requires an authenticated admin before accessing content management", async () => {
    const response = await fetch(`${baseUrl}/api/admin/skills`);
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.error?.code, "UNAUTHORIZED");
  });

  it("rejects invalid public project filters before touching the database", async () => {
    const response = await fetch(`${baseUrl}/api/public/projects?page=not-a-number`);
    assert.equal(response.status, 422);
    assert.equal((await response.json()).error?.code, "VALIDATION_ERROR");
  });

  it("keeps admin routes protected even when query filters are supplied", async () => {
    const response = await fetch(`${baseUrl}/api/admin/messages?page=0`);
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error?.code, "UNAUTHORIZED");
  });

  it("protects every administrative feature and image upload route", async () => {
    const routes = ["dashboard", "projects", "about", "skills", "services", "experience", "messages", "settings", "uploads"];
    for (const route of routes) {
      const response = await fetch(`${baseUrl}/api/admin/${route}`);
      assert.equal(response.status, 401, `${route} should require an admin session`);
    }
  });

});
