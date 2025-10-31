import { useEffect, useState } from 'react';

export default function Modal({ open, initial, onCancel, onSave, onDelete, canEdit = true }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('recepcion'); // recepcion | entrega
  const [assignedBy, setAssignedBy] = useState('');

  // Enviar WhatsApp al guardar (opción ligera)
  const [sendWapp, setSendWapp] = useState(true);

  const toLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || '');
    setNotes(initial?.notes || '');
    setClientName(initial?.clientName || '');
    setPhone(initial?.phone || '');
    setReason(initial?.reason || 'recepcion');
    setAssignedBy(initial?.assignedBy || '');
    setSendWapp(true);

    const s = initial?.start ? new Date(initial.start) : new Date();
    const e = initial?.end ? new Date(initial.end) : new Date(s.getTime() + 30 * 60 * 1000); // fin automático +30 min
    setStart(toLocal(s));
    setEnd(toLocal(e));
  }, [open, initial]);

  // Al cambiar inicio, recalcula fin +30 min
  const onStartChange = (val) => {
    if (!canEdit) return;
    setStart(val);
    const s = new Date(val);
    const e = new Date(s.getTime() + 30 * 60 * 1000);
    setEnd(toLocal(e));
  };

  const handleSave = () => {
    if (!canEdit || !onSave) return;
    const parse = (str) => new Date(str);
    const autoTitle =
      title || `${reason === 'entrega' ? 'Entrega' : 'Recepción'}${clientName ? ` – ${clientName}` : ''}`;

    onSave({
      title: autoTitle,
      notes,
      clientName,
      phone,
      reason,
      assignedBy,
      start: parse(start),
      end: parse(end),
      sendWapp, // ← para abrir WhatsApp tras guardar (en CalendarPage)
    });
  };

  return (
    <div className={open ? 'modal-backdrop open' : 'modal-backdrop'} onClick={onCancel}>
      <div className='modal' onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>
          {initial?.id ? 'Detalle de cita' : 'Nueva cita'}
          {!canEdit && <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--muted)' }}>· Solo lectura</span>}
        </h3>

        <div className='row' style={{ gap: 16 }}>
          <div className='row row-2'>
            <div>
              <label>Inicio</label>
              <input
                className='input'
                type='datetime-local'
                value={start}
                onChange={(e) => onStartChange(e.target.value)}
                disabled={!canEdit}
              />
            </div>
            <div>
              <label>Fin</label>
              <input
                className='input'
                type='datetime-local'
                value={end}
                onChange={(e) => canEdit && setEnd(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>

          <div className='row row-2'>
            <div>
              <label>Nombre del cliente</label>
              <input
                className='input'
                placeholder='Ej. Juan Pérez'
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                disabled={!canEdit}
              />
            </div>
            <div>
              <label>Teléfono</label>
              <input
                className='input'
                placeholder='300 123 4567'
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>

          <div className='row row-2'>
            <div>
              <label>Motivo</label>
              <select className='input' value={reason} onChange={(e) => setReason(e.target.value)} disabled={!canEdit}>
                <option value='recepcion'>Recepción</option>
                <option value='entrega'>Entrega</option>
              </select>
            </div>
            <div>
              <label>Quién asignó la cita</label>
              <input
                className='input'
                placeholder='Ej. Paola'
                value={assignedBy}
                onChange={(e) => setAssignedBy(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>

          <div>
            <label>Título (opcional)</label>
            <input
              className='input'
              placeholder='Ej. Recepción Juan Pérez'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canEdit}
            />
          </div>

          <div>
            <label>Notas</label>
            <textarea
              className='input'
              rows={3}
              placeholder='Detalles adicionales…'
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={!canEdit}
            />
          </div>

          {/* Switch: enviar WhatsApp al guardar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              id='send-wapp'
              type='checkbox'
              checked={sendWapp}
              onChange={(e) => setSendWapp(e.target.checked)}
              disabled={!canEdit}
            />
            <label htmlFor='send-wapp' style={{ margin: 0 }}>
              Enviar WhatsApp al guardar
            </label>
          </div>

          <div
            className='row'
            style={{
              gridTemplateColumns: onDelete && canEdit ? '1fr 1fr 1fr' : onSave && canEdit ? '1fr 1fr' : '1fr',
              gap: 12,
            }}
          >
            {onDelete && canEdit && (
              <button className='btn btn-danger' onClick={onDelete}>
                Eliminar
              </button>
            )}
            {onSave && canEdit && (
              <button className='btn' onClick={handleSave}>
                Guardar
              </button>
            )}
            <button className='btn btn-muted' onClick={onCancel}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
