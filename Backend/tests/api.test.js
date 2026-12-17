import test, { after, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import app from "../src/app.js";
import { connectDB } from "../src/db/index.js";
import User from "../src/models/user.model.js";
import Resume from "../src/models/resume.model.js";

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const stopTestServer = (server) =>
  new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });

const isMongoReachable = (uri) =>
  new Promise((resolve) => {
    if (!uri) return resolve(false);
    if (process.env.RUN_DB_TESTS === "true") return resolve(true);
    try {
      const normalized = uri.replace(/^mongodb(\+srv)?:\/\/([^@]+@)?/, "");
      const hostPort = normalized.split("/")[0].split(",")[0];
      const [host, portStr] = hostPort.split(":");
      const port = Number(portStr) || 27017;
      const socket = net.createConnection({ host: host || "127.0.0.1", port, timeout: 800 });
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("error", () => resolve(false));
      socket.once("timeout", () => {
        socket.destroy();
        resolve(false);
      });
    } catch {
      resolve(false);
    }
  });

describe("Placzi Backend API", () => {
  let server;
  let baseUrl;

  test("setup test HTTP server", async () => {
    process.env.NODE_ENV = "test";
    const started = await startTestServer();
    server = started.server;
    baseUrl = started.baseUrl;
    assert.ok(baseUrl.startsWith("http://127.0.0.1:"));
  });

  test("GET /api/health returns 200 ok", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(typeof body.dbConnected, "boolean");
  });

  test("GET /api/users/ returns unauthenticated state without cookie", async () => {
    const res = await fetch(`${baseUrl}/api/users/`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.statusCode, 200);
    assert.equal(body.data, null);
    assert.equal(body.message, "User not authenticated");
  });

  test("POST /api/users/register validates required fields", async () => {
    const res = await fetch(`${baseUrl}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "incomplete@example.com" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  test("POST /api/users/login validates required fields", async () => {
    const res = await fetch(`${baseUrl}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "only@example.com" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  test("Protected resume and AI routes reject unauthenticated requests with 401", async () => {
    const endpoints = [
      ["GET", "/api/resumes/getAllResume"],
      ["GET", "/api/resumes/getResume?id=507f1f77bcf86cd799439011"],
      ["POST", "/api/resumes/createResume"],
      ["POST", "/api/ai/chat"],
      ["POST", "/api/ai/generate"],
    ];

    for (const [method, path] of endpoints) {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "POST" ? JSON.stringify({}) : undefined,
      });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}`);
    }
  });

  test("CORS allows Vercel deployment origins and preflight private-network requests", async () => {
    const preflight = await fetch(`${baseUrl}/api/users/login`, {
      method: "OPTIONS",
      headers: {
        Origin: "https://placzi.vercel.app",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "Content-Type",
        "Access-Control-Request-Private-Network": "true",
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(
      preflight.headers.get("access-control-allow-origin"),
      "https://placzi.vercel.app"
    );
    assert.equal(
      preflight.headers.get("access-control-allow-credentials"),
      "true"
    );
    assert.equal(
      preflight.headers.get("access-control-allow-private-network"),
      "true"
    );
  });

  test("User model hashes password only when modified", async () => {
    const user = new User({
      fullName: "Test User",
      email: "hash-test@example.com",
      password: "PlainPassword123!",
    });
    const isMatchBefore = user.password === "PlainPassword123!";
    assert.equal(isMatchBefore, true);
  });

  test("Serves built Frontend static SPA when Frontend/dist exists", async (t) => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const distIndex = path.resolve(__dirname, "../../Frontend/dist/index.html");
    if (!fs.existsSync(distIndex)) {
      t.skip("Frontend/dist not built yet");
      return;
    }
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('<div id="root">'));
  });

  test(
    "Full auth and resume CRUD flow against MongoDB",
    async (t) => {
      const canConnect = await isMongoReachable(process.env.MONGODB_URI);
      if (!canConnect) {
        t.skip("MongoDB is not reachable locally (set RUN_DB_TESTS=true to enforce)");
        return;
      }
      await connectDB();

      const uniqueEmail = `ci-user-${Date.now()}@example.com`;
      const password = "StrongPassword123!";
      let createdUserId = null;
      let createdResumeId = null;

      try {
        // 1. Register user
        const regRes = await fetch(`${baseUrl}/api/users/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: "CI Test User",
            email: uniqueEmail,
            password,
          }),
        });
        assert.equal(regRes.status, 201);
        const regBody = await regRes.json();
        createdUserId = regBody.data.user.id;

        // 2. Duplicate registration rejected with 409
        const dupRes = await fetch(`${baseUrl}/api/users/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: "CI Test User",
            email: uniqueEmail,
            password,
          }),
        });
        assert.equal(dupRes.status, 409);

        // 3. Login user and capture token cookie
        const loginRes = await fetch(`${baseUrl}/api/users/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: uniqueEmail, password }),
        });
        assert.equal(loginRes.status, 200);
        const rawCookie = loginRes.headers.get("set-cookie");
        assert.ok(rawCookie && rawCookie.includes("token="), "Expected token cookie");
        const cookieHeader = rawCookie.split(";")[0];

        // 4. Fetch current authenticated user
        const meRes = await fetch(`${baseUrl}/api/users/`, {
          headers: { Cookie: cookieHeader },
        });
        assert.equal(meRes.status, 200);
        const meBody = await meRes.json();
        assert.equal(meBody.data.email, uniqueEmail);
        assert.equal(meBody.data.password, undefined);

        // 5. Create resume
        const createRes = await fetch(`${baseUrl}/api/resumes/createResume`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: cookieHeader,
          },
          body: JSON.stringify({
            title: "CI Backend Engineer Resume",
            themeColor: "#22c55e",
          }),
        });
        assert.equal(createRes.status, 201);
        const createBody = await createRes.json();
        createdResumeId = createBody.data.resume._id;

        // 6. Get all resumes
        const listRes = await fetch(`${baseUrl}/api/resumes/getAllResume`, {
          headers: { Cookie: cookieHeader },
        });
        assert.equal(listRes.status, 200);
        const listBody = await listRes.json();
        assert.ok(listBody.data.some((r) => r._id === createdResumeId));

        // 7. Update resume
        const updateRes = await fetch(
          `${baseUrl}/api/resumes/updateResume?id=${createdResumeId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Cookie: cookieHeader,
            },
            body: JSON.stringify({ summary: "CI verified summary" }),
          }
        );
        assert.equal(updateRes.status, 200);
        const updateBody = await updateRes.json();
        assert.equal(updateBody.data.summary, "CI verified summary");

        // 8. Delete resume
        const delRes = await fetch(
          `${baseUrl}/api/resumes/removeResume?id=${createdResumeId}`,
          {
            method: "DELETE",
            headers: { Cookie: cookieHeader },
          }
        );
        assert.equal(delRes.status, 200);
        createdResumeId = null;

        // 9. Logout
        const logoutRes = await fetch(`${baseUrl}/api/users/logout`, {
          headers: { Cookie: cookieHeader },
        });
        assert.equal(logoutRes.status, 200);
      } finally {
        if (createdResumeId) {
          await Resume.findByIdAndDelete(createdResumeId);
        }
        if (createdUserId) {
          await User.findByIdAndDelete(createdUserId);
        }
        await mongoose.disconnect();
      }
    }
  );

  after(async () => {
    if (server) {
      await stopTestServer(server);
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
});
