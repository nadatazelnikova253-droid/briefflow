export type TaskType = "quick" | "project";
export type StageStatus = "done" | "active" | "pending";
export type TaskStatus = "on_time" | "near_deadline" | "overdue";

export interface Stage {
  name: string;
  status: StageStatus;
  responsible: string;
}

export interface ActivityEntry {
  id: number;
  author: string;
  text: string;
  timestamp: string;
}

export interface Comment {
  id: number;
  author: string;
  role: string;
  initials: string;
  text: string;
  timestamp: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  type: TaskType;
  stages: Stage[];
  currentStageIndex: number;
  responsible: string;
  responsibleRole: string;
  deadlineDisplay: string;
  deadlineISO: string;
  taskStatus: TaskStatus;
  isUrgent?: boolean;
  client: string;
  deliverTo: string;
  primaryContact: string;
  secondaryContact: string;
  references: string[];
  urgencyReason?: string;
  activity: ActivityEntry[];
  comments: Comment[];
  createdAt: string;
}
