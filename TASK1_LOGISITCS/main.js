import '@fontsource-variable/inter'
import './style.css'
const find = selector => document.querySelector(selector)
const duration = 13
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const range = () => document.documentElement.scrollHeight - innerHeight
function go(time) {
 window.scrollTo({top:range()*time/duration,behavior:reduced.matches?'instant':'smooth'})
}
document.querySelectorAll('[data-go]').forEach(button=>button.onclick=()=>go(+button.dataset.go))
const stops=[0,5,8,13]
let time=0
find('#next').onclick=()=>go(stops.find(stop=>stop>time+.1)??0)
function draw(){
 time=Math.max(0,Math.min(duration,scrollY/range()*duration))
 find('footer').style.opacity=1-ease(time,.05,.8)+ease(time,4,4.7)
 find('#hero').style.transform='translateY('+(-time*51)+'%)'
 find('header').style.transform='translateY('+(-time*220)+'%)'
 find('#progress b').textContent='0'+[0,4.35,7.35,9.4].filter(stop=>time>=stop).length
 find('em').style.transform='scaleX('+(.05+.95*time/duration)+')'
 find('#next span').textContent=time>12.89?'Back to top':'Scroll to explore'
 find('i').textContent=time>12.89?'↑':'↓'
}
addEventListener('scroll',draw,{passive:true})
addEventListener('resize',draw)
draw()
import {createScene,ease} from './scene'
const render=createScene(find('canvas'))
const paint=()=>render(time)
addEventListener('scroll',paint)
addEventListener('resize',paint)
paint()

import {chapters} from './chapters'
const updatePanels=chapters()
const paintPanels=()=>updatePanels(time)
addEventListener('scroll',paintPanels)
addEventListener('resize',paintPanels)
paintPanels()
function end(){
 const final=find("#final")
 const fade=ease(time,11.65,12.55)
 final.style.opacity=fade
 final.inert=fade<.5
 final.style.pointerEvents=fade<.5?"none":"auto"
 final.style.transform="translateY("+((1-fade)*24)+"%)"
}
addEventListener("scroll",end)
end()

