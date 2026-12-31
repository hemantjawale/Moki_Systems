import * as T from 'three'
const black=0x141922, steel=0x90979e, white=0xf4f0e5, blue=0x009cd6, glass=0x264559
const cube=new T.BoxGeometry()
const materials=new Map()
function mat(color){
 if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.68}))
 return materials.get(color)
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g)
 g.position.set(x,y,z)
 return g
}
function mesh(parent,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,typeof color==='object'?color:mat(color))
 parent.add(m)
 m.position.set(x,y,z)
 return m
}
export function box(parent,c,x,y,z,w,h,d){
 const m=mesh(parent,cube,c,x,y,z)
 m.scale.set(w,h,d)
 return m
}
function label(g,text,x,y,z,w,h,ink='#fff'){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=ink;ctx.font='900 106px Arial';ctx.textAlign='center'
 ctx.fillText(text,256,102,500)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
}
export function shadow(g,x,z,w,d){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')
 const grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#15121ac0');grad.addColorStop(.65,'#18182255');grad.addColorStop(1,'#191a2200')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const m=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,.001,z)
 m.rotation.x=-Math.PI/2
 return m
}
export function container(parent,x,y,color){
 const g=group(parent,x,y)
 box(g,color,0,1.3,0,12,2.58,2.4)
 for(const side of [-1,1]){
 for(let i=-5.8;i<5.9;i+=.29)box(g,new T.Color(color).multiplyScalar(.89).getHex(),i,1.3,side*1.21,.14,2.37,.06)
 for(const h of [.06,2.54])box(g,color,0,h,side*1.23,12,.12,.08)
 }
 const face=group(g,-6.01,0,0)
 face.rotation.y=-Math.PI/2
 box(face,black,0,1.3,0,2.35,2.48,.02)
 for(const side of [-1,1]){
 box(face,color,side*.58,1.3,.02,1.12,2.4,.04)
 for(let i=0;i<5;i++)box(face,new T.Color(color).multiplyScalar(.89).getHex(),side*.58,.38+i*.46,.057,1.05,.32,.045)
 for(const x of [.23,.88]){
 box(face,steel,x*side,1.3,.11,.038,2.4,.05)
 box(face,black,x*side,.9,.15,.22,.05,.04)
 for(const h of [.2,1,1.8,2.38])box(face,steel,x*side,h,.13,.075,.085,.06)
 }
 for(const h of [.1,.62,1.95,2.5])box(face,steel,side*1.1,h,.1,.15,.07,.06)
 box(face,0xffb013,side*.52,.35,.11,.2,.12,.03)
 }
 const ink=color===white?'#1b2129':'#fff'
 label(face,'RL  4820',.55,2.15,.12,.5,.13,ink)
 label(face,'MAX. GR',.54,1.63,.12,.46,.1,ink)
 label(face,'RELAY',-.55,2.1,.12,.53,.16,ink)
 label(g,'/// Relay',-3.25,1.45,1.25,4,1.06,'#14235d')
 g.rotation.y=Math.PI/2
 return g
}
function wheel(g,x,r,z){
 for(const s of [-1,1]){
 const hub=group(g,x,r,z*s)
 hub.rotation.y=s<0?Math.PI:0
 for(const [size,depth,c,pos] of [[1,.66,0x121316,0],[.83,.08,0x222326,.33],[.57,.1,steel,.35],[.46,.1,0x424549,.37],[.26,.12,steel,.4]]){
 mesh(hub,new T.CylinderGeometry(size*r,size*r,depth*r,40),c,0,0,pos*r).rotation.x=Math.PI/2
 }
 for(let i=0;i<8;i++)box(hub,black,Math.cos(i*.785)*r*.35,Math.sin(i*.785)*r*.35,.43*r,.045,.045,.04)
 }
 shadow(g,x,0,r*3,4)
}
export function stacker(parent){
 const g=group(parent)
 shadow(g,0,0,8,7)
 box(g,black,0,.75,0,4.9,.78,2.28)
 box(g,blue,-.16,1,0,5.08,.83,2.4)
 box(g,blue,-1.66,1.54,0,1.82,.52,2.22)
 box(g,black,-1.55,1.85,0,1.42,.12,1.9)
 for(let i=0;i<9;i++)box(g,black,-2.22+i*.095,1.56,1.12,.04,.32,.03)
 for(const s of [-1,1]){
 box(g,black,-.06,1.99,s*.93,1.37,1.64,.85)
 box(g,glass,-.06,2.14,s*.94,1.27,1.22,.9)
 box(g,black,-.06,2.8,s*.95,1.54,.1,1)
 box(g,black,-.31,2.13,s*1.4,.065,1.32,.04)
 box(g,black,.52,2.15,s*1.4,.07,1.32,.05).rotation.z=.16
 box(g,0xff9500,-.54,2.94,s*.92,.14,.19,.14)
 box(g,black,.7,2.46,s*1.37,.33,.04,.05);box(g,black,.85,2.3,s*1.37,.13,.4,.08)
 }
 for(let i=0;i<3;i++)box(g,steel,-.65,.43+i*.19,1.24,.62,.05,.12)
 label(g,'RL-45',.28,1,1.225,.87,.23,'#08172a')
 wheel(g,-1.85,.73,1.16);wheel(g,1.87,.79,1.16)
 const boom=group(g,-1.87,1.99)
 box(boom,black,2.23,0,0,4.94,.55,.7)
 box(boom,0x363d46,2.22,.29,0,4.91,.04,.66)
 label(boom,'RELAY',2.75,0,.36,1.11,.29)
 const ext=box(boom,0x252b32,0,0,0,1,.39,.52)
 const piston=group(g,1.25,1.3,.59)
 const rod=box(piston,steel,0,0,0,1,.13,.13)
 box(piston,black,.48,0,0,1,.21,.21)
 return {g,reach(x,y){
 const dx=x+1.87,dy=y-1.99
 boom.rotation.z=Math.atan2(dy,dx)
 ext.scale.x=Math.hypot(dx,dy);ext.position.x=ext.scale.x/2
 const a=3.45*Math.cos(boom.rotation.z)-3.12,b=.69+3.45*Math.sin(boom.rotation.z)
 piston.rotation.z=Math.atan2(b,a)
 rod.scale.x=Math.hypot(a,b);rod.position.x=rod.scale.x/2
 }}
}
export function spreader(parent){
 const g=group(parent)
 box(g,black,0,.17,0,11.98,.32,2.26)
 box(g,0x32383e,0,.42,0,1.55,.38,1.85)
 for(let i=-1;i<=1;i++)box(g,black,i*5.85,.23,0,.23,.44,2.55)
 for(let i=-6;i<=6;i++)box(g,0xffb000,-6.02,.16,i*.18,.06,.25,.09).rotation.x=-.6
 return g
}
export function truck(parent){
 const g=group(parent)
 shadow(g,1,0,21,6)
 box(g,black,.95,.86,0,13.9,.38,2)
 box(g,steel,0,1.12,0,12.13,.16,2.4)
 for(let i=-5.9;i<6;i+=.6)box(g,0xffc157,i,1.13,1.21,.18,.045,.02)
 box(g,steel,5.45,.66,0,1.51,.72,2.2)
 box(g,0x26272b,7.47,1.62,0,2.4,2.27,2.39)
 box(g,0x35363b,7.34,2.91,0,2.14,.72,2.28)
 box(g,0x35363b,8.38,2.85,0,.45,.86,2.26).rotation.z=.36
 for(const s of [-1,1]){
 box(g,glass,7.96,2.15,s*1.2,1.18,.86,.04)
 box(g,black,8.3,2.16,s*1.26,.06,.91,.09)
 box(g,black,8.57,2.13,s*1.35,.19,.44,.2)
 box(g,white,8.61,.71,s*1.2,.29,.16,.04)
 label(g,'/// Relay',7.1,1.41,1.21,1.21,.32)
 }
 box(g,glass,8.68,2.17,0,.05,.88,2.3)
 for(let i=0;i<5;i++)box(g,black,8.69,.75+i*.18,0,.06,.12,2)
 for(const x of [-4.5,-3.37,-2.24,4.57,7.79])wheel(g,x,.53,1.08)
 return g
}

