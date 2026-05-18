import { appendAudit } from "./audit";
import type {
  Approval,
  DomainState,
  FulfillmentTask,
  Request,
  User,
} from "./types";

let requestCounter = 1004;
let approvalCounter = 3000;
let taskCounter = 2001;

const nextRequestId = (): string => {
  requestCounter += 1;
  return `REQ-${requestCounter}`;
};

const nextApprovalId = (): string => {
  approvalCounter += 1;
  return `APR-${approvalCounter}`;
};

const nextTaskId = (): string => {
  taskCounter += 1;
  return `TASK-${taskCounter}`;
};

const findUser = (state: DomainState, id: string): User | undefined =>
  state.users.find((u) => u.id === id);

const findRequest = (state: DomainState, id: string): Request | undefined =>
  state.requests.find((r) => r.id === id);

export const requiresApproval = (request: Request): boolean => {
  return request.urgency === "High";
};

export const createRequest = (
  state: DomainState,
  input: {
    requesterId: string;
    itemType: Request["itemType"];
    description: string;
    urgency: Request["urgency"];
    estimatedCost: number;
  },
): Request => {
  const now = new Date().toISOString();
  const request: Request = {
    id: nextRequestId(),
    requesterId: input.requesterId,
    itemType: input.itemType,
    description: input.description,
    urgency: input.urgency,
    estimatedCost: input.estimatedCost,
    status: "Draft",
    createdAt: now,
    updatedAt: now,
  };
  state.requests.push(request);
  appendAudit(state, {
    action: "request.created",
    actorId: input.requesterId,
    recordType: "request",
    recordId: request.id,
    details: `Request created (${request.itemType})`,
  });
  return request;
};

export const submitRequest = (
  state: DomainState,
  requestId: string,
  actor: User,
): Request => {
  const request = findRequest(state, requestId);
  if (!request) throw new Error(`Request not found: ${requestId}`);

  request.status = "Submitted";
  request.updatedAt = new Date().toISOString();
  appendAudit(state, {
    action: "request.submitted",
    actorId: actor.id,
    recordType: "request",
    recordId: request.id,
    details: "Request submitted",
  });

  return request;
};

export const createApproval = (
  state: DomainState,
  requestId: string,
  approverId: string,
): Approval => {
  const approval: Approval = {
    id: nextApprovalId(),
    requestId,
    approverId,
    state: "Pending",
    comment: null,
    createdAt: new Date().toISOString(),
    decidedAt: null,
  };
  state.approvals.push(approval);
  appendAudit(state, {
    action: "approval.created",
    actorId: approverId,
    recordType: "approval",
    recordId: approval.id,
    details: `Approval created for ${requestId}`,
  });
  return approval;
};

export const approveRequest = (
  state: DomainState,
  approvalId: string,
  actor: User,
  comment?: string,
): Approval => {
  const approval = state.approvals.find((a) => a.id === approvalId);
  if (!approval) throw new Error(`Approval not found: ${approvalId}`);
  if (approval.state !== "Pending") {
    throw new Error(`Approval already decided: ${approval.state}`);
  }
  approval.state = "Approved";
  approval.comment = comment ?? null;
  approval.decidedAt = new Date().toISOString();

  const request = findRequest(state, approval.requestId);
  if (request) {
    createFulfillmentTask(state, request.id);
    request.status = "In Fulfillment";
    request.updatedAt = new Date().toISOString();
    appendAudit(state, {
      action: "request.status_changed",
      actorId: actor.id,
      recordType: "request",
      recordId: request.id,
      details: "Status changed to In Fulfillment",
    });
  }
  appendAudit(state, {
    action: "approval.approved",
    actorId: actor.id,
    recordType: "approval",
    recordId: approval.id,
    details: "Approval approved",
  });
  return approval;
};

export const rejectRequest = (
  state: DomainState,
  approvalId: string,
  actor: User,
  comment?: string,
): Approval => {
  const approval = state.approvals.find((a) => a.id === approvalId);
  if (!approval) throw new Error(`Approval not found: ${approvalId}`);
  if (approval.state !== "Pending") {
    throw new Error(`Approval already decided: ${approval.state}`);
  }
  approval.state = "Rejected";
  approval.comment = comment ?? null;
  approval.decidedAt = new Date().toISOString();

  const request = findRequest(state, approval.requestId);
  if (request) {
    request.status = "Rejected";
    request.updatedAt = new Date().toISOString();
    appendAudit(state, {
      action: "request.status_changed",
      actorId: actor.id,
      recordType: "request",
      recordId: request.id,
      details: "Status changed to Rejected",
    });
  }
  appendAudit(state, {
    action: "approval.rejected",
    actorId: actor.id,
    recordType: "approval",
    recordId: approval.id,
    details: "Approval rejected",
  });
  return approval;
};

export const createFulfillmentTask = (
  state: DomainState,
  requestId: string,
): FulfillmentTask => {
  const task: FulfillmentTask = {
    id: nextTaskId(),
    requestId,
    assigneeId: null,
    state: "Open",
    notes: null,
    createdAt: new Date().toISOString(),
    closedAt: null,
  };
  state.tasks.push(task);
  appendAudit(state, {
    action: "task.created",
    actorId: "system",
    recordType: "task",
    recordId: task.id,
    details: `Task created for ${requestId}`,
  });
  return task;
};

export const closeFulfillmentTask = (
  state: DomainState,
  taskId: string,
  actor: User,
  notes?: string,
): FulfillmentTask => {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error(`Task not found: ${taskId}`);
  task.state = "Closed Complete";
  task.notes = notes ?? null;
  task.closedAt = new Date().toISOString();
  appendAudit(state, {
    action: "task.closed",
    actorId: actor.id,
    recordType: "task",
    recordId: task.id,
    details: "Task closed",
  });
  return task;
};

export const helpers = {
  findUser,
  findRequest,
};
