import { useState } from "react";
import { useDomainState, resetState } from "./domain/store";
import { RoleSwitcher } from "./components/RoleSwitcher";
import { RequestList } from "./components/RequestList";
import { RequestDetail } from "./components/RequestDetail";
import { CreateRequestForm } from "./components/CreateRequestForm";
import { ApprovalQueue } from "./components/ApprovalQueue";
import { FulfillmentQueue } from "./components/FulfillmentQueue";

type Tab = "requests" | "approvals" | "fulfillment";

export const App = () => {
  const state = useDomainState();
  const [currentUserId, setCurrentUserId] = useState(state.users[0]!.id);
  const [tab, setTab] = useState<Tab>("requests");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    state.requests[0]?.id ?? null,
  );

  const currentUser = state.users.find((u) => u.id === currentUserId)!;

  return (
    <div
      style={{
        fontFamily: "system-ui, sans-serif",
        padding: 20,
        maxWidth: 1200,
        margin: "0 auto",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #ddd",
          paddingBottom: 12,
          marginBottom: 16,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 20 }}>Internal Request Portal</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <RoleSwitcher
            users={state.users}
            currentUserId={currentUserId}
            onChange={setCurrentUserId}
          />
          <button onClick={resetState} data-testid="reset">
            Reset data
          </button>
        </div>
      </header>

      <nav style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["requests", "approvals", "fulfillment"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            data-testid={`tab-${t}`}
            style={{
              fontWeight: tab === t ? 700 : 400,
              background: tab === t ? "#eef6ff" : undefined,
            }}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === "requests" && (
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
          <div>
            <RequestList
              state={state}
              currentUser={currentUser}
              selectedId={selectedRequestId}
              onSelect={setSelectedRequestId}
            />
            <hr style={{ margin: "20px 0" }} />
            <CreateRequestForm
              currentUser={currentUser}
              onCreated={setSelectedRequestId}
            />
          </div>
          <aside
            style={{
              border: "1px solid #eee",
              padding: 12,
              borderRadius: 6,
            }}
          >
            <RequestDetail
              state={state}
              currentUser={currentUser}
              requestId={selectedRequestId}
            />
          </aside>
        </div>
      )}

      {tab === "approvals" && (
        <ApprovalQueue state={state} currentUser={currentUser} />
      )}
      {tab === "fulfillment" && (
        <FulfillmentQueue state={state} currentUser={currentUser} />
      )}
    </div>
  );
};
