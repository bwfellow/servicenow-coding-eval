# Internal Request Portal — Live Coding Eval

A small in-house request portal modeled after a ServiceNow-style platform.
Employees submit equipment / access requests, managers approve, IT closes
fulfillment tasks. The candidate works in an **existing** codebase — extend
the domain layer, fix two bugs, and add tests.

## Stack

- Vite + React + TypeScript
- Vitest for tests
- All state lives in-memory (`src/domain/store.ts`); a "Reset data" button
  reseeds the world.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # one-shot test run
npm run test:watch
```

## What is in the box

```
src/
  domain/
    types.ts            # Request, Approval, FulfillmentTask, User, AuditEntry
    seedData.ts         # users, requests, tasks, audit
    store.ts            # tiny pub/sub state container + useDomainState hook
    workflow.ts         # business rules (extend these)
    permissions.ts      # role-based visibility (extend these)
    audit.ts            # append-only audit log helper
  components/
    RoleSwitcher.tsx    # impersonate any seeded user
    RequestList.tsx     # request table, filtered by canViewRequest
    RequestDetail.tsx   # form view + related approvals/tasks/activity
    CreateRequestForm.tsx
    ApprovalQueue.tsx   # manager view, approve/reject
    FulfillmentQueue.tsx# IT view, close tasks
  tests/
    workflow.test.ts    # vitest suite — most assertions fail today (by design)
  App.tsx
  main.tsx
```

## ServiceNow ↔ this app

| ServiceNow concept            | Where to find it here                  |
|-------------------------------|----------------------------------------|
| Tables / records              | `domain/types.ts`, `domain/seedData.ts`|
| Business Rules / Script Inc.  | `domain/workflow.ts`                   |
| Client Scripts / UI Policies  | Component-level state in `components/` |
| Flow Designer                 | `submitRequest`, `approveRequest`, …   |
| ACLs / roles                  | `domain/permissions.ts`                |
| Impersonation                 | `RoleSwitcher`                         |
| Catalog Task                  | `FulfillmentTask`                      |
| Approval record               | `Approval`                             |
| ATF tests                     | `src/tests/workflow.test.ts`           |
| Activity stream               | `AuditEntry[]` in state                |

## The change request

You are joining the team that owns this portal. The MVP shipped, but the
automation around new requests is incomplete and parts of role-based
visibility are wrong. Please implement the following:

1. **Approval rule.** When a request is submitted, decide whether approval
   is required. Approval is required if **any** of:
     - `urgency === "High"`
     - `itemType === "Laptop"`
     - `itemType === "Software Access"`
     - `estimatedCost > 1000`

2. **Submit workflow.** In `submitRequest`:
     - If approval is required: create an `Approval` assigned to the
       requester's manager and set the request status to `"Awaiting Approval"`.
     - If not: create a `FulfillmentTask` and set the request status to
       `"In Fulfillment"`.
     - Add appropriate audit entries.

3. **Close-task workflow.** When `closeFulfillmentTask` runs, the parent
   request should transition to `"Fulfilled"`. Today it doesn't.

4. **Visibility rules.**
     - `canViewRequest`: admin sees all; the requester sees their own;
       the requester's manager sees it; IT fulfillers see requests that are
       `"In Fulfillment"` or `"Fulfilled"`; everyone else: no.
     - `canViewApproval`: only the assigned approver (and admins) can see
       the approval.
     - `canCloseTask`: only `it_fulfiller` and `admin` can close.

5. **Tests.** Update / add Vitest tests in `src/tests/workflow.test.ts`.
   The suite is already written against the *expected* behavior — most of
   it will be red on first run. Make it green. Add at least one new test
   for an edge case you noticed.

## How we'll evaluate

- Did you find the right extension points instead of duplicating logic in
  the UI?
- Did you preserve the existing data-model conventions and audit trail?
- Did you handle role visibility consistently across list, detail, queue?
- Are the workflow transitions safe (e.g., can't approve twice)?
- Are the tests meaningful, not just structural?

## Things we intentionally did **not** build

- Persistence (localStorage / DB).
- Authentication — `RoleSwitcher` is the impersonation device.
- Styling beyond inline CSS.
- Routing — everything is a tab.
- Form validation beyond `required`.

If you want to lightly add any of these, mention it; we'd rather you spend
the time on the domain layer.
