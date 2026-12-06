import {Group} from 'three';
import {cylinder, paint} from './parts.js';

export function createLog(length = 3.2, radius = 0.23, bark = paint.wood) {
  const group = new Group();
  cylinder(group, 0, 0, 0, radius, length, 'x', bark, 12);
  for (const side of [-1, 1]) {
    // Nested disks suggest growth rings at both cut faces.
    for (const [index, scale, color] of [[0, .91, paint.cut], [1, .59, '#b68657'], [2, .49, '#eac291'], [3, .14, '#ad7749']]) {
      cylinder(group, side * (length / 2 + .003 + index * .006), .012, 0, radius * scale, .008, 'x', color, 12);
    }
  }
  return group;
}
