import {Group} from 'three';
import {box, cylinder, paint} from './parts.js';
import {createLog} from './log.js';

export function createTruck() {
  const group = new Group();
  const cab = new Group();
  cab.position.x = -2.65;
  group.add(cab);
  box(cab, 0, .92, 0, 1.36, .77, 1.45, '#247e78');
  box(cab, .08, 1.54, 0, 1.13, .64, 1.39, '#357d77');
  box(cab, -.03, 1.62, 0, 1.01, .39, 1.41, paint.glass);
  box(cab, -.49, 1.60, 0, .08, .41, 1.26, '#9bc5c4');
  box(cab, .06, 1.91, 0, 1.25, .12, 1.48, '#e1e9d9');
  box(cab, -.69, .72, 0, .12, .15, 1.48, paint.ink);
  for (const z of [-.51, .51]) box(cab, -.69, .95, z, .04, .13, .25, '#ffdc96');
  box(group, -.47, .51, 0, 5.55, .27, .97, paint.ink);
  box(group, 0, .83, 0, 3.84, .19, 1.7, paint.steel);
  for (const x of [-2.68, .91, 1.65]) for (const z of [-.73, .73]) {
    cylinder(group, x, .40, z, .39, .24, 'z', '#27363a');
    cylinder(group, x, .40, z * 1.19, .20, .05, 'z', '#99a9a8');
  }
  for (const x of [-1.45, 1.45]) for (const z of [-.79, .79]) {
    box(group, x, 1.28, z, .09, .82, .08, paint.steel);
  }
  for (const [i, z] of [-.50, 0, .50, -.25, .25].entries()) {
    const log = createLog(3.1 + .09 * (i % 3), .245, i % 2 ? '#82563b' : '#a26b46');
    log.position.set(.04 * (i % 2), i < 3 ? 1.17 : 1.60, z);
    group.add(log);
  }
  return {group, cab};
}
