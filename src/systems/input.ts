export interface InputCallbacks {
  onTap: () => void;
}

export class InputSystem {
  private handlers: (() => void)[] = [];

  constructor(element: HTMLElement, callbacks: InputCallbacks) {
    const isOverlayBlocking = (e: PointerEvent): boolean => {
      const target = e.target as HTMLElement;
      if (!target || target === element) return false;
      let el: HTMLElement | null = target;
      while (el && el !== element) {
        const z = parseInt(el.style.zIndex || '0', 10);
        if (z >= 100) return true;
        el = el.parentElement;
      }
      return false;
    };

    const handler = (e: PointerEvent) => {
      e.preventDefault();
      if (isOverlayBlocking(e)) return;
      callbacks.onTap();
    };

    element.addEventListener('pointerdown', handler, { passive: false });
    this.handlers.push(() => element.removeEventListener('pointerdown', handler));
  }

  dispose(): void {
    this.handlers.forEach(fn => fn());
    this.handlers.length = 0;
  }
}
