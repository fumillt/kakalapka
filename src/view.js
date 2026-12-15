import * as T from "three";
import {group,mesh,oval,pipe,disposeScene} from "./shapes.js";
import {makeRoom,exitModel} from "./room.js";
import {makeCat} from "./cat.js";
import {makeObject} from "./models.js";
import {stainModel,liquidView} from "./liquid-view.js";
import {canExit,nearby} from "./raid.js";
import {makeEvents} from "./events.js";
import {makeTaxi} from "./taxi.js";
import {cover,cylinder} from "./scenes.js";

function marker(root, color) {
  const sign=group(root);
  const gold = new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0.36});
  const gem=mesh(sign,new T.OctahedronGeometry(0.132),gold,0,0,0);
  gem.scale.y=1.38;
  const ring=mesh(sign,new T.TorusGeometry(0.212,0.017,6,28),new T.MeshBasicMaterial({color:0xfff6d4}),0,0,0);
  ring.rotation.x=-0.16;
  return sign;
}

function finishScene(root,s,door) {
  const exitX=s.exitX;
  const end=group(root,exitX,0,0);
  if(s.chapter.doctor) {
    end.position.z=1.56;
    for(let i=0;i<3;i++) oval(end,0x70412a,0,i*0.124+0.091,0,0.29-i*0.065,0.115,0.21-i*0.039);
    end.visible=false;
  }
  const arms=group(root);
  if(s.chapter.carrier) {
    for(const side of [-1,1]) {
      const arm=group(arms);
      pipe(arm,0xe29d78,0.145,[[0,0,0],[side*1,0.44,0],[side*13,1.13,0]]);
      oval(arm,0xe29d78,0,0,0,0.211,0.25,0.174);
      for(let i=0;i<3;i++) oval(arm,0xf1ad82,-side*0.125,i*0.126-0.111,0.106,0.19,0.057,0.074);
    }
  }
  return (width,center)=>{
    const t=s.finish;
    if(s.chapter.carrier) {
      const open=canExit(s);
      door.position.y=open ? Math.max(0,1.34-t*3.8) : 0;
      const lift=2.8*T.MathUtils.smoothstep(t,1.21,2.38);
      door.parent.position.y=lift;
      arms.visible=t>0.42;
      arms.children.forEach((arm,i)=>{
        const side=i?1:-1;
        arm.position.set(T.MathUtils.lerp(center+side*(width/2+1),exitX+side*1.022,
          T.MathUtils.smoothstep(t,0.42,1.2)),0.85+lift,0.54);
      });
    } else if(s.chapter.doctor) {
      end.visible=t>0.28;
      if(t) end.position.x=s.x-s.facing*0.81;
      end.scale.setScalar(T.MathUtils.smoothstep(t,0.28,0.59));
    } else {
      door.rotation.y=canExit(s)?-1.31:0;
    }
  };
}

