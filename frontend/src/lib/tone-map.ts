import { Priority, ProjectStatus, TaskStatus, Severity } from "./types";

export const PRIORITY_TONE: Record<Priority, "low" | "medium" | "high" | "critical"> = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

export const SEVERITY_TONE: Record<Severity, "low" | "medium" | "high" | "critical"> = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

export const TASK_STATUS_TONE: Record<TaskStatus, "pending" | "active" | "critical" | "review" | "completed"> = {
  PENDING: "pending",
  IN_PROGRESS: "active",
  BLOCKED: "critical",
  REVIEW: "review",
  COMPLETED: "completed",
};

export const PROJECT_STATUS_TONE: Record<ProjectStatus, "pending" | "active" | "critical" | "review" | "completed"> = {
  PLANNED: "pending",
  IN_PROGRESS: "active",
  BLOCKED: "critical",
  REVIEW: "review",
  COMPLETED: "completed",
};
