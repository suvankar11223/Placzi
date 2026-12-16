import test from "node:test";
import assert from "node:assert/strict";
import { buildApiBaseUrl, normalizeBaseUrl } from "../src/config/url.js";

test("normalizeBaseUrl strips whitespace and trailing slashes", () => {
  assert.equal(normalizeBaseUrl(""), "");
  assert.equal(normalizeBaseUrl(undefined), "");
  assert.equal(normalizeBaseUrl("http://localhost:5001/"), "http://localhost:5001");
  assert.equal(normalizeBaseUrl("  https://api.placzi.app/// "), "https://api.placzi.app");
});

test("buildApiBaseUrl defaults to same-origin /api when VITE_APP_URL is unset", () => {
  assert.equal(buildApiBaseUrl(undefined), "/api");
  assert.equal(buildApiBaseUrl(""), "/api");
  assert.equal(buildApiBaseUrl("   "), "/api");
});

test("buildApiBaseUrl appends /api cleanly without double slashes", () => {
  assert.equal(buildApiBaseUrl("http://localhost:5001/"), "http://localhost:5001/api");
  assert.equal(buildApiBaseUrl("https://api.example.com"), "https://api.example.com/api");
});