export function makeView(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  scene.background=new T.Color(0x9acabf);
  const camera=new T.OrthographicCamera(-8,8,4,-4,0.1,80);
  const root=group(scene);
  const sun=new T.DirectionalLight(0xffe6cc,2.13);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-12,top:12,near:0.2,far:45});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-0.00028;
  sun.shadow.normalBias=0.029;
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffaff,0xffddd8,1.67));
  const bounce=new T.DirectionalLight(0xfff4e3,1.05);
  bounce.position.set(1,4,-3);
  scene.add(bounce);
  let width,height,center,level,animateCat,ending,exitSign,events,display,aspect;
  let scenery=[];
  let visuals=[],drawLiquid;

  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, 1850/w,1650/h));
    renderer.setSize(w,h,false);
    aspect=w/h;
    width=T.MathUtils.clamp(8.47*aspect,6.45,22.4);
    height=width/aspect;
    camera.left=-width/2;
    camera.right=width/2;
    camera.top=height/2;
    camera.bottom=-height/2;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function present(mode) {
    disposeScene(root);
    scene.fog=null;
    visuals=[];drawLiquid=null;scenery=[];
    animateCat=ending=events=exitSign=null;
    sun.position.set(0,9,5.4);
    sun.target.position.set(mode==="home"?5:0,0,0);
    display=mode==="home"?cover(scene,root):mode==="result"?cylinder(scene,root):mode==="trip"?makeTaxi(scene,root):null;
  }
  function load(s) {
    present(s.trip?"trip":"play");
    level=s;
    if(s.trip) return;
    scene.background.set(s.chapter.colors[0]);
    const windows=makeRoom(root,s);
    events=makeEvents(root,s);
    visuals=s.props.map(item=>{
      const cloth=item.kind==="curtain";
      const {p,height:top}=cloth?{p:windows.get(item),height:2.56}:makeObject(root,item,s.chapter);
      const sign=item.required?marker(root,0xffba24):null;
      return {p,item,sign,top,paint:stainModel(p,item),cloth};
    });
    exitSign=marker(root,0x91f58b);
    const door=exitModel(root,s);
    if(s.chapter.car) root.traverse(p=>{if(p.material?.map?.userData.ride) scenery.push(p.material.map);});
    ending=finishScene(root,s,door);
    animateCat=makeCat(root,s.chapter.carrier?door.parent:null);
    drawLiquid=liquidView(root);
    center=width/2;
    draw(0);
  }

  function draw(dt) {
    const s=level;
    if(!s) return;
    if(s.trip) {
      renderer.render(scene,display(s.trip,aspect));
      return;
    }
    const t=s.time;
    events();
    for(const map of scenery) map.offset.x=t*0.105+(map.repeat.x<1?1.54:0);
    const exitX=s.exitX;
    const edge=Math.min(width/2,(exitX+1.75)/2);
    const focus=T.MathUtils.clamp(s.x,edge,exitX+1.75-edge);
    center=T.MathUtils.clamp(T.MathUtils.damp(center,focus,12,dt),edge,exitX+1.75-edge);
    const closeup=(s.chapter.carrier || s.chapter.doctor) ? T.MathUtils.smoothstep(s.finish,0,0.5) : 0;
    center=T.MathUtils.lerp(center,exitX-(s.chapter.doctor?0.58:0),closeup);
    const zoom=1+closeup*(s.chapter.carrier?0.41:0.26);
    if(camera.zoom!==zoom) {
      camera.zoom=zoom;
      camera.updateProjectionMatrix();
    }
    const viewY=T.MathUtils.lerp(height*(height>9?0.222:0.172)+Math.max(0,s.y+2.55-height*0.59),
      (s.chapter.carrier?1.32:1.04)+(s.chapter.carrier?1.65*T.MathUtils.smoothstep(s.finish,1.21,2.38):0),closeup);
    camera.position.set(center,viewY+5.25,20);
    camera.lookAt(center,viewY,0);
    // Keep the light fixed in world space so the shadows don't crawl as the camera follows.
    sun.position.set(7,10,5.4);
    sun.target.position.set(12,0,0);
    const current=nearby(s);
    for(const {p,item,sign,top,paint,cloth} of visuals) {
      const wave=Math.sin(t*3.6+item.x);
      const active=item===current;
      paint(active,wave);
      if(cloth) p.rotation.z=(active?0.018:0.005)*wave;
      if(!sign) continue;
      sign.visible=!item.marked;
      const offset=active && !cloth ? Math.max(item.y+top,s.y+1.94) : item.y+top;
      sign.position.set(item.x,offset+0.349+wave*0.055,0.28);
      sign.children[0].rotation.y=t*1.71;
      sign.scale.setScalar(active?1.19:0.92);
    }
    exitSign.visible=canExit(s) && !s.finish;
    exitSign.position.set(exitX,s.chapter.carrier?2.36:3.98+Math.sin(t*3)*0.07,-0.41);
    ending(width/zoom,center);
    animateCat(s,dt);
    drawLiquid(s);
    renderer.render(scene,camera);
  }
  return {load,draw,resize,present,
    home:dt=>renderer.render(scene,display(dt,aspect)),
    result:(pct,t)=>renderer.render(scene,display(pct,t,aspect))};
}
