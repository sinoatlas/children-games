import * as T from 'three'
import { V, group, mesh, ring, light, seed } from './shapes.js'
import { terrain, curve, slope } from './scenery.js'
import { roadster } from './car.js'
import { soft, littleStar, note, imp } from './tokens.js'
import { travel } from './round.js'

const laneWidth = 2.36, velocity = 8
const smooth = T.MathUtils.smoothstep
export function createView(canvas, skies, reduce) {
  const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true})
  renderer.setClearColor(0,0)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(52,1,.1,134)
  const sun = new T.DirectionalLight(0xffedd7, 2.02)
  sun.position.set(-6,9,4)
  const edge = new T.DirectionalLight(0x82edff,1.9)
  edge.position.set(4,5,-7)
  scene.add(sun,edge,new T.HemisphereLight(0xfff1ff,0xbecfff,1.76))
  scene.fog = new T.Fog(0xf4cfec,18,82)
  const mist = [0xffd7df,0x92d3fc,0x5b68ad].map(c=>new T.Color(c))
  const land = terrain(), hero = group(scene)
  // Fade the far end into the painted panorama by depth, keeping nearby
  // towers solid even when their tops extend above the horizon.
  const materials=new Set()
  land.parent.traverse(node=>{if(node.material)materials.add(node.material)})
  for(const m of materials){
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
        '#include <fog_fragment>\n gl_FragColor *= 1.0 - smoothstep(36.0, 74.0, vFogDepth);')
    }
  }
  scene.add(land.parent)
  const drive = roadster(hero)
  const shadow = new T.MeshBasicMaterial({map:soft,color:0x16264e,transparent:true,opacity:.81,depthWrite:false})
  mesh(hero,new T.PlaneGeometry(3.95,5.1),shadow,0,.046,.128).rotation.x=-Math.PI/2
  const shadowSmall = new T.PlaneGeometry(1.9,1.25)
  function token(obj, color) {
    const track = group(scene)
    const pad = ring(track,light(color),0,.068,0,.622,.032)
    pad.rotation.x = -Math.PI/2
    mesh(track,shadowSmall,shadow,0,.043,0).rotation.x = -Math.PI/2
    track.add(obj)
    return {track,obj}
  }
  // Recycle a fixed number of models, including across restarts.
  const pool = Array.from({length:4},()=>({
    star:token(littleStar(),0xffb000), note:token(note(),0xff438e),
    bat:token(imp(false),0x8113be), puff:token(imp(true),0xf71c4c)
  }))
  const random = seed(108), particles = new Float32Array(300*3)
  for (let i=0; i<particles.length; i+=3) {
    particles[i] = random()*32-16
    particles[i+1] = random()*14
    particles[i+2] = random()*40
  }
  const snow = new T.BufferGeometry()
  const points = new T.BufferAttribute(particles.slice(),3)
  snow.setAttribute('position',points)
  const flakes = new T.Points(snow,new T.PointsMaterial({size:.138,map:soft,transparent:true,depthWrite:false,opacity:.9,fog:false}))
  flakes.frustumCulled = false
  scene.add(flakes)
  const vec=V(0,0,0)
  let w,h,eyeY,eyeZ,tilt,offset,quality=1
  const targets=[]
  function resize() {
    w = innerWidth; h = innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.9,Math.sqrt(2100000/(w*h))) * quality)
    renderer.setSize(w,h,false)
    const a = w/h, portrait = Math.min(1,Math.max(0,(1.08-a)/.58))
    const tan = .48 + portrait*.206
    // Keep both outside lanes and the rear wheels in frame on narrow phones.
    const dist = Math.max(9.6, 4.19/(a*tan))
    const rear = Math.atan2(1.52*(.45+portrait*.20),dist-1.52*(.89-portrait*.14))
    const pitch = .532 + portrait*.192
    eyeY = Math.sin(pitch)*dist; eyeZ = Math.cos(pitch)*dist
    tilt = Math.atan(tan*.615)
    offset = .5 + Math.tan(pitch+rear-tilt)/(2*tan) - (.913-portrait*.094)
    camera.fov = Math.atan(tan)*360/Math.PI
    camera.setViewOffset(w,h,0,offset*h,w,h)
  }
  resize()
  function draw(round) {
    const {time,x,lane,rows,next}=round, s=time*velocity, turn=lane-x
    const t=reduce?0:time
    const a=smooth(time,16.8,20.8), b=smooth(time,37.2,41.2)
    skies[1].style.opacity=a
    skies[2].style.opacity=b
    scene.fog.color.copy(mist[0]).lerp(mist[1],a).lerp(mist[2],b)
    const cx=curve(s), yaw=Math.atan(slope(s))
    land.update(s)
    hero.position.set(cx+x*laneWidth,.015,-s)
    hero.rotation.y=-yaw-turn*.26
    hero.scale.setScalar(.88)
    drive(t,s,turn)
    camera.position.set(cx-Math.sin(yaw)*eyeZ,eyeY,-s+Math.cos(yaw)*eyeZ)
    camera.rotation.set(-tilt,-yaw,0,'YXZ')
    camera.updateMatrixWorld()
    targets.length=0
    for (const slot of pool) for (const p of Object.values(slot)) p.track.visible=false
    for(let i=next; i<rows.length; i++){
      const row=rows[i], dt=row.at-time
      if (dt>travel) break
      const distance=dt*velocity+1.5, z=s+distance
      const slot=pool[i%pool.length]
      const place=({track,obj},line,good)=>{
        track.visible=true
        track.position.set(curve(z)+line*laneWidth,0,-z)
        const lift = (1-smooth(dt,.03,.68))*(1-smooth(Math.abs(line-x),.08,.86))
        obj.position.y=1.12+.084*Math.sin(4*t+i)+lift*1.42
        obj.scale.setScalar((1.14+.31*smooth(dt,0,2.3)) * smooth(travel-dt,0,.21))
        obj.quaternion.copy(camera.quaternion)
        obj.rotateZ(.116*Math.sin(t*3.7+i))
        obj.blink?.(t+i)
        obj.flap?.(t)
        if (good) {
          vec.copy(obj.position).add(track.position).project(camera)
          targets.push({x:(1+vec.x)*w/2,y:(1-vec.y)*h/2,lane:line})
        }
      }
      place(slot[row.kind],row.lane,true)
      if (row.foe != null) place(row.character?slot.puff:slot.bat,row.foe,false)
    }
    flakes.visible=!reduce
    if(!reduce){
      flakes.position.set(cx,0,-s)
      for(let i=1;i<particles.length;i+=3){
        points.array[i]=(particles[i]+140-time*(.26+(i%7)*.071))%14-.2
        points.array[i+1]=(particles[i+1]+s)%40-30
      }
      points.needsUpdate=true
    }
    renderer.render(scene,camera)
  }
  return {
    draw,resize,targets,
    lowerResolution(){ if(quality>.74){quality-=.14;resize()} },
    position(){
      vec.copy(hero.position)
      vec.y=1.42
      vec.project(camera)
      const center=(1+vec.x)*w/2
      const side=center>w*.54?-1:1
      return [center+side*Math.min(w*.236,h*.209),(1-vec.y)*h/2]
    }
  }
}
