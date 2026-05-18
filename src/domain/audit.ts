import type { AuditAction, AuditEntry, DomainState } from "./types";

let counter = 1000;

const nextId = (): string => {
  counter += 1;
  return `AUD-${counter}`;
};

export const appendAudit = (
  state: DomainState,
  entry: {
    action: AuditAction;
    actorId: string;
    recordType: AuditEntry["recordType"];
    recordId: string;
    details: string;
  },
): AuditEntry => {
  const audit: AuditEntry = {
    id: nextId(),
    createdAt: new Date().toISOString(),
    ...entry,
  };
  state.audit.push(audit);
  return audit;
};
