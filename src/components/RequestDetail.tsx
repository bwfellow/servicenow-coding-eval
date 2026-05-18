import { canViewRequest } from "../domain/permissions";
import type { DomainState, User } from "../domain/types";

interface Props {
  state: DomainState;
  currentUser: User;
  requestId: string | null;
}

export const RequestDetail = ({ state, currentUser, requestId }: Props) => {
  if (!requestId) {
    return <p style={{ color: "#666" }}>Select a request to see details.</p>;
  }

  const request = state.requests.find((r) => r.id === requestId);
  if (!request) return <p>Request not found.</p>;

  if (!canViewRequest(currentUser, request, state)) {
    return (
      <p data-testid="request-detail-forbidden" style={{ color: "#a00" }}>
        You do not have access to this request.
      </p>
    );
  }

  const requester = state.users.find((u) => u.id === request.requesterId);
  const relatedApprovals = state.approvals.filter(
    (a) => a.requestId === request.id,
  );
  const relatedTasks = state.tasks.filter((t) => t.requestId === request.id);
  const relatedAudit = state.audit.filter(
    (a) => a.recordType === "request" && a.recordId === request.id,
  );

  return (
    <div data-testid={`request-detail-${request.id}`}>
      <h3 style={{ marginTop: 0 }}>
        {request.id} — {request.itemType}
      </h3>
      <dl style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 4 }}>
        <dt>Requester</dt>
        <dd>{requester?.name ?? request.requesterId}</dd>
        <dt>Urgency</dt>
        <dd>{request.urgency}</dd>
        <dt>Estimated cost</dt>
        <dd>${request.estimatedCost.toLocaleString()}</dd>
        <dt>Status</dt>
        <dd data-testid="request-status">{request.status}</dd>
        <dt>Description</dt>
        <dd>{request.description || <em>(none)</em>}</dd>
      </dl>

      <h4>Approvals</h4>
      {relatedApprovals.length === 0 ? (
        <p style={{ color: "#666" }}>No approval records.</p>
      ) : (
        <ul>
          {relatedApprovals.map((a) => {
            const approver = state.users.find((u) => u.id === a.approverId);
            return (
              <li key={a.id}>
                {a.id} → {approver?.name ?? a.approverId} — {a.state}
              </li>
            );
          })}
        </ul>
      )}

      <h4>Fulfillment tasks</h4>
      {relatedTasks.length === 0 ? (
        <p style={{ color: "#666" }}>No tasks.</p>
      ) : (
        <ul>
          {relatedTasks.map((t) => (
            <li key={t.id}>
              {t.id} — {t.state}
            </li>
          ))}
        </ul>
      )}

      <h4>Activity</h4>
      <ul>
        {relatedAudit.map((a) => (
          <li key={a.id}>
            <code>{a.createdAt}</code> — {a.details}
          </li>
        ))}
      </ul>
    </div>
  );
};
