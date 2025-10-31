export default function CalendarEvent({ event }){
  return (<div>
    <strong>{event.title || (event.reason==='entrega'?'Entrega':'Recepción')}</strong>
    <div style={{fontSize:12,opacity:.9}}>
      {event.clientName||''}{event.clientName&&event.phone?' · ':''}{event.phone||''}
    </div>
    {event.assignedBy ? <div style={{fontSize:11,opacity:.7}}>Asignó: {event.assignedBy}</div> : null}
  </div>)
}
