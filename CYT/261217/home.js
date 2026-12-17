import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const turns = [[-1.91,1.28,.75],[1.41,-1.24,.75],[1.48,1.38,.75]]
export const transfer = [1.65,-1.85,1.2,1.5]
export const paths = [
  [[-.28,3.37],[-.28,1.1],[-.28,-.65],[-.28,-1.64]],
  [[-.28,-1.64],[-2.36,-1.64]],
  [[-.28,1.1],[-1.91,1.1],[-1.91,1.28]],
  [[-.28,-.65],[1.41,-.65],[1.41,-1.24]],
  [[-.28,1.1],[1.48,1.1],[1.48,1.38]]
]

function flooring(tile) {
  const size = 512
  const data = new Uint8Array(size*size*4)
  let seed = 71
  const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let y=0; y<size; y++) {
    const row = Math.floor(y/64)
    const grain = noise()*4
    for (let x=0; x<size; x++) {
      const offset = (x+row*123)%size
      const seam = tile ? x%256<3 || y%256<3 : offset%256<2 || y%64<2
      const value = tile ? 247+noise()*7 : 230+grain+noise()*5+Math.sin(row*15+Math.floor(offset/256))*9+
        3*Math.sin(y*.9+3*Math.sin(x*.023)+.5*Math.sin(x*.082))
      const v = value-(seam ? 26 : 0)
      data.set([v,v,v,255],4*(x+y*size))
    }
  }
  const map = new T.DataTexture(data,size,size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  map.repeat.set(...(tile ? [4,3] : [3,4]))
  return new T.MeshStandardMaterial({map,color:tile ? 0xb4d1d4 : 0xffdaab})
}

