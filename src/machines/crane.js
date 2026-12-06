import {Group} from 'three';
import {box, beam, cylinder, paint} from './parts.js';

export function createRailCrane() {
  const group = new Group();
  const bridge = new Group();
  group.add(bridge);
  for (const z of [-3.2, 3.15]) {
    box(group, 0, .16, z, 9.8, .11, .22, paint.steel);
    for (const x of [-.85, .85]) {
      cylinder(bridge, x, .34, z, .20, .23, 'z', paint.ink);
      beam(bridge, [x, .42, z], [x * .55, 3.82, z], .15, paint.orange);
    }
    box(bridge, 0, .52, z, 2.26, .20, .39, paint.ink);
    box(bridge, 0, 3.72, z, 1.30, .26, .46, paint.orange);
  }
  for (const x of [-.41, .41]) {
    box(bridge, x, 3.92, 0, .20, .31, 6.85, paint.orange);
    box(bridge, x, 4.11, 0, .25, .08, 6.85, '#ff9753');
  }
  for (let z = -3; z <= 3; z += .75) box(bridge, 0, 3.95, z, .84, .10, .1, paint.ink);
  const trolley = new Group();
  bridge.add(trolley);
  box(trolley, 0, 3.70, 0, 1.10, .29, .63, paint.ink);
  const cable = box(trolley, 0, 0, 0, .065, 1, .065, paint.ink);
  const grip = new Group();
  trolley.add(grip);
  box(grip, 0, .42, 0, .40, .16, .36, paint.orange);
  for (const sign of [-1, 1]) {
    beam(grip, [0,.42,0], [0,.16,sign*.28], .09, paint.ink);
    beam(grip, [0,.16,sign*.28], [0,-.04,sign*.21], .08, paint.ink);
  }
  return {group, move(x, z, height) {
    bridge.position.x = x;
    trolley.position.z = z;
    grip.position.y = height;
    const top = height + .48;
    cable.scale.y = 3.58 - top;
    cable.position.y = (3.58 + top) / 2;
  }};
}
