import * as T from 'three';
import {beam, box, paint} from './machines/parts.js';
import {createTruck} from './machines/truck.js';
import {createLog} from './machines/log.js';
import {createRailCrane} from './machines/crane.js';
import {createConveyor} from './machines/conveyor.js';
import {createGradingStation} from './machines/grading.js';

export function ramp(time, from, to) {
  const p = Math.max(0, Math.min(1, (time - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

export function createYard() {
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight('#fff4d9', '#9caeb3', 2.35));
  const sun = new T.DirectionalLight('#fff0d3', 2.7);
  sun.position.set(-5, 11, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, far: 32});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .025;
  scene.add(sun);

  box(scene, 0, -.16, 0, 11.2, .30, 7.65, '#b9c7c2');
  box(scene, 0, .003, 1.65, 10.9, .02, 2.43, '#91a2a0');
  for (let x = -5; x <= 5; x += .95) {
    box(scene, x, .025, 2.70, .54, .014, .065, '#e5e1ca');
    for (const z of [-3.2, 3.15]) box(scene, x, .06, z, .22, .10, .55, '#718383');
  }
  // Perimeter markings keep the loading platform readable from overhead.
  for (let x = -5.05; x < 5.2; x += .42) {
    box(scene, x, -.10, 3.833, .20, .115, .02, paint.ink);
  }
  const truck = createTruck();
  const crane = createRailCrane();
  const conveyor = createConveyor();
  conveyor.position.set(1.65, 0, -1.75);
  const station = createGradingStation();
  station.group.position.set(-2.45, 0, 2.95);
  const sample = createLog();
  scene.add(truck.group, crane.group, conveyor, station.group, sample);
  const band = box(scene, 0, 0, 0, .10, .50, .50, '#ee6535');
  scene.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  const scan = beam(scene, [-2.45, 1.82, 2.95], [-.80, 2.03, 1.55], .035, '#e85828');

  function pose(time, hasMismatch) {
    const truckX = -2.6 + 2.65 * ramp(time, 0, 2.55);
    truck.group.position.set(truckX, 0, 1.55);
    const transfer = ramp(time, 8.25, 10.00);
    const release = ramp(time, 10.85, 11.75);
    const delivery = ramp(time, 11.7, 15.55);
    const trolleyZ = 1.55 - 3.30 * transfer;
    const bridgeX = .05 + .72 * transfer;
    const height = 2.03 + .79 * ramp(time, 7.35, 8.20) - 1.51 * ramp(time, 10.00, 10.85);
    const gripHeight = height + .86 * (1 - ramp(time, 5.7, 7.35)) + 1.23 * release;
    crane.move(bridgeX, trolleyZ, gripHeight);
    sample.position.set(time < 7.35 ? truckX : bridgeX + 2.55 * delivery, height, trolleyZ);
    band.visible = hasMismatch && time >= 3.65;
    band.position.copy(sample.position);
    band.position.x += 1.14;
    scan.visible = time >= 3.45 && time <= 6.65;
    station.setDetected(hasMismatch && time >= 3.65);
  }
  return {scene, truck, pose};
}
