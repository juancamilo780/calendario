import { Routes, Route, Navigate } from 'react-router-dom'
import CalendarPage from './pages/CalendarPage'
import LoginPage from './pages/LoginPage'
import { useAuth } from './auth/useAuth'
export default function App(){ const { isAuthenticated } = useAuth(); return(<Routes><Route path='/login' element={<LoginPage/>}/><Route path='/' element={ isAuthenticated ? <CalendarPage/> : <Navigate to='/login' replace/> }/><Route path='*' element={<Navigate to={ isAuthenticated ? '/' : '/login' } replace/>}/></Routes>) }
