import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {TimberFilm} from './TimberFilm.jsx';
import defaults from '../examples/hors.json';
import {estimate} from './economics.js';

function metadata({props}) {
  estimate(props);
  if (!Number.isFinite(props.cameraAngle) || Math.abs(props.cameraAngle) > 50) {
    throw new Error('cameraAngle must be between -50 and 50 degrees');
  }
  if (typeof props.truckCabModel !== 'string' || (props.truckCabModel && !/^models\/(?:[\w-]+\/)*[\w-]+\.glb$/i.test(props.truckCabModel))) {
    throw new Error('truckCabModel must be empty or a models/name.glb path under public/');
  }
  return {props};
}
const Root = () => <Composition id="HORS-Timber" component={TimberFilm} width={720} height={1280}
  fps={24} durationInFrames={504} defaultProps={defaults} calculateMetadata={metadata}/>;
registerRoot(Root);
