export type Role = "PROJECT_MANAGER" | "TEAM_LEAD" | "TEAM_MEMBER";

export type AvailabilityStatus =
  | "AVAILABLE"
  | "BUSY"
  | "WORKING_FROM_HOME"
  | "ON_LEAVE"
  | "MEDICAL_LEAVE"
  | "TRAINING";

export type ProjectStatus = "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "REVIEW" | "COMPLETED";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "BLOCKED" | "REVIEW" | "COMPLETED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "WONT_FIX";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
  team?: { id: string; name: string } | null;
  availability?: { status: AvailabilityStatus; note?: string | null };
  weeklyCapacityHrs?: number;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  discipline: string;
  lead?: { id: string; name: string } | null;
  members: User[];
}

export interface TaskStep {
  id: string;
  title: string;
  done: boolean;
  position: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string | null;
  assigneeId?: string | null;
  assignee?: { id: string; name: string } | null;
  estimatedHrs: number;
  actualHrs: number;
  deadline?: string | null;
  priority: Priority;
  status: TaskStatus;
  steps: TaskStep[];
  project?: { id: string; name: string; teamId: string };
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  teamId: string;
  team?: { id: string; name: string };
  priority: Priority;
  status: ProjectStatus;
  deadline?: string | null;
  estimatedTotalHrs: number;
  actualHrs: number;
  progress?: number;
  tasks?: Task[];
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: IssueStatus;
  reportedBy?: { id: string; name: string };
  project?: { id: string; name: string };
  task?: { id: string; title: string } | null;
  createdAt: string;
}

export const STATUS_LABEL: Record<TaskStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In progress",
  BLOCKED: "Blocked",
  REVIEW: "Review",
  COMPLETED: "Completed",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  AVAILABLE: "Available",
  BUSY: "Busy",
  WORKING_FROM_HOME: "Working from home",
  ON_LEAVE: "On leave",
  MEDICAL_LEAVE: "Medical leave",
  TRAINING: "Training",
};
