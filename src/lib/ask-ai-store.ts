type Listener = () => void;

export type AskAiSourceRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

let open = false;
let value = "";
let sourceRect: AskAiSourceRect | null = null;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) listener();
}

export const askAiStore = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getOpen(): boolean {
    return open;
  },
  getValue(): string {
    return value;
  },
  getSourceRect(): AskAiSourceRect | null {
    return sourceRect;
  },
  openFrom(element: HTMLElement): void {
    const rect = element.getBoundingClientRect();
    sourceRect = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    };
    if (!open) {
      open = true;
      emit();
      return;
    }
    emit();
  },
  setOpen(next: boolean): void {
    if (open === next) return;
    open = next;
    if (!next) sourceRect = null;
    emit();
  },
  setValue(next: string): void {
    if (value === next) return;
    value = next;
    emit();
  },
};
