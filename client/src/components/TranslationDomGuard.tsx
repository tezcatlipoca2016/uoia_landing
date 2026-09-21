import { useEffect } from "react";

const GUARD_KEY = "__uoiaTranslationRemoveChildGuard__";

type GuardedWindow = Window & {
  [GUARD_KEY]?: boolean;
};

/**
 * Browser translators can wrap or move text nodes after React has rendered them.
 * React then correctly tries to remove its original node, but the browser throws
 * because the translator has already moved it. This guard only bypasses that
 * externally-mutated case; normal DOM removals still use the native method.
 */
function installTranslationDomGuard() {
  if (typeof window === "undefined") return;

  const guardedWindow = window as GuardedWindow;
  if (guardedWindow[GUARD_KEY]) return;

  const nativeRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function removeChild<T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return nativeRemoveChild.call(this, child) as T;
  };

  guardedWindow[GUARD_KEY] = true;
}

installTranslationDomGuard();

export default function TranslationDomGuard() {
  useEffect(() => {
    installTranslationDomGuard();
  }, []);

  return null;
}
