import { canCloseTask } from "../domain/permissions";
import { closeFulfillmentTask } from "../domain/workflow";
import { mutate } from "../domain/store";
import type { DomainState, User } from "../domain/types";

interface Props {
  state: DomainState;
  currentUser: User;
}

export const FulfillmentQueue = ({ state, currentUser }: Props) => {
  const openTasks = state.tasks.filter(
    (t) => t.state === "Open" || t.state === "In Progress",
  );

  if (openTasks.length === 0) {
    return (
      <p style={{ color: "#666" }} data-testid="fulfillment-queue-empty">
        No open fulfillment tasks.
      </p>
    );
  }

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }} data-testid="fulfillment-queue">
      <thead>
        <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
          <th>Task</th>
          <th>Request</th>
          <th>State</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {openTasks.map((t) => {
          const request = state.requests.find((r) => r.id === t.requestId);
          const canClose = canCloseTask(currentUser, t, state);
          return (
            <tr key={t.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td>{t.id}</td>
              <td>
                {t.requestId} — {request?.itemType}
              </td>
              <td>{t.state}</td>
              <td>
                <button
                  disabled={!canClose}
                  data-testid={`close-task-${t.id}`}
                  onClick={() =>
                    mutate((draft) =>
                      closeFulfillmentTask(draft, t.id, currentUser),
                    )
                  }
                >
                  Close
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
