import { describe, expect, it } from "vitest";
import type { Project, Task } from "../types/models";
import { buildProjectWithTaskCount } from "./projectMetrics";

const project: Project = {
  _id: "project-a",
  organizationId: "org-1",
  name: "Website Redesign",
  description: "Refresh the marketing site.",
  createdBy: "user-1",
  createdAt: "2026-12-01T15:30:00.000Z",
  updatedAt: "2026-12-10T18:45:00.000Z",
};

const makeTask = (id: string, projectId: string): Task => ({
  _id: id,
  organizationId: "org-1",
  projectId,
  title: `Task ${id}`,
  description: "",
  status: "todo",
  priority: "medium",
  assignedTo: null,
  dueDate: null,
  createdAt: "2026-12-02T14:00:00.000Z",
  updatedAt: "2026-12-02T14:00:00.000Z",
});

describe("buildProjectWithTaskCount", () => {
  it("counts only the tasks that belong to the project", () => {
    const tasks = [
      makeTask("t1", "project-a"),
      makeTask("t2", "project-a"),
      makeTask("t3", "project-b"),
    ];

    expect(buildProjectWithTaskCount(project, tasks).taskCount).toBe(2);
  });

  it("returns a count of 0 when there are no tasks", () => {
    expect(buildProjectWithTaskCount(project, []).taskCount).toBe(0);
  });

  it("returns a count of 0 when every task belongs to a different project", () => {
    const tasks = [makeTask("t1", "project-b"), makeTask("t2", "project-c")];

    expect(buildProjectWithTaskCount(project, tasks).taskCount).toBe(0);
  });

  it("keeps all of the project's own fields", () => {
    const result = buildProjectWithTaskCount(project, []);

    expect(result).toEqual({ ...project, taskCount: 0 });
  });
});
