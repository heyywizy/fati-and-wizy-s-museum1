import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import { nanoid } from 'nanoid';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(__dirname,'..');
const projectRoot=path.resolve(root,'..');
const uploads=process.env.UPLOADS_DIR || path.join(root,'uploads');
const dataDir=process.env.DATA_DIR || path.join(root,'data');
await fs.mkdir(uploads,{recursive:true}); await fs.mkdir(dataDir,{recursive:true});
const dbFile=path.join(dataDir,'museums.json');
async function readDb(){try{return JSON.parse(await fs.readFile(dbFile,'utf8'))}catch{return {museums:{}}}}
async function writeDb(db){const temp=dbFile+'.tmp';await fs.writeFile(temp,JSON.stringify(db,null,2));await fs.rename(temp,dbFile)}
const app=express(); const server=createServer(app);
const io=new Server(server,{cors:{origin:process.env.CLIENT_ORIGIN?.split(',')||'*',methods:['GET','POST']},maxHttpBufferSize:1e6});
app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',')||'*'}));app.use(express.json({limit:'2mb'}));app.use('/uploads',express.static(uploads,{maxAge:'7d'}));
const storage=multer.diskStorage({destination:(_req,_file,cb)=>cb(null,uploads),filename:(_req,file,cb)=>{const ext=path.extname(file.originalname).slice(0,10);cb(null,`${nanoid(14)}${ext}`)}});
const upload=multer({storage,limits:{fileSize:250*1024*1024,files:47}});
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'our-love-museum'}));
app.post('/api/museums',upload.fields([{name:'photos',maxCount:45},{name:'video',maxCount:1},{name:'music',maxCount:1}]),async(req,res)=>{
 try{const config=JSON.parse(req.body.config||'{}');const files=req.files||{};const photos=(config.photos||[]).map((p,i)=>{const file=(files.photos||[])[i];return {...p,url:file?`/uploads/${file.filename}`:p.url}});
 const media=(key)=>files[key]?.[0]?`/uploads/${files[key][0].filename}`:'';
 if(photos.length<6||photos.length>45)return res.status(400).json({error:'Museums need between 6 and 45 photographs.'});
 const id=nanoid(13);const record={id,createdAt:new Date().toISOString(),config:{...config,photos:undefined,videoUrl:media('video'),musicUrl:media('music'),roomSlug:id},photos};const db=await readDb();db.museums[id]=record;await writeDb(db);res.status(201).json({id,url:`/m/${id}`});
 }catch(e){console.error(e);res.status(400).json({error:'Could not save this museum.'})}
});
app.get('/api/museums/:id',async(req,res)=>{const db=await readDb();const m=db.museums[req.params.id];if(!m)return res.status(404).json({error:'Museum not found'});const base=`${req.protocol}://${req.get('host')}`;res.json({config:{...m.config,videoUrl:m.config.videoUrl?base+m.config.videoUrl:'',musicUrl:m.config.musicUrl?base+m.config.musicUrl:''},photos:m.photos.map(p=>({...p,url:p.url.startsWith('http')?p.url:base+p.url}))})});
const rooms=new Map();
io.on('connection',socket=>{
 socket.on('room:join',({room,name})=>{if(!room)return;const members=rooms.get(room)||new Map();if(members.size>=4&&!members.has(socket.id)){socket.emit('room:full');return}socket.data.room=room;socket.data.name=String(name||'Guest').slice(0,24);socket.join(room);members.set(socket.id,{id:socket.id,name:socket.data.name,position:[0,0,0],rotation:[0,0,0]});rooms.set(room,members);io.to(room).emit('room:players',[...members.values()]);});
 socket.on('player:move',({room,position,rotation})=>{if(room!==socket.data.room||!Array.isArray(position)||position.length!==3)return;const members=rooms.get(room);const player=members?.get(socket.id);if(!player)return;player.position=position.map(v=>Math.max(-20,Math.min(20,Number(v)||0)));player.rotation=Array.isArray(rotation)?rotation.slice(0,3):[0,0,0];socket.to(room).emit('player:moved',player)});
 socket.on('chat:send',({room,name,message})=>{if(room!==socket.data.room||typeof message!=='string')return;const clean=message.trim().slice(0,240);if(clean)io.to(room).emit('chat:message',{name:socket.data.name||String(name||'Guest').slice(0,24),message:clean,at:Date.now()})});
 const leave=()=>{const room=socket.data.room;if(!room)return;const members=rooms.get(room);members?.delete(socket.id);if(members?.size){io.to(room).emit('room:players',[...members.values()])}else rooms.delete(room);socket.leave(room);socket.data.room=null};socket.on('room:leave',leave);socket.on('disconnect',leave);
});
// In production, serve the built Vite client from this same service.
const clientDist=path.join(projectRoot,'client','dist');
app.use(express.static(clientDist,{maxAge:'1h',index:false}));
app.get('*',(req,res,next)=>{
 if(req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
 res.sendFile(path.join(clientDist,'index.html'),err=>{if(err) next(err)});
});

const port=Number(process.env.PORT||4000);
server.listen(port,'0.0.0.0',()=>console.log(`Our Love Museum listening on ${port}`));
