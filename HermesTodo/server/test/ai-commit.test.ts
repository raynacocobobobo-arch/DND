import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import argon2 from "argon2";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { createApp, type AppDependencies } from "../src/app";
import { createDatabase } from "../src/db/database";

const directory = mkdtempSync(join(tmpdir(), "hermestodo-ai-commit-"));
let dependencies: AppDependencies;
let agent: ReturnType<typeof request.agent>;

beforeAll(async () => {
  dependencies = {
    db: createDatabase(join(directory, "test.sqlite")),
    config: {
      authPasswordHash: await argon2.hash("test-password"),
      sessionSecret: "0123456789abcdef0123456789abcdef",
      cookieSecure: false,
      sessionTtlDays: 30,
      publicOrigin: "http://127.0.0.1:3020"
    },
    now: () => new Date("2026-10-25T08:00:00.000Z")
  };
  agent = request.agent(createApp(dependencies));
  await agent.post("/api/auth/login").send({ password: "test-password" }).expect(200);
});

afterAll(() => {
  dependencies.db.close();
  rmSync(directory, { force: true, recursive: true });
});

describe("removed AI endpoints", () => {
  test.each(["/api/ai/plan", "/api/ai/import-list", "/api/ai/commit-suggestions"])("%s is unavailable", async (path) => {
    await agent.post(path).send({}).expect(404);
    expect(dependencies.db.prepare("SELECT COUNT(*) AS count FROM tasks").get()).toEqual({ count: 0 });
  });
});
