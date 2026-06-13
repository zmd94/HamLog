import { useEffect, useRef } from "react";

interface ModalInstance {
  id: string;
  close: () => void;
}

if (!(window as any).__registeredModals) {
  (window as any).__registeredModals = [] as ModalInstance[];
}

export const registerModal = (id: string, closeFn: () => void) => {
  const list = (window as any).__registeredModals || [];
  if (!list.some((m: any) => m.id === id)) {
    list.push({ id, close: closeFn });
  }
  (window as any).__registeredModals = list;
  
  // Dispatch simple custom event to notify parent App of changes
  window.dispatchEvent(new CustomEvent("modalRegistryChange", { detail: { count: list.length } }));
};

export const unregisterModal = (id: string) => {
  const list = (window as any).__registeredModals || [];
  const updated = list.filter((m: any) => m.id !== id);
  (window as any).__registeredModals = updated;
  
  window.dispatchEvent(new CustomEvent("modalRegistryChange", { detail: { count: updated.length } }));
};

export const hasAnyOpenModal = () => {
  return ((window as any).__registeredModals || []).length > 0;
};

export const closeAllModals = () => {
  const list = [...((window as any).__registeredModals || [])];
  // Close them in reverse order (LIFO - last in, first out)
  for (let i = list.length - 1; i >= 0; i--) {
    try {
      list[i].close();
    } catch (e) {
      console.warn("Failed to close modal:", e);
    }
  }
};

/**
 * React Hook to easily integrate any modal component with the central registry
 */
export function useModalRegistration(isOpen: boolean, onClose: () => void, id: string) {
  const wasRegistered = useRef(false);

  useEffect(() => {
    if (isOpen) {
      registerModal(id, onClose);
      wasRegistered.current = true;
    } else if (wasRegistered.current) {
      unregisterModal(id);
      wasRegistered.current = false;
    }
    return () => {
      if (wasRegistered.current) {
        unregisterModal(id);
        wasRegistered.current = false;
      }
    };
  }, [isOpen, onClose, id]);
}
