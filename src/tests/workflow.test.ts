import { describe, expect, it, beforeEach } from "vitest";
import { seedState } from "../domain/seedData";
import {
  approveRequest,
  closeFulfillmentTask,
  createApproval,
  createFulfillmentTask,
  createRequest,
  rejectRequest,
  requiresApproval,
  submitRequest,
} from "../domain/workflow";
import {
  canCloseTask,
  canViewApproval,
  canViewRequest,
} from "../domain/permissions";
import type { DomainState, User } from "../domain/types";

let state: DomainState;

const userById = (id: string): User => {
  const u = state.users.find((x) => x.id === id);
  if (!u) throw new Error(`No user ${id}`);
  return u;
};

beforeEach(() => {
  state = seedState();
});

describe("requiresApproval", () => {
  it("requires approval for High urgency", () => {
    const r = createRequest(state, {
      requesterId: "u-emp-1",
      itemType: "Office Supplies",
      description: "x",
      urgency: "High",
      estimatedCost: 10,
    });
    expect(requiresApproval(r)).toBe(true);
  });

  it("requires approval for Laptop", () => {
    const r = createRequest(state, {
      requesterId: "u-emp-1",
      itemType: "Laptop",
      description: "x",
      urgency: "Low",
      estimatedCost: 10,
    });
    expect(requiresApproval(r)).toBe(true);
  });

  it("requires approval for Software Access", () => {
    const r = createRequest(state, {
      requesterId: "u-emp-1",
      itemType: "Software Access",
      description: "x",
      urgency: "Low",
      estimatedCost: 0,
    });
    expect(requiresApproval(r)).toBe(true);
  });

  it("requires approval when cost > 1000", () => {
    const r = createRequest(state, {
      requesterId: "u-emp-1",
      itemType: "Monitor",
      description: "x",
      urgency: "Low",
      estimatedCost: 1500,
    });
    expect(requiresApproval(r)).toBe(true);
  });

  it("does NOT require approval for cheap, low-urgency office supplies", () => {
    const r = createRequest(state, {
      requesterId: "u-emp-1",
      itemType: "Office Supplies",
      description: "x",
      urgency: "Low",
      estimatedCost: 50,
    });
    expect(requiresApproval(r)).toBe(false);
  });
});

describe("submitRequest", () => {
  it("when approval is needed: creates an approval to the requester's manager and sets status Awaiting Approval", () => {
    const requester = userById("u-emp-1"); // manager = u-mgr-1
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Laptop",
      description: "x",
      urgency: "Medium",
      estimatedCost: 1500,
    });
    submitRequest(state, r.id, requester);

    expect(r.status).toBe("Awaiting Approval");
    const approval = state.approvals.find((a) => a.requestId === r.id);
    expect(approval).toBeDefined();
    expect(approval?.approverId).toBe(requester.managerId);
    expect(approval?.state).toBe("Pending");
  });

  it("when approval is NOT needed: creates a fulfillment task and sets status In Fulfillment", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Office Supplies",
      description: "x",
      urgency: "Low",
      estimatedCost: 25,
    });
    submitRequest(state, r.id, requester);

    expect(r.status).toBe("In Fulfillment");
    const task = state.tasks.find((t) => t.requestId === r.id);
    expect(task).toBeDefined();
  });
});

describe("approveRequest", () => {
  it("transitions request to In Fulfillment and creates a task", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Laptop",
      description: "x",
      urgency: "Medium",
      estimatedCost: 1500,
    });
    const approval = createApproval(state, r.id, requester.managerId!);
    r.status = "Awaiting Approval";

    approveRequest(state, approval.id, userById(requester.managerId!));

    expect(approval.state).toBe("Approved");
    expect(r.status).toBe("In Fulfillment");
    expect(state.tasks.some((t) => t.requestId === r.id)).toBe(true);
  });

  it("does not allow approving an already-decided approval", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Laptop",
      description: "x",
      urgency: "Medium",
      estimatedCost: 1500,
    });
    const approval = createApproval(state, r.id, requester.managerId!);
    approveRequest(state, approval.id, userById(requester.managerId!));
    expect(() =>
      approveRequest(state, approval.id, userById(requester.managerId!)),
    ).toThrow();
  });
});

describe("rejectRequest", () => {
  it("transitions request to Rejected", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Laptop",
      description: "x",
      urgency: "Medium",
      estimatedCost: 1500,
    });
    const approval = createApproval(state, r.id, requester.managerId!);
    r.status = "Awaiting Approval";

    rejectRequest(state, approval.id, userById(requester.managerId!), "no budget");

    expect(approval.state).toBe("Rejected");
    expect(r.status).toBe("Rejected");
  });
});

describe("closeFulfillmentTask", () => {
  it("closes the task and marks the parent request Fulfilled", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Monitor",
      description: "x",
      urgency: "Low",
      estimatedCost: 200,
    });
    const task = createFulfillmentTask(state, r.id);
    r.status = "In Fulfillment";

    closeFulfillmentTask(state, task.id, userById("u-it-1"));

    expect(task.state).toBe("Closed Complete");
    expect(r.status).toBe("Fulfilled");
  });
});

describe("permissions", () => {
  it("canViewRequest: requester can view their own", () => {
    const requester = userById("u-emp-1");
    const r = state.requests.find((x) => x.requesterId === requester.id)!;
    expect(canViewRequest(requester, r, state)).toBe(true);
  });

  it("canViewRequest: a peer (no role, not manager) cannot view another employee's request", () => {
    const peer = userById("u-emp-2");
    const otherReq = state.requests.find((x) => x.requesterId === "u-emp-1")!;
    expect(canViewRequest(peer, otherReq, state)).toBe(false);
  });

  it("canViewApproval: only the assigned approver (or admin) can see it", () => {
    const requester = userById("u-emp-1");
    const r = createRequest(state, {
      requesterId: requester.id,
      itemType: "Laptop",
      description: "x",
      urgency: "Medium",
      estimatedCost: 1500,
    });
    const approval = createApproval(state, r.id, requester.managerId!);
    expect(canViewApproval(userById(requester.managerId!), approval, state)).toBe(true);
    expect(canViewApproval(userById("u-emp-2"), approval, state)).toBe(false);
    expect(canViewApproval(userById("u-admin-1"), approval, state)).toBe(true);
  });

  it("canCloseTask: only IT fulfillers and admins can close", () => {
    const r = state.requests[0]!;
    const task = createFulfillmentTask(state, r.id);
    expect(canCloseTask(userById("u-it-1"), task, state)).toBe(true);
    expect(canCloseTask(userById("u-admin-1"), task, state)).toBe(true);
    expect(canCloseTask(userById("u-emp-1"), task, state)).toBe(false);
  });
});
