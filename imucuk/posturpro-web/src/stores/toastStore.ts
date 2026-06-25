'use client';

import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'warn' | 'error';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  durationMs: number;
}

type ToastInput = Omit<Toast, 'id' | 'durationMs'> & { durationMs?: number };

interface ToastState {
  toasts: Toast[];
  push: (toast: ToastInput) => string;
  dismiss: (id: string) => void;
}

export const useToasts = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const toast: Toast = { durationMs: 3200, ...t, id };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => get().dismiss(id), toast.durationMs);
    return id;
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  info: (title: string, description?: string) =>
    useToasts.getState().push({ title, description, tone: 'info' }),
  success: (title: string, description?: string) =>
    useToasts.getState().push({ title, description, tone: 'success' }),
  warn: (title: string, description?: string) =>
    useToasts.getState().push({ title, description, tone: 'warn' }),
  error: (title: string, description?: string) =>
    useToasts.getState().push({ title, description, tone: 'error' }),
};
