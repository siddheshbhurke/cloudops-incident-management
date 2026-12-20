import request from "supertest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app.js";
import User from "../models/User.js";
import Incident from "../models/Incident.js";
import { errorHandler } from "../middleware/errorMiddleware.js";

process.env.JWT_SECRET = "test-secret";

let mongoServer;
let admin;
let engineer;
let secondEngineer;
let adminToken;
let engineerToken;
let secondEngineerToken;

const tokenFor = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

const createUser = async (overrides = {}) =>
  User.create({
    name: overrides.name || "Test User",
    email: overrides.email || `${Date.now()}-${Math.random()}@example.com`,
    password: "password123",
    role: overrides.role || "Engineer",
  });

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  admin = await createUser({ name: "Admin User", role: "Admin" });
  engineer = await createUser({ name: "Engineer One" });
  secondEngineer = await createUser({ name: "Engineer Two" });
  adminToken = tokenFor(admin);
  engineerToken = tokenFor(engineer);
  secondEngineerToken = tokenFor(secondEngineer);
});

afterEach(async () => {
  await Incident.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("incident management", () => {
  test("requires authentication", async () => {
    const response = await request(app).get("/api/incidents");
    expect(response.status).toBe(401);
  });

  test("rejects invalid and expired JWTs", async () => {
    const invalid = await request(app)
      .get("/api/incidents")
      .set("Authorization", "Bearer invalid-token");
    expect(invalid.status).toBe(401);

    const expiredToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: -1 });
    const expired = await request(app)
      .get("/api/incidents")
      .set("Authorization", `Bearer ${expiredToken}`);
    expect(expired.status).toBe(401);
  });

  test("public registration always creates an Engineer", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Registered User",
      email: `registered-${Date.now()}@example.com`,
      password: "password123",
      role: "Admin",
    });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe("Engineer");
  });

  test("supports CRUD, assignment, activity, resolution and reopening", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Database outage", description: "Primary database is unavailable", severity: "Critical" });

    expect(created.status).toBe(201);
    const incidentId = created.body.incident._id;

    const assigned = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: engineer._id.toString() });
    expect(assigned.status).toBe(200);
    expect(assigned.body.incident.assignedTo._id).toBe(engineer._id.toString());

    const resolved = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${engineerToken}`)
      .send({ status: "Resolved", priority: "P1" });
    expect(resolved.status).toBe(200);
    expect(resolved.body.incident.resolvedAt).toBeTruthy();
    expect(resolved.body.incident.activity).toHaveLength(3);

    const reopened = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${engineerToken}`)
      .send({ status: "In Progress" });
    expect(reopened.status).toBe(200);
    expect(reopened.body.incident.resolvedAt).toBeNull();

    const detail = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(detail.status).toBe(200);
    expect(detail.body.incident.createdBy.email).toBe(admin.email);
    expect(detail.body.incident.activity[0].performedBy.email).toBe(admin.email);

    const protectedUpdate = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${engineerToken}`)
      .send({ assignedTo: secondEngineer._id.toString() });
    expect(protectedUpdate.status).toBe(400);

    const deleted = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
  });

  test("enforces engineer ownership and assignment validation", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Network issue", description: "Packet loss" });
    const incidentId = created.body.incident._id;

    const unassignedUpdate = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${engineerToken}`)
      .send({ title: "Changed" });
    expect(unassignedUpdate.status).toBe(403);

    const nonEngineerAssignment = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: admin._id.toString() });
    expect(nonEngineerAssignment.status).toBe(400);

    const engineerAssignment = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: secondEngineer._id.toString() });
    expect(engineerAssignment.status).toBe(200);

    const wrongEngineerUpdate = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${engineerToken}`)
      .send({ title: "Changed" });
    expect(wrongEngineerUpdate.status).toBe(403);

    const validEngineerUpdate = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${secondEngineerToken}`)
      .send({ title: "Changed" });
    expect(validEngineerUpdate.status).toBe(200);

    const adminUpdate = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ description: "Admin changed this incident" });
    expect(adminUpdate.status).toBe(200);

    const engineerAssign = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${secondEngineerToken}`)
      .send({ assignedTo: engineer._id.toString() });
    expect(engineerAssign.status).toBe(403);

    const engineerDelete = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set("Authorization", `Bearer ${secondEngineerToken}`);
    expect(engineerDelete.status).toBe(403);
  });

  test("records assignment, reassignment and unassignment activity", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Assignment test", description: "Track assignment history" });
    const incidentId = created.body.incident._id;

    const firstAssignment = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: engineer._id.toString() });
    expect(firstAssignment.body.incident.activity[1]).toMatchObject({
      action: "ASSIGNED",
      description: `Incident assigned to ${engineer.name}`,
    });
    expect(firstAssignment.body.incident.activity[1].performedBy._id).toBe(admin._id.toString());

    const repeatedAssignment = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: engineer._id.toString() });
    expect(repeatedAssignment.body.incident.activity).toHaveLength(2);

    const reassigned = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: secondEngineer._id.toString() });
    expect(reassigned.body.incident.activity[2]).toMatchObject({
      action: "ASSIGNED",
      description: `Incident assigned to ${secondEngineer.name}`,
    });
    expect(reassigned.body.incident.activity[2].performedBy._id).toBe(admin._id.toString());

    const unassigned = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: null });
    expect(unassigned.body.incident.assignedTo).toBeNull();
    expect(unassigned.body.incident.activity[3]).toMatchObject({
      action: "UNASSIGNED",
      description: "Incident was unassigned",
    });
    expect(unassigned.body.incident.activity[3].performedBy._id).toBe(admin._id.toString());
  });

  test("rejects invalid assignment targets and protected generic fields", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Validation test", description: "Validate protected fields" });
    const incidentId = created.body.incident._id;

    const nonexistentUser = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignedTo: new mongoose.Types.ObjectId().toString() });
    expect(nonexistentUser.status).toBe(400);

    const protectedFields = ["assignedTo", "createdBy", "activity", "resolvedAt"];
    for (const field of protectedFields) {
      const response = await request(app)
        .patch(`/api/incidents/${incidentId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ [field]: field === "assignedTo" ? engineer._id.toString() : null });
      expect(response.status).toBe(400);
    }
  });

  test("handles every requested resolution lifecycle transition", async () => {
    const create = () =>
      request(app)
        .post("/api/incidents")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ title: "Lifecycle test", description: "Status transition" });

    const openToResolved = await create();
    const firstId = openToResolved.body.incident._id;
    const resolved = await request(app)
      .patch(`/api/incidents/${firstId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Resolved" });
    expect(resolved.body.incident.resolvedAt).toBeTruthy();
    const resolvedAt = resolved.body.incident.resolvedAt;

    const reopened = await request(app)
      .patch(`/api/incidents/${firstId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Open" });
    expect(reopened.body.incident.resolvedAt).toBeNull();

    const resolvedAgain = await request(app)
      .patch(`/api/incidents/${firstId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Resolved" });
    const closed = await request(app)
      .patch(`/api/incidents/${firstId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Closed" });
    expect(closed.body.incident.resolvedAt).toBe(resolvedAgain.body.incident.resolvedAt);
    expect(closed.body.incident.resolvedAt).not.toBe(resolvedAt);

    const reopenedFromClosed = await request(app)
      .patch(`/api/incidents/${firstId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "In Progress" });
    expect(reopenedFromClosed.body.incident.resolvedAt).toBeNull();
    expect(reopenedFromClosed.body.incident.activity).toHaveLength(6);
    expect(reopenedFromClosed.body.incident.activity.slice(1).every(({ action }) => action === "UPDATED")).toBe(true);

    const inProgress = await create();
    const inProgressResponse = await request(app)
      .patch(`/api/incidents/${inProgress.body.incident._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "In Progress" });
    expect(inProgressResponse.body.incident.status).toBe("In Progress");
    expect(inProgressResponse.body.incident.resolvedAt).toBeNull();
    expect(inProgressResponse.body.incident.activity[1].action).toBe("UPDATED");
  });

  test("supports search, filtering, pagination and dashboard statistics", async () => {
    await Incident.create([
      { title: "Critical API", description: "API failure", severity: "Critical", status: "Open", createdBy: admin._id },
      { title: "Routine server", description: "Capacity warning", severity: "Low", status: "Resolved", createdBy: admin._id },
      { title: "Critical network", description: "Router failure", severity: "Critical", status: "In Progress", createdBy: admin._id },
    ]);

    const list = await request(app)
      .get("/api/incidents?search=critical&severity=Critical&page=1&limit=1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(list.status).toBe(200);
    expect(list.body.pagination.total).toBe(2);
    expect(list.body.incidents).toHaveLength(1);

    const stats = await request(app)
      .get("/api/incidents/stats")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(stats.status).toBe(200);
    expect(stats.body.stats).toMatchObject({ total: 3, open: 1, inProgress: 1, resolved: 1, critical: 2 });
    expect(stats.body.stats.bySeverity).toEqual(expect.arrayContaining([{ _id: "Critical", count: 2 }]));
  });

  test("handles invalid IDs and missing records", async () => {
    const invalid = await request(app)
      .get("/api/incidents/not-an-id")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(invalid.status).toBe(400);

    const missing = await request(app)
      .get(`/api/incidents/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missing.status).toBe(404);

    const invalidFilter = await request(app)
      .get("/api/incidents?status=Unknown&severity=Urgent&page=0&limit=101")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(invalidFilter.status).toBe(400);
  });

  test("returns empty and consistently shaped dashboard statistics", async () => {
    const response = await request(app)
      .get("/api/incidents/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.stats).toMatchObject({
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      critical: 0,
      bySeverity: [],
      byStatus: [],
    });
  });

  test("prevents silent concurrent incident overwrites", async () => {
    const incident = await Incident.create({
      title: "Concurrency test",
      description: "Detect stale saves",
      createdBy: admin._id,
    });
    const firstRead = await Incident.findById(incident._id);
    const secondRead = await Incident.findById(incident._id);

    firstRead.title = "First update";
    secondRead.title = "Stale update";
    await firstRead.save();

    await expect(secondRead.save()).rejects.toMatchObject({ name: "VersionError" });
  });

  test("sanitizes unexpected errors and preserves mapped client errors", () => {
    const response = {
      statusCode: 200,
      status: jest.fn(function setStatus(statusCode) {
        this.statusCode = statusCode;
        return this;
      }),
      json: jest.fn(),
    };
    const requestContext = { method: "GET", originalUrl: "/api/incidents" };
    const logSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(new Error("MongoServerError: internal connection details"), requestContext, response, jest.fn());
    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: "Error", message: "Something went wrong" },
    });
    expect(logSpy).toHaveBeenCalled();

    const validationError = new mongoose.Error.ValidationError();
    validationError.addError("title", new mongoose.Error.ValidatorError({
      path: "title",
      message: "Title is required",
    }));
    response.statusCode = 200;
    errorHandler(validationError, requestContext, response, jest.fn());
    expect(response.status).toHaveBeenLastCalledWith(400);
    expect(response.json).toHaveBeenLastCalledWith({
      success: false,
      error: {
        code: "ValidationError",
        message: "Validation failed",
        details: [{ field: "title", message: "Title is required" }],
      },
    });

    logSpy.mockRestore();
  });
});
