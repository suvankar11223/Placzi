import test from "node:test";
import assert from "node:assert/strict";
import {
  buildApiBaseUrl,
  isLocalhostUrl,
  normalizeBaseUrl,
} from "../src/config/url.js";

test("normalizeBaseUrl strips whitespace and trailing slashes", () => {
  assert.equal(normalizeBaseUrl(""), "");
  assert.equal(normalizeBaseUrl(undefined), "");
  assert.equal(normalizeBaseUrl("http://localhost:5001/"), "http://localhost:5001");
  assert.equal(normalizeBaseUrl("  https://api.placzi.app/// "), "https://api.placzi.app");
});

test("isLocalhostUrl detects localhost and loopback URLs", () => {
  assert.equal(isLocalhostUrl("http://localhost:5001"), true);
  assert.equal(isLocalhostUrl("http://127.0.0.1:5001/"), true);
  assert.equal(isLocalhostUrl("https://api.placzi.app"), false);
  assert.equal(isLocalhostUrl(""), false);
});

test("buildApiBaseUrl defaults to same-origin /api when VITE_APP_URL is unset", () => {
  assert.equal(buildApiBaseUrl(undefined, ""), "/api");
  assert.equal(buildApiBaseUrl("", "placzi.vercel.app"), "/api");
  assert.equal(buildApiBaseUrl("   ", "localhost"), "/api");
});

test("buildApiBaseUrl ignores localhost VITE_APP_URL on public deployed domains", () => {
  assert.equal(
    buildApiBaseUrl("http://localhost:5001/", "placzi.vercel.app"),
    "/api"
  );
  assert.equal(
    buildApiBaseUrl("http://127.0.0.1:5001", "placzi.vercel.app"),
    "/api"
  );
  assert.equal(
    buildApiBaseUrl("http://localhost:5001/", "localhost"),
    "http://localhost:5001/api"
  );
});

test("buildApiBaseUrl appends /api cleanly for deployed backend URLs", () => {
  assert.equal(
    buildApiBaseUrl("https://api.example.com/", "placzi.vercel.app"),
    "https://api.example.com/api"
  );
});
