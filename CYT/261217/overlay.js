import * as T from 'three'
import { turns, transfer, paths } from './home.js'

export function routeLayer(night) {
  const sheet = document.createElement('canvas')
  sheet.width=2048
  sheet.height=1536
  const pen = sheet.getContext('2d')
  pen.translate(1024,768)
  pen.scale(216,216)
  pen.lineCap=pen.lineJoin='round'
  const [x,z,w,d] = transfer
  pen.save()
  pen.beginPath()
  pen.rect(x-w/2,z-d/2,w,d)
  pen.fillStyle='#ffb73452'
  pen.fill()
  pen.strokeStyle=night?'#ffcc88':'#a55a00'
  pen.lineWidth=.024
  pen.stroke()
  pen.clip()
  pen.beginPath()
  for (let i=-2;i<2;i+=.15) {
    pen.moveTo(x+i,z-d/2)
    pen.lineTo(x+i-d,z+d/2)
  }
  pen.lineWidth=.014
  pen.stroke()
  pen.restore()
  for (const [cx,cz,r] of turns) {
    pen.beginPath()
    pen.arc(cx,cz,r,0,2*Math.PI)
    pen.fillStyle='#35c7bb47'
    pen.fill()
    pen.setLineDash([.108,.062])
    pen.strokeStyle=night?'#79dfd4':'#006e68'
    pen.lineWidth=.038
    pen.stroke()
  }
  pen.setLineDash([])
  const lines = night ? [[...paths[3]].reverse().concat(paths[4])] : paths
  pen.beginPath()
  for (const [first,...rest] of lines) {
    pen.moveTo(...first)
    for (const point of rest) pen.lineTo(...point)
  }
  pen.strokeStyle=night?'#ffae3988':'#ffffffed'
  pen.lineWidth=.111
  if (night) {
    pen.shadowColor='#ffab30'
    pen.shadowBlur=22
  }
  pen.stroke()
  pen.strokeStyle=night?'#ffdf83':'#235ed4'
  pen.lineWidth=.063
  pen.stroke()
  for (const [cx,cz] of night ? turns.slice(1) : [...turns,paths[1][1]]) {
    pen.beginPath()
    pen.arc(cx,cz,.095,0,Math.PI*2)
    pen.fillStyle=pen.strokeStyle
    pen.fill()
    pen.save()
    pen.strokeStyle='#fff'
    pen.lineWidth=.028
    pen.stroke()
    pen.restore()
  }
  const map = new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  const plane = new T.Mesh(new T.PlaneGeometry(sheet.width/216,sheet.height/216),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  plane.rotation.x=-Math.PI/2
  plane.position.y=.011
  return plane
}
