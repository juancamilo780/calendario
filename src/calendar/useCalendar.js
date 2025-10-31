// src/calendar/useCalendar.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const toDate = (v) => (v instanceof Date ? v : new Date(v));

export const useCalendar = create(
  persist(
    (set, get) => ({
      events: [],
      activeEvent: null,

      setActive: (ev) => set({ activeEvent: ev }),
      clearActive: () => set({ activeEvent: null }),

      /**
       * Crea o actualiza un evento.
       * @param {Object} ev - Evento parcial o completo (si trae id, actualiza).
       * @param {Object} owner - Usuario dueño { uid, name }.
       * @param {('MPME'|'PT')} calendarKey - Clave de calendario actual.
       */
      upsert: (ev, owner, calendarKey) => {
        const events = get().events.slice();

        const payload = {
          ...ev,
          // Fechas seguras
          start: toDate(ev.start),
          end: toDate(ev.end),
          // Calendario por defecto
          calendar: ev.calendar || calendarKey || 'MPME',
          // Dueño del evento
          user: ev.user || { uid: owner.uid, name: owner.name },
        };

        if (ev?.id) {
          const idx = events.findIndex((e) => e.id === ev.id);
          if (idx >= 0) events[idx] = { ...events[idx], ...payload };
        } else {
          const id = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
          events.push({ ...payload, id });
        }

        set({ events });
      },

      /**
       * Elimina evento por id.
       */
      remove: (id) => set({ events: get().events.filter((e) => e.id !== id) }),

      /**
       * (Opcional) Mover evento/ajustar horario rápidamente.
       */
      moveEvent: (id, start, end) => {
        const events = get().events.map((e) => (e.id === id ? { ...e, start: toDate(start), end: toDate(end) } : e));
        set({ events });
      },
    }),
    {
      name: 'calendar-store', // key en localStorage
      // Persistimos solo lo necesario
      partialize: (state) => ({ events: state.events }),
    }
  )
);
