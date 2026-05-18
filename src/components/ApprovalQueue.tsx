import { canViewApproval } from "../domain/permissions";
import { approveRequest, rejectRequest } from "../domain/workflow";
import { mutate } from "../domain/store";
import type { DomainState, User } from "../domain/types";

interface Props {
  state: DomainState;
  currentUser: User;
}

export const ApprovalQueue = ({ state, currentUser }: Props) => {
  const visible = state.approvals.filter((a) =>
    canViewApproval(currentUser, a, state),
  );

  if (visible.length === 0) {
    return (
      <p style={{ color: "#666" }} data-testid="approval-queue-empty">
        No approvals visible to this user.
      </p>
    );
  }

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }} data-testid="approval-queue">
      <thead>
        <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
          <th>Approval</th>
          <th>Request</th>
          <th>State</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {visible.map((a) => {
          const request = state.requests.find((r) => r.id === a.requestId);
          return (
            <tr key={a.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td>{a.id}</td>
              <td>
                {a.requestId} — {request?.itemType}
              </td>
              <td>{a.state}</td>
              <td>
                {a.state === "Pending" ? (
                  <>
                    <button
                      data-testid={`approve-${a.id}`}
                      onClick={() =>
                        mutate((draft) =>
                          approveRequest(draft, a.id, currentUser),
                        )
                      }
                    >
                      Approve
                    </button>{" "}
                    <button
                      data-testid={`reject-${a.id}`}
                      onClick={() =>
                        mutate((draft) =>
                          rejectRequest(draft, a.id, currentUser),
                        )
                      }
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <em>{a.state}</em>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
