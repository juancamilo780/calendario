import { useState } from 'react';
import { Calendar } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import CalendarEvent from '../components/CalendarEvent';
import FabAdd from '../components/FabAdd';
import Modal from '../components/Modal';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { useToast } from '../ui/toastStore';

import { localizer } from '../helpers/calendarLocalizer';
import { getMessagesES } from '../helpers/getMessages';
import { canCreate, canDeleteEvent, canEditEvent } from '../helpers/permissions';

import { useAuth } from '../auth/useAuth';
import { useCalendar } from '../calendar/useCalendar';

export default function CalendarPage() {
  const { user } = useAuth();
  const { events, activeEvent, setActive, clearActive, upsert, remove } = useCalendar();
  const { show } = useToast();

  // Tabs de calendario: MP+ME y PT (persisten)
  const defaultCal = user?.role === 'bodega_pt' ? 'PT' : 'MPME';
  const [activeCal, setActiveCal] = useState(localStorage.getItem('activeCal') || defaultCal);

  const [lastView, setLastView] = useState(localStorage.getItem('lastView') || 'week');
  const [open, setOpen] = useState(false);

  // Asegura Date y filtra por calendario activo
  const safeEvents = events
    .filter((e) => (e.calendar || 'MPME') === activeCal)
    .map((e) => ({
      ...e,
      start: e.start instanceof Date ? e.start : new Date(e.start),
      end: e.end instanceof Date ? e.end : new Date(e.end),
    }));

  // Formatos 12 h para react-big-calendar
  const formats = {
    timeGutterFormat: (date, culture, loc) => loc.format(date, 'hh:mm a', culture),
    eventTimeRangeFormat: ({ start, end }, culture, loc) =>
      `${loc.format(start, 'hh:mm a', culture)} – ${loc.format(end, 'hh:mm a', culture)}`,
    agendaTimeRangeFormat: ({ start, end }, culture, loc) =>
      `${loc.format(start, 'hh:mm a', culture)} – ${loc.format(end, 'hh:mm a', culture)}`,
  };

  // Colores: propias = verde menta, otras = naranja claro
  const eventStyleGetter = (event) => {
    const isOwner = event?.user?.uid === user?.uid;
    const bg = isOwner ? '#A7F3D0' : '#FED7AA';
    const brd = isOwner ? '#34D399' : '#FDBA74';
    const style = {
      backgroundColor: bg,
      border: `1px solid ${brd}`,
      borderRadius: '8px',
      color: '#0F172A',
      padding: '2px 6px',
      opacity: 1,
    };
    return { style };
  };

  // Crear (doble click)
  const onDoubleClick = () => {
    if (!canCreate(user)) return;
    setActive(null); // ← clave para modo creación
    setOpen(true);
  };

  // Ver detalle SIEMPRE (edita según permisos)
  const onSelectEvent = (ev) => {
    setActive(ev);
    setOpen(true);
  };

  // Helper: ¿[start,end) se superpone con [aStart,aEnd)? (bordes iguales no chocan)
  const overlaps = (start, end, aStart, aEnd) => start < aEnd && end > aStart;

  // Helpers WhatsApp (opción ligera)
  const toE164Co = (raw) => {
    const digits = ('' + raw).replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('57')) return digits;
    if (digits.length === 10) return '57' + digits;
    if (digits.startsWith('0') && digits.length === 11) return '57' + digits.slice(1);
    return digits;
  };
  const formatDateCO = (d) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
  const openWhatsApp = ({ phone, clientName, reason, assignedBy, start }) => {
    if (!phone) return;
    const n = toE164Co(phone);
    if (!n) return;
    const motivo = reason === 'entrega' ? 'Entrega' : 'Recepción';
    const when = formatDateCO(start);
    const msg = `Hola${clientName ? ' ' + clientName : ''},\nTe confirmamos tu cita (${motivo}) el ${when}.\n${
      assignedBy ? 'Asignó: ' + assignedBy + '.\n' : ''
    }Si necesitas reprogramar, respóndenos por este medio.`;
    const url = `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    show('Se abrió WhatsApp ✅');
  };

  const onSave = (data) => {
    // Normaliza fechas
    const s = data.start instanceof Date ? data.start : new Date(data.start);
    const e = data.end instanceof Date ? data.end : new Date(data.end);

    if (e <= s) {
      show('La hora final debe ser mayor que la inicial ❗', { duration: 3200 });
      return;
    }

    // Revisa solapes en el calendario activo (excluye el mismo si edita)
    const hasConflict = events
      .filter((ev) => (ev.calendar || 'MPME') === activeCal)
      .filter((ev) => !activeEvent || ev.id !== activeEvent.id)
      .some((ev) => {
        const aS = ev.start instanceof Date ? ev.start : new Date(ev.start);
        const aE = ev.end instanceof Date ? ev.end : new Date(ev.end);
        return overlaps(s, e, aS, aE);
      });

    if (hasConflict) {
      show('Choque de horario: ya existe una cita en ese rango ❗', { duration: 3500 });
      return;
    }

    // Guarda (front)
    const payload = { ...(activeEvent || {}), ...data, start: s, end: e, calendar: activeCal };
    upsert(payload, user, activeCal);
    setOpen(false);
    clearActive();
    show('Cita guardada ✅');

    // WhatsApp opcional (sin backend) según toggle del modal
    if (data.sendWapp) {
      try {
        openWhatsApp(payload);
      } catch {}
    }
  };

  const onDelete = () => {
    if (activeEvent && canDeleteEvent(user, activeEvent)) {
      remove(activeEvent.id);
      clearActive();
      setOpen(false);
      show('Cita eliminada 🗑️');
    }
  };

  // Permisos sobre el seleccionado
  const canEditSelected = activeEvent ? canEditEvent(user, activeEvent) : false;
  const canDeleteSelected = activeEvent ? canDeleteEvent(user, activeEvent) : false;

  // Si no hay evento activo, estamos creando
  const isCreating = !activeEvent;

  return (
    <>
      <Navbar />

      {/* Tabs de calendario */}
      <div className='tabbar'>
        <button
          className={`tab ${activeCal === 'MPME' ? 'active' : ''}`}
          onClick={() => {
            setActiveCal('MPME');
            localStorage.setItem('activeCal', 'MPME');
          }}
        >
          Bodega MP + ME
        </button>

        <button
          className={`tab ${activeCal === 'PT' ? 'active' : ''}`}
          onClick={() => {
            setActiveCal('PT');
            localStorage.setItem('activeCal', 'PT');
          }}
        >
          Bodega PT
        </button>
      </div>

      <div style={{ padding: '12px 24px' }}>
        <Calendar
          culture='es'
          localizer={localizer}
          events={safeEvents}
          formats={formats} // 12 h AM/PM
          defaultView={lastView}
          startAccessor='start'
          endAccessor='end'
          style={{ height: 'calc(100vh - 140px)' }}
          messages={getMessagesES()}
          eventPropGetter={eventStyleGetter}
          components={{ event: CalendarEvent }}
          selectable
          onDoubleClickEvent={onDoubleClick}
          onSelectEvent={onSelectEvent}
          onView={(v) => {
            setLastView(v);
            localStorage.setItem('lastView', v);
          }}
        />
      </div>

      {/* FAB crear (solo si tiene permiso) */}
      <div className='fabs'>
        {canCreate(user) && (
          <FabAdd
            onClick={() => {
              setActive(null);
              setOpen(true);
            }}
          />
        )}
      </div>

      {/* Modal: ver siempre; editar/eliminar según permisos.
          En creación (activeEvent === null) habilitamos edición sí o sí. */}
      <Modal
        open={open}
        initial={activeEvent}
        canEdit={isCreating || canEditSelected}
        onCancel={() => {
          setOpen(false);
          clearActive();
        }}
        onSave={isCreating || canEditSelected ? onSave : null}
        onDelete={canDeleteSelected ? onDelete : null}
      />

      {/* Mini-toasts (montar una sola vez) */}
      <Toast />
    </>
  );
}
