export type Role = "employee" | "manager" | "it_fulfiller" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  managerId: string | null;
}

export type ItemType =
  | "Laptop"
  | "Monitor"
  | "Software Access"
  | "Office Supplies"
  | "Phone";

export type Urgency = "Low" | "Medium" | "High";

export type RequestStatus =
  | "Draft"
  | "Submitted"
  | "Awaiting Approval"
  | "In Fulfillment"
  | "Fulfilled"
  | "Rejected"
  | "Cancelled";

export interface Request {
  id: string;
  requesterId: string;
  itemType: ItemType;
  description: string;
  urgency: Urgency;
  estimatedCost: number;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export type ApprovalState = "Pending" | "Approved" | "Rejected";

export interface Approval {
  id: string;
  requestId: string;
  approverId: string;
  state: ApprovalState;
  comment: string | null;
  createdAt: string;
  decidedAt: string | null;
}

export type TaskState = "Open" | "In Progress" | "Closed Complete" | "Closed Incomplete";

export interface FulfillmentTask {
  id: string;
  requestId: string;
  assigneeId: string | null;
  state: TaskState;
  notes: string | null;
  createdAt: string;
  closedAt: string | null;
}

export type AuditAction =
  | "request.created"
  | "request.submitted"
  | "request.status_changed"
  | "approval.created"
  | "approval.approved"
  | "approval.rejected"
  | "task.created"
  | "task.closed";

export interface AuditEntry {
  id: string;
  action: AuditAction;
  actorId: string;
  recordType: "request" | "approval" | "task";
  recordId: string;
  details: string;
  createdAt: string;
}

export interface DomainState {
  users: User[];
  requests: Request[];
  approvals: Approval[];
  tasks: FulfillmentTask[];
  audit: AuditEntry[];
}
