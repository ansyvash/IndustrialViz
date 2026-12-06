import {Group} from 'three';
import {box, paint} from './parts.js';

export function createGradingStation() {
  const group = new Group();
  box(group, 0, .12, 0, .64, .24, .58, paint.ink);
  box(group, 0, .99, 0, .12, 1.66, .12, paint.steel);
  box(group, 0, 1.81, 0, .70, .54, .27, paint.ink);
  const indicator = box(group, 0, 1.82, .15, .52, .31, .04, '#a8d3bf');
  return {group, setDetected(value) {
    indicator.material.color.set(value ? '#ff7a3d' : '#a8d3bf');
  }};
}
