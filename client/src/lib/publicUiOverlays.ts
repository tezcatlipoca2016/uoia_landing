import { useEffect, useState, useSyncExternalStore } from "react";

export type PublicOverlay = "navigation" | "chat";
let current: { owner: PublicOverlay; close: () => void } | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

/** User-opened public surfaces share one slot; opening another closes the old one. */
export function claimPublicOverlay(owner: PublicOverlay, close: () => void) {
  const previous = current;
  current = { owner, close };
  if (previous?.owner !== owner) previous?.close();
  notify();
}

export function releasePublicOverlay(owner: PublicOverlay) {
  if (current?.owner !== owner) return;
  current = null;
  notify();
}

export const getPublicOverlay = () => current?.owner ?? null;
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function usePublicOverlay() {
  return useSyncExternalStore(subscribe, getPublicOverlay, () => null);
}

export function hasPublicBlockingDialog(root: Pick<Document, "querySelector">) {
  return Boolean(root.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], dialog[open], [aria-modal="true"]'));
}

/** Observe existing Radix/native dialogs without changing their independent owners. */
export function usePublicDialogOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () => setOpen(hasPublicBlockingDialog(document));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-state", "open", "aria-modal", "role"] });
    return () => observer.disconnect();
  }, []);
  return open;
}
