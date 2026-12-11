import { io, Socket } from 'socket.io-client';
let socket:Socket|undefined;
export function getSocket(){ if(!socket){ const url=import.meta.env.VITE_SERVER_URL || (import.meta.env.DEV ? 'http://localhost:4000' : window.location.origin); socket=io(url,{transports:['websocket','polling'],autoConnect:false,reconnection:true}); } return socket; }
