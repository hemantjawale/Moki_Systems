import {ocean} from './sea'
import * as T from 'three'
import {container,group,shadow,spreader,stacker,truck} from './models'
export const clamp=v=>Math.min(1,Math.max(0,v))
export function ease(t,a,b){
 const x=clamp((t-a)/(b-a))
 return x*x*(3-2*x)
}
const half=Math.PI/2
export function createScene(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-12,12,8,-8,.1,200)
 camera.position.z=70
 scene.add(new T.HemisphereLight(0xffffff,0xc1bbba,1.68))
 const sun=new T.DirectionalLight(0xfffaf3,2.35)
 sun.position.set(-4,7,3);scene.add(sun)
 const frame=group(scene), yard=group(frame)
 const base=group(yard,5.4)
 container(base,0,0,0x10265c)
 container(base,2.57,0,0xd72315)
 shadow(base,1.3,0,8,19)
 const load=container(yard,5.4,2.6,0xf4f0e5)
 const handler=stacker(yard),head=spreader(yard),lorry=truck(yard)
 let w,h,sea
 return function render(t){
 
 canvas.hidden=false
 if(w!==canvas.clientWidth||h!==canvas.clientHeight){
 w=canvas.clientWidth;h=canvas.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,2000/w))
 renderer.setSize(w,h,false)
 }
 const step=(a,b)=>ease(t,a,b)
 const advance=step(.35,1.35),turn=step(1.6,2.8),lift=step(1.36,1.83),drop=step(2.75,3.38),leave=step(3.4,4.38)
 const zoom=step(3.45,4.85),overhead=step(6.1,7),rotate=step(7,7.95)
 const width=Math.max(23,12.7*w/h)+zoom*10+rotate*(w<h ? 0 : 42)
 const height=width*h/w
 camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix()
 const floor=(.846-.09*clamp(1-w/h))*(1-zoom)+.846*zoom+.125*step(.1,1.18)-.53*zoom
 const road=step(8.4,9.55)
 lorry.traverse(m=>{if(m.material?.transparent && !m.isGroup && m.geometry.parameters.width>1.3)m.visible=overhead<.6})
 frame.position.y=height*((.5-floor)*(1-overhead)+road*.88)-1.2*overhead
 frame.rotation.z=-half*rotate
 yard.rotation.x=.038+(half-.038)*overhead
 const travel=-1.1*turn+2.2*step(4.65,6.85)-1.1*rotate
 const x=5.4*(1-turn)+travel
 const bottom=2.6+.95*lift-2.35*drop
 base.position.x=5.4+17*step(1.8,2.65)
 load.position.set(x,bottom,0)
 load.rotation.y=half*(1-turn)
 head.rotation.y=load.rotation.y
 head.position.set(x-4*(1-advance)-24*leave,bottom+2.6+1.03*(1-advance)+step(3.38,3.8)*.81,0)
 const angle=turn*half
 const reach=7.25-.3*advance+turn
 handler.g.rotation.y=-angle
 handler.g.position.set(head.position.x-Math.cos(angle)*reach,0,-Math.sin(angle)*reach)
 handler.reach(reach,head.position.y+.55)
 lorry.position.x=travel+23*(1-step(2.08,2.83))
 handler.g.visible=head.visible=t<4.38
 base.visible=t<2.65
 if(t<9.55)renderer.render(scene,camera)
 if(t>8.4){
 sea??=ocean(renderer)
 const offset=Math.round(h*(1-road))
 renderer.setScissorTest(true)
 renderer.setScissor(0,0,w,h-offset)
 renderer.setViewport(0,-offset,w,h)
 sea(t,w,h)
 renderer.setViewport(0,0,w,h)
 renderer.setScissorTest(false)
 }
 }
}



