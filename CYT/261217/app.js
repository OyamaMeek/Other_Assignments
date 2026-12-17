import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createHome } from './home.js'
import { routeLayer } from './overlay.js'
import { rooms, nightGuide, icon } from './guide.js'

const get = id => document.getElementById(id)
const stage = get('stage')
const canvas = document.querySelector('canvas')
const state = {room:0, night:false, plan:false, labels:true, route:true}
const buttons = []
const pins = []
const pressed = (el,value) => el.setAttribute('aria-pressed',String(value))
const compact = matchMedia('(max-width:940px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let viewer

for (const el of document.querySelectorAll('[data-icon]')) {
  el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))
}
rooms.forEach(({name,icon:id,pin},index)=>{
  const button=document.createElement('button')
  button.innerHTML=icon(id)+name
  button.onclick=()=>select(index)
  document.querySelector('nav').append(button)
  buttons.push(button)
  if (!pin) return
  const el=document.createElement('button')
  el.textContent=name
  el.className='pin'
  el.setAttribute('aria-label','定位'+name)
  el.onclick=()=>select(index)
  el.hidden=true
  get('pins').append(el)
  pins.push({el,index,anchor:new T.Vector3(...pin)})
})

function select(room) {
  state.room=room
  sync()
  if (compact.matches) {
    const intro=document.querySelector('article > p')
    const target=room && intro.getBoundingClientRect().bottom>innerHeight ? intro : stage
    target.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
  }
}

function updateHint() {
  get('hint').textContent=(state.plan?'':(compact.matches?'单指旋转 · ':'拖动旋转 · '))+
    (compact.matches?'双指缩放':'滚轮缩放')+(state.labels?' · 点击空间标注查看设计':'')
}

function sync() {
  const {night,plan,labels,route,room} = state
  document.body.classList.toggle('night',night)
  for (const [id,value] of Object.entries({day:!night,night,iso:!plan,plan,labels,route})) {
    pressed(get(id),value)
  }
  buttons.forEach((el,i)=>pressed(el,room===i))
  const guide = night && room===0 ? nightGuide : rooms[room]
  document.querySelector('article').innerHTML =
    `<h3>${guide.title}</h3><p>${guide.text}</p>`+
    guide.points.map(([id,heading,detail])=>
      `<div class="item"><span>${icon(id)}</span><div><h4>${heading}</h4><p>${detail}</p></div></div>`
    ).join('')
  document.querySelector('aside').scrollTop=0
  updateHint()
  get('legend').hidden=!route
  get('legend').querySelector('em').textContent=night?'起夜动线':'无障碍动线'
  viewer?.focus()
}

