import { describe, expect, it } from "vitest";
import type { User, UserRole } from "../types/models";
import { canCreateProject, isPrivilegedRole } from "./permissions";

const makeUser = (role: UserRole): User => ({
  _id: "665f1a2b3c4d5e6f7a8b9c02",
  firstName: "Test",
  lastName: "User",
  email: "test@workspacehub.dev",
  organizationId: "665f1a2b3c4d5e6f7a8b9c01",
  role,
  createdAt: "2026-12-01T15:30:00.000Z",
  updatedAt: "2026-12-01T15:30:00.000Z",
});

describe("isPrivilegedRole", () => {
  it("treats owner as privileged", () => {
    expect(isPrivilegedRole("owner")).toBe(true);
  });

  it("treats admin as privileged", () => {
    expect(isPrivilegedRole("admin")).toBe(true);
  });

  it("does not treat member as privileged", () => {
    expect(isPrivilegedRole("member")).toBe(false);
  });

  it("does not treat a missing role as privileged", () => {
    expect(isPrivilegedRole(null)).toBe(false);
    expect(isPrivilegedRole(undefined)).toBe(false);
  });
});

describe("canCreateProject", () => {
  it("allows an owner to create projects", () => {
    expect(canCreateProject(makeUser("owner"))).toBe(true);
  });

  it("allows an admin to create projects", () => {
    expect(canCreateProject(makeUser("admin"))).toBe(true);
  });

  it("does not allow a member to create projects", () => {
    expect(canCreateProject(makeUser("member"))).toBe(false);
  });

  it("does not allow project creation when there is no user", () => {
    expect(canCreateProject(null)).toBe(false);
  });
});
