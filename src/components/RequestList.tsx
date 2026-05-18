import { canViewRequest } from "../domain/permissions";
import type { DomainState, Request, User } from "../domain/types";

interface Props {
  state: DomainState;
  currentUser: User;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const statusColor: Record<Request["status"], string> = {
  Draft: "#888",
  Submitted: "#2563eb",
  "Awaiting Approval": "#d97706",
  "In Fulfillment": "#0891b2",
  Fulfilled: "#16a34a",
  Rejected: "#dc2626",
  Cancelled: "#6b7280",
};

export const RequestList = ({ state, currentUser, selectedId, onSelect }: Props) => {
  const visible = state.requests.filter((r) =>
    canViewRequest(currentUser, r, state),
  );

  if (visible.length === 0) {
    return <p style={{ color: "#666" }}>No requests visible to this user.</p>;
  }

  return (
    <table
      style={{ width: "100%", borderCollapse: "collapse" }}
      data-testid="request-list"
    >
      <thead>
        <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
          <th>ID</th>
          <th>Item</th>
          <th>Requester</th>
          <th>Urgency</th>
          <th>Cost</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {visible.map((r) => {
          const requester = state.users.find((u) => u.id === r.requesterId);
          const isSelected = r.id === selectedId;
          return (
            <tr
              key={r.id}
              onClick={() => onSelect(r.id)}
              data-testid={`request-row-${r.id}`}
              style={{
                cursor: "pointer",
                background: isSelected ? "#eef6ff" : undefined,
                borderBottom: "1px solid #f0f0f0",
              }}
            >
              <td>{r.id}</td>
              <td>{r.itemType}</td>
              <td>{requester?.name ?? r.requesterId}</td>
              <td>{r.urgency}</td>
              <td>${r.estimatedCost.toLocaleString()}</td>
              <td>
                <span
                  style={{
                    background: statusColor[r.status],
                    color: "white",
                    padding: "2px 8px",
                    borderRadius: 4,
                    fontSize: 12,
                  }}
                >
                  {r.status}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
