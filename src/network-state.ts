import { useSyncExternalStore } from "react";

export type BorealisWorldState = { vpnConnected: boolean };
let state: BorealisWorldState = { vpnConnected: true };
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;

export const setAuroraVpnConnected = (vpnConnected: boolean) => {
  state = { vpnConnected };
  listeners.forEach(listener => listener());
};

export const getBorealisWorldState = () => state;
export const subscribeToBorealisWorld = subscribe;
export const useBorealisWorldState = () => useSyncExternalStore(subscribe, snapshot, snapshot);
export const useAuroraVpn = () => {
  const world = useBorealisWorldState();
  return { connected: world.vpnConnected, vpnConnected: world.vpnConnected };
};
