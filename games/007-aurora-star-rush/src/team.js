import * as T from 'three'
import {group,mesh,cyl,ring,light,star,gold,bake} from './shapes.js'
import {driver} from './drivers.js'
import {roadster} from './car.js'
import {mount} from './mount.js'
import {sled} from './sled.js'
import {soft} from './tokens.js'

// The garage, thumbnails and gameplay share the same four rigs and four seats.
// Reparenting a driver keeps its pose relative to the selected ride.
export function team(hero){
  const drivers=Array.from({length:4},(_,i)=>{
    const model=new T.Group()
    return {model,pose:driver(model,i)}
  })
  const rides=[roadster,(g,s)=>mount(g,s,true),(g,s)=>mount(g,s,false),sled].map(build=>{
    const model=group(hero),seat=new T.Group()
    return {model,seat,pose:build(model,seat)}
  })
  let current, rider, saddle
  function select(person,vehicle){
    current=rides[vehicle]
    rider=drivers[person]
    saddle=vehicle===1||vehicle===2
    for (const {model} of rides) model.visible=model===current.model
    for (const d of drivers) d.model.removeFromParent()
    current.seat.add(rider.model)
    rider.model.scale.setScalar(saddle?.92:1)
  }
  function move(t,d,turn,speed){
    current.pose(t,d,turn,speed)
    rider.pose(t,turn,saddle,speed/8-1)
  }
  // Render the icons with the existing WebGL context once, then release the
  // thumbnail canvas. No extra GPU context or external picture downloads.
  function thumbnails(renderer,scene,resize){
    const cam=new T.OrthographicCamera(-1,1,1,-1,.01,24)
    const sceneRoot=group(scene)
    const create=(item,angle,target,radius)=>{
      sceneRoot.add(item)
      cam.position.set(Math.sin(angle)*7,target+.98,-Math.cos(angle)*7)
      cam.lookAt(0,target,0)
      cam.zoom=1/radius
      cam.updateProjectionMatrix()
      renderer.render(scene,cam)
      item.removeFromParent()
      return renderer.domElement.toDataURL()
    }
    renderer.setPixelRatio(1)
    renderer.setSize(176,176,false)
    const heads=drivers.map(({model,pose},i)=>{
      pose(0,0)
      model.scale.setScalar(1)
      return create(model,-.13,i===0?1.097:.924,i===0?.847:.72)
    })
    const vehicles=rides.map(({model,pose},i)=>{
      model.visible=true
      pose(0,0,0,0)
      const image=create(model,-.994,[.831,1.735,1.422,.725][i],[1.95,1.94,1.68,2.02][i])
      hero.add(model)
      return image
    })
    sceneRoot.removeFromParent()
    resize()
    return [heads,vehicles]
  }
  return {select,move,thumbnails}
}

export function showroom(race){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,40)
  for (const lightSource of race.children.filter(n=>n.isLight))scene.add(lightSource.clone())
  const front=new T.DirectionalLight(0xffebd3,1.23)
  front.position.set(-2,4,-7)
  scene.add(front)
  const base=group(scene)
  cyl(base,0x5688e9,0,-.291,0,2.64,2.334,.471,72)
  cyl(base,0xb6edff,0,-.068,0,2.605,2.63,.125,72)
  for(const [y,c] of [[-.185,gold],[-.03,light(0xd5ffff)]]){
    ring(base,c,0,y,0,2.617,.035).rotation.x=-Math.PI/2
  }
  for(let i=0;i<26;i++){
    const a=i*Math.PI/13
    star(base,light(0xfff4bf),2.553*Math.sin(a),-.327,2.553*Math.cos(a),.082,4).rotation.y=a
  }
  bake(base)
  mesh(scene,new T.PlaneGeometry(4.45,4.72),new T.MeshBasicMaterial({map:soft,color:0x18254c,transparent:true,opacity:.72,depthWrite:false}),0,.014,.018).rotation.x=-Math.PI/2
  function paint(renderer,hero,party,rect,ride){
    const height=rect.height, width=rect.width
    const radius=Math.max(2.55,3.018*height/width)
    cam.top=radius
    cam.bottom=-radius
    cam.right=radius*width/height
    cam.left=-cam.right
    const aim=ride===1||ride===2?1.303:1.105
    cam.position.set(-8,aim+3.044,-7.465)
    cam.lookAt(0,aim,0)
    cam.setViewOffset(width,height,-rect.left,-rect.top,innerWidth,innerHeight)
    cam.updateProjectionMatrix()
    scene.add(hero)
    hero.position.set(0,.027,0)
    hero.rotation.set(0,0,0)
    hero.scale.setScalar(1.02)
    party.move(.18,0,0,0)
    renderer.render(scene,cam)
  }
  return {paint,scene}
}
