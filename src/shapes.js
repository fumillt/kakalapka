import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const materials = new Map(), geometries = new Map();
const sphere = new T.SphereGeometry(1, 24, 16);
const unit = new T.BoxGeometry();
const plane = new T.PlaneGeometry();
export const cream = 0xfff0d7, dark = 0x343043, oak = 0xac623b, brass = 0xe9aa4d, teal = 0x298d89;
export function material(paint) {
  if (paint.isMaterial) return paint;
  if (!materials.has(paint)) materials.set(paint, new T.MeshStandardMaterial({ color: paint, roughness: 0.78 }));
  return materials.get(paint);
}

export function group(parent, x = 0, y = 0, z = 0) {
  const part = new T.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

export function mesh(parent, geometry, paint, x, y, z) {
  const part = new T.Mesh(geometry, material(paint));
  part.position.set(x, y, z);
  part.castShadow = part.receiveShadow = !part.material.transparent && !part.material.isMeshBasicMaterial;
  parent.add(part);
  return part;
}

export function box(parent, paint, x, y, z, w, h, d, radius = 0) {
  if (radius) {
    const key = [w,h,d,radius].join();
    if (!geometries.has(key)) geometries.set(key, new RoundedBoxGeometry(w,h,d,2,radius));
    return mesh(parent, geometries.get(key), paint, x,y,z);
  }
  const part = mesh(parent, unit, paint, x,y,z);
  part.scale.set(w,h,d);
  return part;
}

export function oval(parent, paint, x,y,z, a,b,c) {
  const part = mesh(parent, sphere, paint, x,y,z);
  part.scale.set(a,b,c);
  return part;
}

export function cyl(parent, paint, x,y,z, top, bottom, height, sides = 28) {
  const key = "c" + [top,bottom,height,sides].join();
  if (!geometries.has(key)) geometries.set(key, new T.CylinderGeometry(top,bottom,height,sides));
  return mesh(parent, geometries.get(key), paint,x,y,z);
}

export function pipe(parent, paint, radius, points) {
  const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  return mesh(parent, new T.TubeGeometry(curve,points.length * 4,radius,8,false), paint, 0,0,0);
}

export function panel(parent, paint, x,y,z, width,height) {
  const part = mesh(parent, plane,paint,x,y,z);
  part.scale.set(width,height,1);
  return part;
}

export function texture(draw, w = 512, h = w) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

const soft = texture((ctx,w) => {
  const r = w / 2;
  const gradient = ctx.createRadialGradient(r,r,0,r,r,r);
  gradient.addColorStop(0, "#30172888");
  gradient.addColorStop(0.52, "#42241c46");
  gradient.addColorStop(1, "#31151800");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,w,w);
},128);
const shadow = new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false});
export function shade(parent,x,y,z,w,d) {
  const part = panel(parent,shadow,x,y+0.009,z,w,d);
  part.rotation.x = -Math.PI/2;
  return part;
}

// Combine static parts in local space. Animated joints and transparent layers stay separate.
export function bake(root) {
  root.updateWorldMatrix(true,true);
  const inverse = root.matrixWorld.clone().invert();
  const batches = new Map();
  root.traverse(part => {
    if (!part.isMesh || part.material.transparent) return;
    if (!batches.has(part.material)) batches.set(part.material, []);
    batches.get(part.material).push(part);
  });
  for (const [paint, parts] of batches) {
    if (parts.length < 2) continue;
    const copies = parts.map(part => {
      const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
      geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,part.matrixWorld));
      part.removeFromParent();
      return geometry;
    });
    const combined = mergeGeometries(copies);
    mesh(root, combined,paint,0,0,0);
    copies.forEach(part => part.dispose());
  }
}

export function disposeScene(root) {
  root.traverse(part => {
    if (!part.isMesh) return;
    if(part.isInstancedMesh) part.dispose();
    part.geometry.dispose();
    part.material.map?.dispose();
    part.material.dispose();
  });
  root.clear();
}
