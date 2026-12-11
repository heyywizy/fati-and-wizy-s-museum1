import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Html, PointerLockControls, Text, useTexture } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Photo, MuseumConfig } from '../types';
import { getSocket } from '../lib/socket';

type Props={config:MuseumConfig; onSelect:(photo:Photo)=>void; onQuestion:()=>void; playerName:string};
function PhotoFrame({photo,position,onSelect,large=false,rotation=0}:{photo:Photo;position:[number,number,number];onSelect:(p:Photo)=>void;large?:boolean;rotation?:number}){
  const tex=useTexture(photo.url); const ratio=tex.image.width/tex.image.height; const h=large?2.7:1.55; const w=Math.min(2.25,h*ratio);
  return <group position={position} rotation={[0,rotation,0]} onClick={(e)=>{e.stopPropagation();onSelect(photo)}}>
    <mesh position={[0,0,-.045]}><boxGeometry args={[w+.16,h+.16,.12]}/><meshStandardMaterial color="#b99a63" metalness={.72} roughness={.28}/></mesh>
    <mesh position={[0,0,.025]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>
    <mesh position={[0,0,-.12]}><boxGeometry args={[w+.23,h+.23,.04]}/><meshStandardMaterial color="#171715" roughness={.8}/></mesh>
    <pointLight position={[0,1.5,1.1]} intensity={1.2} distance={4} color="#ffe5b5"/>
  </group>
}
function Player({name,room}:{name:string;room:string}){
 const ref=useRef<THREE.Group>(null); const socket=useMemo(()=>getSocket(),[]); const [others,setOthers]=useState<any[]>([]); const keys=useRef<Record<string,boolean>>({}); const last=useRef(0);
 useEffect(()=>{socket.connect();socket.emit('room:join',{room,name}); const onPlayers=(p:any[])=>setOthers(p.filter(x=>x.id!==socket.id)); const onMove=(p:any)=>setOthers(old=>[...old.filter(x=>x.id!==p.id),p].filter(x=>x.id!==socket.id)); socket.on('room:players',onPlayers);socket.on('player:moved',onMove); const down=(e:KeyboardEvent)=>keys.current[e.key.toLowerCase()]=true; const up=(e:KeyboardEvent)=>keys.current[e.key.toLowerCase()]=false;window.addEventListener('keydown',down);window.addEventListener('keyup',up);return()=>{socket.emit('room:leave',{room});socket.off('room:players',onPlayers);socket.off('player:moved',onMove);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);socket.disconnect()};},[socket,room,name]);
 useFrame((state,dt)=>{if(!ref.current)return;const speed=3*dt;const dir=new THREE.Vector3();if(keys.current.w||keys.current.arrowup)dir.z-=1;if(keys.current.s||keys.current.arrowdown)dir.z+=1;if(keys.current.a||keys.current.arrowleft)dir.x-=1;if(keys.current.d||keys.current.arrowright)dir.x+=1;if(dir.lengthSq()){dir.normalize().applyQuaternion(state.camera.quaternion);dir.y=0;const nx=THREE.MathUtils.clamp(state.camera.position.x+dir.x*speed,-5.8,5.8);const nz=THREE.MathUtils.clamp(state.camera.position.z+dir.z*speed,-29.5,10.5);if(Math.abs(nx)<5.7)state.camera.position.x=nx;if(Math.abs(nz)<29.4)state.camera.position.z=nz;}if(Date.now()-last.current>80){last.current=Date.now();socket.emit('player:move',{room,position:state.camera.position.toArray(),rotation:state.camera.rotation.toArray()});}});
 return <><group ref={ref}/>{others.map(p=><group key={p.id} position={p.position||[0,0,0]}><mesh position={[0,.85,0]}><capsuleGeometry args={[.22,.8,4,8]}/><meshStandardMaterial color="#b99a63"/></mesh><Html position={[0,1.65,0]} center><span className="player-tag">{p.name}</span></Html></group>)}</>
}
function TouchLook(){useEffect(()=>{const fn=(e:any)=>{const c=(window as any).__museumCamera as THREE.Camera|undefined;if(!c)return;c.rotation.order='YXZ';c.rotation.y-=e.detail.dx*.004;c.rotation.x=THREE.MathUtils.clamp(c.rotation.x-e.detail.dy*.004,-1.2,1.2)};window.addEventListener('museum-look',fn);return()=>window.removeEventListener('museum-look',fn)},[]);useFrame(({camera})=>{(window as any).__museumCamera=camera});return null}
function Architecture({config,onSelect,onQuestion}:{config:MuseumConfig;onSelect:(p:Photo)=>void;onQuestion:()=>void}){
 const photos=config.photos; const wallPhotos=photos.slice(1); const spots=wallPhotos.map((p,i)=>({p,side:i%2===0?-1:1,z:-2.5-Math.floor(i/2)*2.5}));
 return <>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]} receiveShadow><planeGeometry args={[13,58]}/><meshStandardMaterial color="#c9c1b1" roughness={.22} metalness={.08}/></mesh>
  <mesh position={[0,2.2,-30]}><boxGeometry args={[13,4.5,.35]}/><meshStandardMaterial color="#e8e0d2" roughness={.85}/></mesh>
  <mesh position={[-6.4,2.2,-1]}><boxGeometry args={[.35,4.5,58]}/><meshStandardMaterial color="#e6ded0"/></mesh><mesh position={[6.4,2.2,-1]}><boxGeometry args={[.35,4.5,58]}/><meshStandardMaterial color="#e6ded0"/></mesh>
  <mesh position={[0,4.45,-1]}><boxGeometry args={[13,.3,58]}/><meshStandardMaterial color="#f1eadf"/></mesh>
  {Array.from({length:7},(_,i)=><mesh key={i} position={[0,4.27,-1-i*8]}><boxGeometry args={[11.7,.08,.12]}/><meshStandardMaterial color="#c2a36c" metalness={.7}/></mesh>)}
  <mesh position={[0,2.1,6.1]} rotation={[0,Math.PI,0]}><boxGeometry args={[4.8,2.7,.16]}/><meshStandardMaterial color="#20231f" roughness={.55}/></mesh>
  <Text position={[0,3.05,6.0]} rotation={[0,Math.PI,0]} fontSize={.13} color="#c9ad79" anchorX="center" letterSpacing={.12}>{config.subtitle||'A PERMANENT COLLECTION'}</Text>
  <Text position={[0,2.42,6.0]} rotation={[0,Math.PI,0]} fontSize={.36} color="#f0e8d9" anchorX="center" maxWidth={4.3} textAlign="center">{config.recipient}  &  {config.sender}</Text>
  <Text position={[0,1.92,6.0]} rotation={[0,Math.PI,0]} fontSize={.13} color="#e0d6c5" anchorX="center" maxWidth={4.1} textAlign="center">{config.dedication}</Text>
  <Text position={[0,1.38,6.0]} rotation={[0,Math.PI,0]} fontSize={.12} color="#c9ad79" anchorX="center">{config.signature}</Text>
  <mesh position={[0,1.7,-29.78]}><boxGeometry args={[3.9,2.15,.12]}/><meshStandardMaterial color="#1d201e" emissive="#111a18"/></mesh>
  {config.videoUrl?<Html position={[0,1.72,-29.66]} transform distanceFactor={1.5} occlude><video src={config.videoUrl} controls playsInline style={{width:'500px',maxWidth:'70vw',background:'#050505'}} /></Html>:<><Text position={[0,2.05,-29.68]} fontSize={.2} color="#d9bd8b" anchorX="center">A MOMENT TO KEEP</Text><Text position={[0,1.55,-29.67]} fontSize={.15} color="#f2eee6" anchorX="center">{config.question||'A collection of us'}</Text></>}
  {spots.map(({p,side,z})=><PhotoFrame key={p.id} photo={p} position={[side*6.16,2.2,z]} rotation={side===-1?Math.PI/2:-Math.PI/2} onSelect={onSelect}/>)}
  {photos[0]&&<PhotoFrame photo={photos[0]} position={[0,2.15,-5.5]} onSelect={onSelect} large/>}
  <mesh position={[0,.38,-.7]}><boxGeometry args={[2.2,.25,.65]}/><meshStandardMaterial color="#8e7653" roughness={.4}/></mesh><mesh position={[-.83,.18,-.7]}><boxGeometry args={[.12,.38,.55]}/><meshStandardMaterial color="#8e7653"/></mesh><mesh position={[.83,.18,-.7]}><boxGeometry args={[.12,.38,.55]}/><meshStandardMaterial color="#8e7653"/></mesh>
  <pointLight position={[0,3.9,-5.5]} intensity={2.3} distance={8} color="#ffe3b1"/><pointLight position={[-5.7,3.8,-3]} intensity={1.5} distance={5} color="#ffe6c3"/><pointLight position={[5.7,3.8,-5]} intensity={1.5} distance={5} color="#ffe6c3"/>
 </>
}
export default function MuseumScene({config,onSelect,onQuestion,playerName}:Props){
 const [touch,setTouch]=useState(false); useEffect(()=>{setTouch('ontouchstart'in window)},[]);
 return <Canvas className="museum-canvas" shadows dpr={[1,1.6]} camera={{position:[0,1.65,8],fov:68}} gl={{antialias:true, powerPreference:'high-performance'}}>
  <color attach="background" args={['#171917']}/><fog attach="fog" args={['#d6cbb8',17,29]}/><ambientLight intensity={.8}/><hemisphereLight args={['#fff2dc','#5b544a',.7]}/>
  <Suspense fallback={null}><Architecture config={config} onSelect={onSelect} onQuestion={onQuestion}/><Environment preset="apartment"/></Suspense>
  <Player name={playerName} room={config.roomSlug||'preview'}/><TouchLook/>
  {!touch&&<PointerLockControls selector=".museum-canvas"/>}
 </Canvas>
}
