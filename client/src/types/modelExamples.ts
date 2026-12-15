import type { Project, Task } from "./models";
import type { ProjectWithTaskCount } from "./views";
import { buildProjectWithTaskCount } from "../utils/projectMetrics";

const organizationId = "665f1a2b3c4d5e6f7a8b9c01";

export const exampleProject: Project = {
  _id: "665f1a2b3c4d5e6f7a8b9c10",
  organizationId,
  name: "Website Redesign",
  description: "Refresh the marketing site layout and navigation.",
  createdBy: "665f1a2b3c4d5e6f7a8b9c02",
  createdAt: "2026-12-01T15:30:00.000Z",
  updatedAt: "2026-12-10T18:45:00.000Z",
};

export const exampleTask: Task = {
  _id: "665f1a2b3c4d5e6f7a8b9c20",
  organizationId,
  projectId: exampleProject._id,
  title: "Draft homepage wireframe",
  description: "Sketch the new hero section and nav layout.",
  status: "in_progress",
  priority: "high",
  assignedTo: "665f1a2b3c4d5e6f7a8b9c02",
  dueDate: "2026-12-20T00:00:00.000Z",
  createdAt: "2026-12-02T14:00:00.000Z",
  updatedAt: "2026-12-11T16:20:00.000Z",
};

const exampleTasks: Task[] = [exampleTask];

export const exampleProjectWithTaskCount: ProjectWithTaskCount =
  buildProjectWithTaskCount(exampleProject, exampleTasks);
