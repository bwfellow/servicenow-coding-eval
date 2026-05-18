import type {
  Approval,
  DomainState,
  FulfillmentTask,
  Request,
  Role,
  User,
} from "./types";

export const hasRole = (user: User, role: Role): boolean =>
  user.roles.includes(role);

export const canViewRequest = (
  _user: User,
  _request: Request,
  _state: DomainState,
): boolean => {
  return true;
};

export const canViewApproval = (
  user: User,
  _approval: Approval,
  _state: DomainState,
): boolean => {
  if (hasRole(user, "admin")) return true;
  return false;
};

export const canCloseTask = (
  _user: User,
  _task: FulfillmentTask,
  _state: DomainState,
): boolean => {
  return true;
};
