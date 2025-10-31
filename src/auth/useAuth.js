import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_USERS } from './mockUsers'
export const useAuth=create(persist((set,get)=>({
  user:null,isAuthenticated:false,
  login:({email,password})=>{ const id=(email||'').trim(); const found=MOCK_USERS.find(u=>(u.username===id||u.email===id)&&u.password===password); if(!found) throw new Error('Credenciales no válidas'); const token=`mock-${found.username}-${Date.now()}`; set({user:{uid:found.uid,name:found.name,email:found.email,role:found.role,token},isAuthenticated:true}) },
  logout:()=>set({user:null,isAuthenticated:false}),
}),{name:'auth-store'}))
