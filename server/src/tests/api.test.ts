import { describe, it, expect, afterAll, vi } from "vitest";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../config/prisma";

vi.mock("../queues/monitor.queue", () => ({
  scheduleMonitorJob: vi.fn().mockResolvedValue(undefined),
  removeMonitorJob: vi.fn().mockResolvedValue(undefined),
}));

const testEmail = `test_${Date.now()}@pulsewatch.dev`;
let authToken = "";
let createdMonitorId = "";

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
});

describe("PulseWatch API Integration Tests", () => {
  it("GET /health should return 200 OK", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("POST /api/auth/register should create a user and return a JWT", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test Engineer",
      email: testEmail,
      password: "password123",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    authToken = res.body.token;
  });

  it("GET /api/monitors should reject unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/monitors");
    expect(res.status).toBe(401);
  });

  it("POST /api/monitors should create a monitor for the authenticated user", async () => {
    const res = await request(app)
      .post("/api/monitors")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Google Health",
        url: "https://google.com",
        intervalSec: 60,
      });

    expect(res.status).toBe(201);
    expect(res.body.monitor.name).toBe("Google Health");
    createdMonitorId = res.body.monitor.id;
  });

  it("GET /api/monitors should return the created monitor", async () => {
    const res = await request(app)
      .get("/api/monitors")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.monitors.length).toBeGreaterThanOrEqual(1);
  });

  it("DELETE /api/monitors/:id should delete the monitor", async () => {
    const res = await request(app)
      .delete(`/api/monitors/${createdMonitorId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.status).toBe(204);
  });
});