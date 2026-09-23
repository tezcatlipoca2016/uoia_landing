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
  const nativeInsertBefore = Node.prototype.insertBefore;
  const nativeReplaceChild = Node.prototype.replaceChild;
  Node.prototype.removeChild = function removeChild<T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return nativeRemoveChild.call(this, child) as T;
  };
  Node.prototype.insertBefore = function insertBefore<T extends Node>(this: Node, newChild: T, referenceChild: Node | null): T {
    // A browser translator can remove or replace React's original reference node.
    // Appending preserves the intended content when only that external mutation occurred.
    if (referenceChild && referenceChild.parentNode !== this) return nativeInsertBefore.call(this, newChild, null) as T;
    return nativeInsertBefore.call(this, newChild, referenceChild) as T;
  };
  Node.prototype.replaceChild = function replaceChild<T extends Node>(this: Node, newChild: Node, oldChild: T): T {
    if (oldChild.parentNode !== this) return newChild as T;
    return nativeReplaceChild.call(this, newChild, oldChild) as T;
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
