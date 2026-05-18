import { useSyncExternalStore } from "react";
import { seedState } from "./seedData";
import type { DomainState } from "./types";

type Listener = () => void;

let state: DomainState = seedState();
const listeners = new Set<Listener>();

const emit = (): void => {
  for (const l of listeners) l();
};

export const getState = (): DomainState => state;

export const mutate = (fn: (draft: DomainState) => void): void => {
  fn(state);
  // shallow re-ref so React notices
  state = { ...state };
  emit();
};

export const resetState = (): void => {
  state = seedState();
  emit();
};

const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useDomainState = (): DomainState =>
  useSyncExternalStore(subscribe, getState, getState);
