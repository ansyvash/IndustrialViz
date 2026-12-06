import {Group} from 'three';
import {box, cylinder, paint} from './parts.js';

export function createConveyor(length = 7) {
  const group = new Group();
  for (const z of [-.55, .55]) {
    box(group, 0, .88, z, length, .28, .13, '#3d7775');
    for (const x of [-length*.4, 0, length*.4]) box(group, x, .40, z, .14, .80, .14, paint.steel);
  }
  for (let x = -length/2 + .16; x < length/2; x += .30) {
    cylinder(group, x, .98, 0, .105, 1.03, 'z', '#97a7a3', 10);
  }
  return group;
}
