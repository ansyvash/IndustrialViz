import * as T from 'three';

export const paint = {ink: '#233f49', steel: '#63828a', light: '#b9c6bf', orange: '#ee6535', glass: '#307388', wood: '#956548', cut: '#eac291'};
export function mesh(parent, geometry, color, x, y, z) {
  const object = new T.Mesh(geometry, new T.MeshStandardMaterial({color, roughness: 0.82, flatShading: true}));
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
export function box(parent, x, y, z, width, height, depth, color) {
  return mesh(parent, new T.BoxGeometry(width, height, depth), color, x, y, z);
}
export function cylinder(parent, x, y, z, radius, length, axis, color, sides = 16) {
  const object = mesh(parent, new T.CylinderGeometry(radius, radius, length, sides), color, x, y, z);
  if (axis === 'x') object.rotation.z = Math.PI / 2;
  if (axis === 'z') object.rotation.x = Math.PI / 2;
  return object;
}
export function beam(parent, a, b, width, color) {
  const start = new T.Vector3(...a);
  const end = new T.Vector3(...b);
  const obj = box(parent, 0, 0, 0, width, start.distanceTo(end), width, color);
  obj.position.copy(start).lerp(end, 0.5);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize());
  return obj;
}