export function createHome() {
  const house = new T.Group()
  const oak = 0xc08a57, walnut = 0x865533, linen = 0xfff8eb, blue = 0x416897
  const metal = 0x526574, sage = 0x8aaf9e, ink = 0x243e4d, white = 0xfffefa
  const materials = new Map()
  function put(geometry,color,x,y,z,name) {
    if (!color.isMaterial && !materials.has(color)) {
      materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
    }
    const mesh = new T.Mesh(geometry,materials.get(color) ?? color)
    mesh.position.set(x,y,z)
    mesh.receiveShadow = true
    mesh.castShadow = y>0
    house.add(mesh)
    if (name) mesh.name = name
    return mesh
  }
  function box(x,y,z,w,h,d,color,r=0,name) {
    return put(r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),color,x,y,z,name)
  }
  function drum(x,y,z,r,h,color,base=r,name) {
    return put(new T.CylinderGeometry(r,base,h,32),color,x,y,z,name)
  }
  function rail(a,b,color=metal,r=.021) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b)
    const axis = to.clone().sub(from)
    const bar = drum(...from.lerp(to,.5).toArray(),r,axis.length(),color)
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    return bar
  }
  function planter(x,y,z,s) {
    drum(x,y+.15*s,z,.18*s,.3*s,linen,.13*s,'花盆')
    drum(x,y+.3*s,z,.155*s,.01,walnut)
    for (let i=0;i<11;i++) {
      const a=i*2.4, reach = .12+(i%3)*.06
      const leaf = put(new T.SphereGeometry(s,12,8),[0x447861,0x628653,0x87a863][i%3],
        x+s*reach*Math.sin(a),y+s*(.51+i%4*.075),z+s*reach*Math.cos(a))
      leaf.scale.set(.085,.29,.043)
      leaf.rotation.set(.39+i%3*.21,a,0,'YXZ')
    }
  }
  function lamp(x,y,z,h) {
    drum(x,y+.023,z,.13,.045,walnut)
    drum(x,y+h/2,z,.018,h,metal)
    drum(x,y+h,z,.14,.26,0xffdfaa,.21)
  }

  box(0,-.18,0,8.92,.24,6.72,0x9aaabb,.04)
  box(0,-.06,0,8.6,.12,6.4,flooring(false))
  const tile = flooring(true)
  tile.polygonOffset = true
  tile.polygonOffsetFactor = tile.polygonOffsetUnits = -1
  box(2.455,-.03,1.74,3.69,.06,2.92,tile)
  const shower = new T.MeshStandardMaterial({
    color:0x91b9bf, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2
  })
  box(3.53,-.01,2.42,1.52,.02,1.54,shower)
  for (let i=0;i<3;i++) box(3.54,.003,3.01+i*.023,1.25,.003,.012,metal)

  function wall(x,z,w,d,h) {
    box(x,h/2,z,w,h,d,0xf7f6f0,.012,'墙')
    box(x,h+.006,z,w+.006,.018,d+.006,white,.005)
  }
  wall(-4.38,0,.16,6.4,1.42)
  wall(4.38,0,.16,6.4,.41)
  wall(-2.645,3.28,3.63,.16,.25)
  wall(2.365,3.28,4.19,.16,.25)
  wall(0,-3.28,8.92,.16,.94)
  for (const [x,w] of [[-4.08,.76],[-.75,1.9],[3.96,1]]) {
    box(x,1.54,-3.28,w,1.2,.16,0xf7f6f0,.012,'窗间墙')
  }
  for (const [x,w] of [[-2.7,2],[1.83,3.26]]) {
    box(x,1.52,-3.29,w,1.16,.04,0xb6d9ea).castShadow=false
    for (const k of [-.5,0,.5]) box(x+w*k,1.52,-3.23,.052,1.2,.09,white)
    box(x,2.11,-3.25,w,.06,.18,white)
    box(x,.954,-3.17,w,.055,.27,oak)
  }
  for (const x of [.38,3.26]) {
    for(let i=0;i<6;i++) box(x+i*.061,1.51,-3.09+.033*(i%2),.082,1.24,.11,i%2?linen:0xe0dacf,.035)
  }
  for (const [start,end] of [[-3.2,-1.2],[-.1,.55],[1.65,3.2]]) {
    wall(.55,(start+end)/2,.12,end-start,1.05)
    box(.48,.54,(start+end)/2,.025,1.06,end-start,oak,.007,'移门侧板')
  }
  wall(2.455,.22,3.69,.12,1.04)
  for (const z of [-1.26,1.71]) box(.464,.77,z,.032,.26,.035,ink,.009)

  // 餐厨
  box(-2.84,.78,-2.87,2.83,.08,.65,linen,.025,'厨房台面')
  for (const x of [-3.96,-3.36,-1.68]) {
    box(x,.39,-2.89,.58,.72,.58,sage,.018,'地柜')
    box(x,.63,-2.59,.22,.025,.03,ink,.008)
  }
  box(-3.65,.835,-2.86,.86,.03,.49,ink,.02)
  for (const x of [-3.86,-3.45]) {
    drum(x,.854,-2.86,.158,.009,metal)
    drum(x,.86,-2.86,.14,.009,ink)
  }
  function sink(x,y,z,direction) {
    box(x,y,z,.79,.035,.42,0xd9e3e5,.017)
    box(x,y+.017,z,.66,.025,.32,0x8da8b6,.012)
    drum(x,y+.032,z,.04,.006,metal)
    const back = z+.253*direction
    rail([x,y,back],[x,y+.25,back])
    rail([x,y+.25,back],[x,y+.25,z])
    rail([x,y+.25,z],[x,y+.2,z])
  }
  sink(-2.51,.83,-2.86,-1)
  box(-.99,.92,-2.84,.72,1.84,.69,0xdce5e6,.046,'冰箱')
  box(-.99,.76,-2.49,.69,.023,.02,metal)
  box(-1.23,1.1,-2.46,.028,.45,.04,metal,.013)
  planter(-1.71,.82,-2.88,.48)
  box(-3.11,.708,-.46,1.22,.084,.8,oak,.04,'餐桌')
  drum(-3.11,.35,-.46,.11,.69,walnut,.13,'桌腿')
  drum(-3.11,.03,-.46,.32,.05,walnut,.32,'桌脚')
  for (const side of [-1,1]) {
    const x=-3.11+.921*side
    box(x,.41,-.46,.43,.08,.48,0xd69a59,.039,'餐椅')
    box(x+side*.21,.65,-.46,.06,.47,.5,oak,.03,'椅背')
    for (const dz of [-.18,.18]) {
      for (const dx of [-.16,.16]) drum(x+dx,.195,-.46+dz,.022,.39,walnut,.027,'椅腿')
      box(x,.61,-.46+dz,.4,.042,.046,walnut,.02,'椅扶手')
    }
    drum(-3.11+.385*side,.768,-.46,.15,.035,linen)
    drum(-3.11+.385*side,.787,-.46,.116,.012,white)
    drum(-3.11+.23*side,.814,-.7,.054,.125,blue)
  }
  planter(-3.11,.75,-.46,.53)

  // 起居与玄关
  box(-3.79,.244,1.66,.92,.29,2.12,blue,.08,'沙发底座')
  box(-4.14,.58,1.66,.23,.78,2.12,blue,.083,'沙发靠背')
  for (const side of [-1,1]) {
    box(-3.78,.49,1.66+side*.993,.96,.42,.17,blue,.06,'沙发扶手')
    box(-3.705,.38,1.66+side*.45,.79,.14,.882,0x658db7,.065,'沙发坐垫')
    box(-3.986,.69,1.66+side*.45,.25,.55,.87,0x658db7,.11).rotation.z=.13
    const pillow=box(-3.8,.66,1.66+side*.695,.18,.39,.42,side===1?0xffc172:linen,.088)
    pillow.rotation.set(.17*side,.3*side,.23)
  }
  lamp(-3.99,0,.27,1.43)
  drum(-3,.22,2.29,.09,.42,walnut,.16,'边几支柱')
  drum(-3,.445,2.29,.32,.055,oak,.32,'圆边几')
  box(-3,.493,2.27,.28,.04,.2,linen,.009).rotation.y=.34
  drum(-2.88,.543,2.45,.055,.14,sage)
  planter(-2.43,0,2.88,.88)
  box(-1.48,.403,2.95,.92,.094,.43,oak,.03,'换鞋凳')
  for(const x of [-1.85,-1.11]) box(x,.19,2.95,.058,.38,.38,walnut,.012,'凳脚')
  rail([-1.946,.12,2.81],[-1.946,.88,2.81],ink,.028)
  rail([-1.946,.88,2.81],[-1.946,.88,3.12],ink,.028)
  box(-1.95,.54,3.13,.066,.84,.066,ink,.02,'扶手支座')
  box(-1.42,.29,3.306,1.12,.57,.065,oak,.012,'入户门扇')
  box(-.97,.44,3.258,.16,.03,.04,metal)

  // 卧室
  box(3.05,.225,-2.06,1.6,.32,2.14,walnut,.045,'床架')
  box(3.05,.422,-2.055,1.59,.116,2.1,linen,.055,'床垫')
  box(3.05,.63,-3.12,1.66,1.12,.12,oak,.04,'床头板')
  for (const x of [2.67,3.43]) {
    box(x,.657,-3.035,.735,.845,.115,0xd6bca1,.055)
    box(x,.57,-2.716,.64,.17,.425,white,.08).rotation.x=.12
  }
  box(3.05,.498,-1.729,1.596,.089,1.45,0xd9e7df,.043)
  box(3.05,.543,-2.305,1.595,.063,.285,white,.03)
  box(3.05,.553,-1.44,1.597,.049,.513,0x54908d,.023)
  for(let i=0;i<3;i++) box(3.05,.578,-1.61+i*.042,1.59,.007,.012,linen)
  box(1.838,.245,-2.903,.59,.49,.51,oak,.025,'床头柜')
  box(1.838,.36,-2.64,.28,.024,.03,walnut)
  lamp(1.838,.49,-2.92,.34)
  box(2.048,.536,-2.756,.105,.075,.111,0xd45332,.018)
  planter(4.046,0,-.39,.8)

  // 无障碍卫浴
  box(1.42,.766,2.924,1.04,.108,.55,white,.05,'悬空洗面台')
  sink(1.42,.829,2.914,1)
  box(3.69,.493,.408,.532,.777,.216,white,.065,'水箱')
  box(3.69,.222,.765,.432,.426,.629,white,.155,'坐便器')
  for (const [r,y,color] of [[.244,.439,white],[.178,.46,metal],[.147,.47,0xc4d7db]]) {
    drum(3.69,y,.796,r,.028,color,r,'坐便圈').scale.z=1.28
  }
  for(const x of [3.24,4.192]) {
    rail([x,.735,.31],[x,.735,1.158],ink,.026)
    rail([x,.735,.31],[x,1.037,.31],ink,.026)
    box(x,.74,.324,.07,.4,.065,metal,.01,'扶手底座')
  }
  box(4.253,.847,2.399,.09,1.68,1.48,0xb0cccd,.01,'淋浴背墙')
  rail([4.118,.742,1.774],[4.118,.742,2.949],ink,.026)
  rail([4.118,.742,2.949],[4.118,1.451,2.949],ink,.026)
  for (const z of [1.775,2.948]) rail([4.118,.742,z],[4.239,.742,z],metal)
  for (let i=0;i<5;i++) {
    box(3.943,.42,2.362+i*.112,.515,.06,.097,oak,.018,'折叠坐浴凳')
  }
  for (const z of [2.38,2.8]) rail([4.216,.12,z],[3.74,.39,z])
  rail([4.117,.854,2.041],[4.117,1.609,2.041])
  rail([4.117,1.4,2.041],[3.88,1.282,2.138])
  drum(3.87,1.273,2.14,.094,.039,metal).rotation.z=.77
  const hose = new T.CatmullRomCurve3([[3.92,1.289,2.118],[3.89,.701,2.017],[4,.608,1.872],[4.172,.925,1.862]].map(p=>new T.Vector3(...p)))
  put(new T.TubeGeometry(hose,24,.014,8),metal,0,0,0)
  box(2.94,.888,.298,.158,.203,.059,0xdc5333,.025)
  rail([2.94,.891,.357],[2.94,.159,.357],0xdd492d,.009)
  drum(2.94,.155,.357,.038,.067,0xdd492d)

  const lights = new T.Group()
  house.add(lights)
  for (const [x,z,y,offset] of [[2.27,-1.81,.035,-.17],[.45,-1.36],[.45,.224],[.63,1.82],[2.413,.3]]) {
    const strip = box(x,y??.127,z,.035,.052,x>2 ? .55 : .207,new T.MeshBasicMaterial({color:0xffe1a0}),.014)
    if (x>2.3) strip.rotation.y=Math.PI/2
    const light = new T.PointLight(0xffb44f,1.3,2.42,1.65)
    light.position.set(x+(offset??0),.254,z)
    lights.add(strip,light)
  }
  lights.visible=false
  return {house,lights}
}
