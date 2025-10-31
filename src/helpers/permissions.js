import { ROLES, PERMISSIONS } from '../auth/roles'
export const canCreate=(user)=>!!user&&!!(PERMISSIONS[user.role]?.create)
export const isOwner=(user,event)=>{const uid=user?.uid;return event?.user?.uid===uid||event?.user?._id===uid||event?.user===uid}
export const canEditEvent=(user,event)=>{if(!user) return false; if(user.role===ROLES.ADMIN) return true; const p=PERMISSIONS[user.role]||{}; return (isOwner(user,event)&&p.editOwn)||p.editAny}
export const canDeleteEvent=(user,event)=>{if(!user) return false; if(user.role===ROLES.ADMIN) return true; const p=PERMISSIONS[user.role]||{}; return (isOwner(user,event)&&p.deleteOwn)||p.deleteAny}
