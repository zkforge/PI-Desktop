import { create } from "zustand";

export type SessionInfoCardId = "context" | "environment" | "usage";

type SessionInfoState = {
  open: boolean;
  order: SessionInfoCardId[];
  toggle: () => void;
  move: (source: SessionInfoCardId, target: SessionInfoCardId) => void;
};

export const useSessionInfo = create<SessionInfoState>((set) => ({
  open: false,
  order: ["context", "environment", "usage"],
  toggle: () => set(state => ({ open: !state.open })),
  move: (source, target) => set(state => {
    const order = state.order.filter(id => id !== source);
    order.splice(state.order.indexOf(target), 0, source);
    return { order };
  }),
}));
