import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { createHome, turns, transfer, paths } from './home.js'

const { house } = createHome()
house.updateMatrixWorld()
const bounds = []
house.traverse(mesh => {
  if (!mesh.isMesh) return
  const box = new Box3().setFromObject(mesh,true)
  if (box.max.y>1e-5) bounds.push([mesh.name || mesh.position.toArray().join(','),box])
})

function clear(x, z, radius) {
  for (const [name, {min, max}] of bounds) {
    const distance = Math.hypot(Math.max(0, min.x-x, x-max.x), Math.max(0, min.z-z, z-max.z))
    assert.ok(distance >= radius - 1e-5, `${name} 距 (${x}, ${z}) 仅 ${distance} 米`)
  }
}

test('起居、床侧、卫浴的回转区均有直径 1.50 米净空', () => {
  assert.equal(turns.length, 3)
  assert.ok(bounds.length > 30)
  for (const [x,z,r] of turns) {
    assert.equal(r, .75)
    clear(x,z,r)
  }
})

test('木地板、卫浴地砖和淋浴地面标高一致', () => {
  const floors = house.children.filter(item => item.isMesh && item.position.y<0 && item.position.y>-.15)
  assert.equal(floors.length,3)
  for (const floor of floors) assert.ok(Math.abs(new Box3().setFromObject(floor).max.y)<1e-6)
})

test('床侧转移区有 1.20 × 1.50 米连续净空，长边贴床', () => {
  const [x,z,w,d] = transfer
  assert.deepEqual([w,d], [1.2,1.5])
  const bed = bounds.find(([name]) => name === '床架')[1]
  assert.ok(Math.abs(bed.min.x-x-w/2) < 1e-5)
  assert.ok(bed.min.z <= z-d/2 && bed.max.z >= z+d/2)
  for (const [name,{min,max}] of bounds) {
    assert.ok(min.x >= x+w/2-1e-5 || max.x <= x-w/2+1e-5 ||
      min.z >= z+d/2-1e-5 || max.z <= z-d/2+1e-5, name)
  }
})

test('四条分支连接玄关主线，沿线每厘米核查 1 米通行净宽', () => {
  const [main,...branches] = paths
  assert.equal(branches.length,4)
  for (const [start] of branches) assert.ok(main.some(p => p[0] === start[0] && p[1] === start[1]))
  for (const path of paths) {
    for (let i=1; i<path.length; i++) {
      const [a,b] = path[i-1], [x,z] = path[i]
      const steps = Math.ceil(Math.hypot(x-a,z-b)*100)
      for (let n=0;n<=steps;n++) clear(a+(x-a)*n/steps,b+(z-b)*n/steps,.5)
    }
  }
})
