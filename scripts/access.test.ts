/**
 * Pure unit tests for access rules. No DB, no I/O.
 * Run: npm test
 */
import { describe, it, expect } from "vitest";
import {
  canEditDashboardConfig,
  canOpenAdminDashboard,
  canOpenProject,
  canSendMessageInProject,
  canToggleIntegrations,
  getRoleInProject,
} from "../src/lib/access/rules";
import {
  IntegrationToggleInputSchema,
  ProjectInputSchema,
  SendMessageInputSchema,
} from "../src/lib/zod/schemas";

const A = "507f1f77bcf86cd799439011";
const B = "507f1f77bcf86cd799439012";
const C = "507f1f77bcf86cd799439013";

const admin = {
  _id: "u1",
  memberships: [{ projectId: A, role: "admin" as const }],
};
const member = {
  _id: "u2",
  memberships: [{ projectId: A, role: "member" as const }],
};
const stranger = { _id: "u3", memberships: [] };
const multi = {
  _id: "u4",
  memberships: [
    { projectId: A, role: "member" as const },
    { projectId: B, role: "admin" as const },
  ],
};

describe("access rules", () => {
  it("getRoleInProject returns the right role or null", () => {
    expect(getRoleInProject(admin, A)).toBe("admin");
    expect(getRoleInProject(member, A)).toBe("member");
    expect(getRoleInProject(stranger, A)).toBeNull();
    expect(getRoleInProject(multi, B)).toBe("admin");
    expect(getRoleInProject(multi, C)).toBeNull();
  });

  it("canOpenProject is true iff a membership exists", () => {
    expect(canOpenProject(admin, A)).toBe(true);
    expect(canOpenProject(member, A)).toBe(true);
    expect(canOpenProject(stranger, A)).toBe(false);
    expect(canOpenProject(multi, B)).toBe(true);
    expect(canOpenProject(multi, C)).toBe(false);
  });

  it("canOpenAdminDashboard requires admin role", () => {
    expect(canOpenAdminDashboard(admin, A)).toBe(true);
    expect(canOpenAdminDashboard(member, A)).toBe(false);
    expect(canOpenAdminDashboard(stranger, A)).toBe(false);
    expect(canOpenAdminDashboard(multi, A)).toBe(false);
    expect(canOpenAdminDashboard(multi, B)).toBe(true);
  });

  it("canEditDashboardConfig matches admin-dashboard rule", () => {
    expect(canEditDashboardConfig(admin, A)).toBe(true);
    expect(canEditDashboardConfig(member, A)).toBe(false);
  });

  it("canSendMessageInProject mirrors canOpenProject", () => {
    expect(canSendMessageInProject(member, A)).toBe(true);
    expect(canSendMessageInProject(stranger, A)).toBe(false);
  });

  it("canToggleIntegrations is admin-only", () => {
    expect(canToggleIntegrations(admin, A)).toBe(true);
    expect(canToggleIntegrations(member, A)).toBe(false);
  });
});

describe("Zod schemas", () => {
  it("ProjectInputSchema accepts valid + rejects bad slug", () => {
    expect(
      ProjectInputSchema.safeParse({
        slug: "acme-corp",
        name: "Acme",
        namespace: "acme",
      }).success
    ).toBe(true);
    expect(
      ProjectInputSchema.safeParse({
        slug: "Bad Slug!",
        name: "x",
        namespace: "x",
      }).success
    ).toBe(false);
  });

  it("SendMessageInputSchema validates content + objectId", () => {
    expect(
      SendMessageInputSchema.safeParse({
        conversationId: A,
        content: "hi",
      }).success
    ).toBe(true);
    expect(
      SendMessageInputSchema.safeParse({
        conversationId: "not-an-objectid",
        content: "hi",
      }).success
    ).toBe(false);
    expect(
      SendMessageInputSchema.safeParse({
        conversationId: A,
        content: "",
      }).success
    ).toBe(false);
  });

  it("IntegrationToggleInputSchema enforces enum + boolean", () => {
    expect(
      IntegrationToggleInputSchema.safeParse({
        type: "shopify",
        enabled: true,
      }).success
    ).toBe(true);
    expect(
      IntegrationToggleInputSchema.safeParse({
        type: "stripe",
        enabled: true,
      }).success
    ).toBe(false);
  });
});
