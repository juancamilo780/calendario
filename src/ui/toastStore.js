import { create } from 'zustand';

export const useToast = create((set) => ({
  items: [],
  show: (text, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    const item = { id, text, duration: opts.duration ?? 2500 };
    set((s) => ({ items: [...s.items, item] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((t) => t.id !== id) })), item.duration);
  },
  clear: () => set({ items: [] }),
}));
