import { useAuth } from '../auth/useAuth'
export default function Navbar(){ const { user, logout }=useAuth(); return(<div className='navbar'><div><strong>Calendario</strong> <span className='badge'>Demo front-only</span></div><div><span style={{marginRight:12,opacity:.9}}>{user?.name} — {user?.role}</span><button className='btn btn-danger' onClick={logout}>Salir</button></div></div>) }
