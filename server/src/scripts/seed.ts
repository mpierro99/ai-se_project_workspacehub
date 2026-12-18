import bcrypt from "bcryptjs";
import { connectToDatabase } from "../config/database";
import { Booking } from "../models/Booking";
import { Comment } from "../models/Comment";
import { Organization } from "../models/Organization";
import { Project } from "../models/Project";
import { Task } from "../models/Task";
import { User } from "../models/User";
import { deleteTask } from "../services/taskService";

const seed = async () => {
  await connectToDatabase();

  await Promise.all([
    Comment.deleteMany({}),
    Booking.deleteMany({}),
    Task.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
    Organization.deleteMany({}),
  ]);

  const organization = await Organization.create({
    name: "Acme Studio",
    slug: "acme-studio",
    featureFlags: {
      scheduling: true,
      advancedReports: true,
      customBranding: true,
    },
  });

  const passwordHash = await bcrypt.hash("Password123!", 10);

  const [owner, admin, member] = await User.create([
    {
      firstName: "Olivia",
      lastName: "Owner",
      email: "owner@workspacehub.dev",
      passwordHash,
      organizationId: organization._id,
      role: "owner",
    },
    {
      firstName: "Aiden",
      lastName: "Admin",
      email: "admin@workspacehub.dev",
      passwordHash,
      organizationId: organization._id,
      role: "admin",
    },
    {
      firstName: "Maya",
      lastName: "Member",
      email: "member@workspacehub.dev",
      passwordHash,
      organizationId: organization._id,
      role: "member",
    },
  ]);

  const [projectOne, projectTwo] = await Project.create([
    {
      organizationId: organization._id,
      name: "Platform Refresh",
      description: "Revamp the internal platform dashboard and delivery flow.",
      createdBy: owner._id,
    },
    {
      organizationId: organization._id,
      name: "Customer Portal",
      description:
        "Deliver a lightweight self-service portal for client requests.",
      createdBy: admin._id,
    },
  ]);

  const tasks = await Task.create([
    {
      organizationId: organization._id,
      projectId: projectOne._id,
      title: "Audit current navigation",
      description: "Document current IA issues and stale routes.",
      status: "todo",
      priority: "medium",
      assignedTo: member._id,
      dueDate: new Date("2026-04-08T17:00:00.000Z"),
      createdAt: new Date("2026-04-05T12:00:00.000Z"),
    },
    {
      organizationId: organization._id,
      projectId: projectOne._id,
      title: "Plan migration milestones",
      description: "Define release slices for the dashboard refresh.",
      status: "in_progress",
      priority: "high",
      assignedTo: admin._id,
      dueDate: new Date("2026-04-10T16:00:00.000Z"),
      createdAt: new Date("2026-04-04T12:00:00.000Z"),
    },
    {
      organizationId: organization._id,
      projectId: projectTwo._id,
      title: "Draft portal access rules",
      description: "Capture basic access rules and team approvals.",
      status: "todo",
      priority: "high",
      assignedTo: owner._id,
      dueDate: new Date("2026-04-12T18:00:00.000Z"),
      createdAt: new Date("2026-04-03T12:00:00.000Z"),
    },
    {
      organizationId: organization._id,
      projectId: projectTwo._id,
      title: "Prepare customer FAQ",
      description: "List the first ten questions clients ask most often.",
      status: "done",
      priority: "low",
      assignedTo: member._id,
      dueDate: new Date("2026-04-04T15:00:00.000Z"),
      createdAt: new Date("2026-04-02T12:00:00.000Z"),
    },
    {
      organizationId: organization._id,
      projectId: projectOne._id,
      title: "Review analytics gaps",
      description: "Identify missing data points before report expansion.",
      status: "in_progress",
      priority: "medium",
      assignedTo: owner._id,
      dueDate: new Date("2026-04-15T19:00:00.000Z"),
      createdAt: new Date("2026-04-01T12:00:00.000Z"),
    },
  ]);

  const commentedTask = tasks[0];

  await Comment.create([
    {
      organizationId: organization._id,
      taskId: commentedTask._id,
      authorId: owner._id,
      content:
        "Let's start with the sidebar routes since they get the most traffic.",
    },
    {
      organizationId: organization._id,
      taskId: commentedTask._id,
      authorId: admin._id,
      content: "I can pull the analytics on which routes are unused.",
    },
    {
      organizationId: organization._id,
      taskId: commentedTask._id,
      authorId: member._id,
      content: "Sounds good. I'll have a first draft of the audit by Friday.",
    },
  ]);

  // A comment whose author is deleted afterward, so the frontend can test
  // its "Unknown user" fallback for a dangling authorId.
  const departedUser = await User.create({
    firstName: "Dana",
    lastName: "Departed",
    email: "departed@workspacehub.dev",
    passwordHash,
    organizationId: organization._id,
    role: "member",
  });

  await Comment.create({
    organizationId: organization._id,
    taskId: commentedTask._id,
    authorId: departedUser._id,
    content: "I flagged a few broken links here before I left.",
  });

  await User.deleteOne({ _id: departedUser._id });

  // A task deleted through the deleteTask service, which also removes its
  // comments, so no dangling taskId is left behind.
  const ghostTask = await Task.create({
    organizationId: organization._id,
    projectId: projectOne._id,
    title: "Temporary task",
    description: "Created and deleted to test dangling references.",
    createdAt: new Date("2026-03-31T12:00:00.000Z"),
  });

  await Comment.create({
    organizationId: organization._id,
    taskId: ghostTask._id,
    authorId: admin._id,
    content: "This comment's task gets deleted.",
  });

  await deleteTask(
    {
      userId: String(owner._id),
      organizationId: String(organization._id),
      role: "owner",
    },
    String(ghostTask._id),
  );

  await Booking.create([
    {
      organizationId: organization._id,
      title: "Sprint planning",
      description: "Weekly team planning block.",
      startsAt: new Date("2026-04-06T14:00:00.000Z"),
      endsAt: new Date("2026-04-06T15:00:00.000Z"),
      createdBy: owner._id,
    },
    {
      organizationId: organization._id,
      title: "Portal review",
      description: "Feature walkthrough with the delivery team.",
      startsAt: new Date("2026-04-06T16:00:00.000Z"),
      endsAt: new Date("2026-04-06T17:00:00.000Z"),
      createdBy: admin._id,
    },
  ]);

  console.log("Seed complete");
  process.exit(0);
};

void seed().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