function init() {
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.minPolarAngle=.27
  controls.maxPolarAngle=1.21
  controls.minZoom=.72
  controls.maxZoom=3.6
  controls.zoomSpeed=.85
  const {house,lights}=createHome()
  const dayRoute=routeLayer(false), nightRoute=routeLayer(true)
  const sky=new T.HemisphereLight(0xfafcff,0xe1d1bc,1.65)
  const sun=new T.DirectionalLight(0xfff4e0,2.02)
  sun.position.set(-4,10,5)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-6.7,right:6.7,top:6.7,bottom:-6.7,near:.1,far:28})
  sun.shadow.normalBias=.016
  sun.shadow.bias=-.00025
  sun.shadow.camera.updateProjectionMatrix()
  const ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.145}))
  ground.rotation.x=-Math.PI/2
  ground.position.y=-.31
  ground.receiveShadow=true
  scene.add(house,ground,sky,sun,dayRoute,nightRoute)
  let width, height
  function draw() {
    dayRoute.visible=state.route&&!state.night
    nightRoute.visible=state.route&&state.night
    renderer.render(scene,camera)
    const dimensions=get('dimensions')
    dimensions.hidden=!(state.plan && state.labels && !state.room && camera.zoom<=1)
    if (!dimensions.hidden) {
      const unit=width*camera.zoom/(camera.right-camera.left)
      dimensions.style.width=8.6*unit+'px'
      dimensions.style.height=6.4*unit+'px'
    }
    for (const {el,index,anchor} of pins) {
      const pos=anchor.clone().project(camera)
      const x=(pos.x+1)*width/2, y=(1-pos.y)*height/2
      el.hidden=!state.labels || (state.room!==0 && index!==state.room) ||
        x<0 || y<0 || x>width || y>height
      if (el.hidden) continue
      pressed(el,index===state.room)
      const margin=el.offsetWidth/2+4
      el.style.left=T.MathUtils.clamp(x,margin,width-margin)+'px'
      el.style.top=T.MathUtils.clamp(y-20,el.offsetHeight+4,height-27)+'px'
    }
  }

  function focus() {
    const {room,plan,night}=state
    lights.visible=night
    sky.intensity=night ? .67 : 1.86
    sky.color.setHex(night?0x9abbff:0xfffdfe)
    sky.groundColor.setHex(night?0x758aba:0xe1d1bc)
    sun.color.setHex(night?0xafc4ff:0xfff4e0)
    sun.intensity=night ? .46 : 2.02
    controls.enableRotate=!plan
    controls.minPolarAngle=plan?0:.27
    const [x,z,w,d,h]=rooms[room].view
    const angle=plan?0:room===5?-.48:.36
    const elevation=plan ? Math.PI/2 : room ? .91 : .806
    const cos=Math.cos(angle), sin=Math.sin(angle)
    const projectedW=w*cos+d*Math.abs(sin)
    const projectedH=(d*cos+w*Math.abs(sin))*Math.sin(elevation)+(h+.31)*Math.cos(elevation)
    const margin=plan && !room ? 60 : 0
    const scale=Math.min((width-margin)/projectedW,(height-margin)/projectedH)*(width<500 ? .977 : .947)
    Object.assign(camera,{
      left:-width/(2*scale),right:width/(2*scale),top:height/(2*scale),bottom:-height/(2*scale),zoom:1
    })
    controls.target.set(x,(h-.31)/2,z)
    camera.position.setFromSphericalCoords(22,Math.PI/2-elevation,angle).add(controls.target)
    camera.updateProjectionMatrix()
    controls.update()
    draw()
  }
  function resize() {
    width=stage.clientWidth
    height=stage.clientHeight
    if(!width || !height) return
    renderer.setSize(width,height,false)
    updateHint()
    focus()
  }
  resize()
  new ResizeObserver(resize).observe(stage)
  controls.addEventListener('change',draw)
  function zoom(factor) {
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix()
    draw()
  }
  canvas.addEventListener('keydown',event=>{
    if (['+','=','-'].includes(event.key)) zoom(event.key==='-'?1/1.2:1.2)
    if (state.plan || !event.key.startsWith('Arrow')) return
    event.preventDefault()
    const delta=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    delta.theta+=({ArrowLeft:-.12,ArrowRight:.12}[event.key]??0)
    delta.phi+=({ArrowDown:.12,ArrowUp:-.12}[event.key]??0)
    camera.position.setFromSpherical(delta).add(controls.target)
    controls.update()
  })
  return {focus,zoom,draw}
}

function reset() {
  Object.assign(state,{night:false,plan:false,labels:true,route:true,room:0})
  sync()
}
for(const id of ['day','night']) get(id).onclick=()=>{
  state.night=id==='night'
  state.route=true
  select(0)
}
for(const id of ['iso','plan']) get(id).onclick=()=>{
  state.plan=id==='plan'
  sync()
}
get('route').onclick=()=>{
  state.route=!state.route
  get('legend').hidden=!state.route
  pressed(get('route'),state.route)
  viewer.draw()
}
get('labels').onclick=()=>{
  state.labels=!state.labels
  pressed(get('labels'),state.labels)
  updateHint()
  viewer.draw()
}
get('plus').onclick=()=>viewer.zoom(1.2)
get('minus').onclick=()=>viewer.zoom(1/1.2)
get('reset').onclick=reset
document.addEventListener('keydown',event=>{if(event.key==='Escape') reset()})
if (canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  viewer=init()
} else {
  get('error').hidden=false
  canvas.hidden=true
  for (const button of document.querySelectorAll('.viewer button')) button.disabled=true
}
sync()
