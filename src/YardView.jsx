import React, {useLayoutEffect, useRef, useState} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {createYard, ramp} from './yard.js';

const WIDTH = 720;
const HEIGHT = 470;

function dispose(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of [object.material].flat().filter(Boolean)) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  for (const item of [...textures, ...materials, ...geometries]) item.dispose();
}

function fitCab(model) {
  const bounds = new T.Box3().setFromObject(model);
  const size = bounds.getSize(new T.Vector3());
  if (Math.min(size.x, size.y, size.z) <= 0) throw new Error('GLB must contain a 3D cab mesh');
  const scale = Math.min(1.5 / size.x, 1.32 / size.y, 1.5 / size.z);
  const wrapper = new T.Group();
  wrapper.add(model);
  const center = bounds.getCenter(new T.Vector3());
  wrapper.scale.setScalar(scale);
  wrapper.position.set(-center.x * scale, .60 - bounds.min.y * scale, -center.z * scale);
  return wrapper;
}

export function YardView({seconds, cameraAngle, truckCabModel, hasMismatch}) {
  const canvas = useRef(null);
  const runtime = useRef(null);
  const [revision, setRevision] = useState(0);
  useLayoutEffect(() => {
    const renderer = new T.WebGLRenderer({canvas: canvas.current, antialias: true, alpha: true, preserveDrawingBuffer: true});
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setClearColor(0, 0);
    const camera = new T.OrthographicCamera(-7.15, 7.15, 7.15*HEIGHT/WIDTH, -7.15*HEIGHT/WIDTH, .1, 80);
    const yard = createYard();
    runtime.current = {renderer, camera, ...yard};
    let active = true;
    let handle;
    if (truckCabModel) {
      handle = delayRender('Load cab GLB');
      new GLTFLoader().loadAsync(staticFile(truckCabModel)).then(({scene}) => {
        if (!active) { dispose(scene); return; }
        const cab = fitCab(scene);
        for (const child of yard.truck.cab.children) child.visible = false;
        yard.truck.cab.add(cab);
        setRevision(value => value + 1);
      }).catch(error => { if (active) cancelRender(error); });
    }
    // A loaded asset must be drawn before Remotion takes the screenshot.
    runtime.current.finishLoad = () => {
      if (handle !== undefined) { continueRender(handle); handle = undefined; }
    };
    return () => {
      active = false;
      runtime.current.finishLoad();
      dispose(yard.scene);
      renderer.dispose();
      runtime.current = null;
    };
  }, [truckCabModel]);

  useLayoutEffect(() => {
    const {renderer, camera, scene, pose, finishLoad, truck} = runtime.current;
    const angle = (cameraAngle + 4 * ramp(seconds, 0, 17)) * Math.PI / 180;
    camera.position.set(-14 * Math.sin(angle), 9.2, 14 * Math.cos(angle));
    camera.lookAt(0, 1.3, 0);
    pose(seconds, hasMismatch);
    renderer.render(scene, camera);
    if (!truckCabModel || truck.cab.children[0].visible === false) finishLoad();
  }, [seconds, cameraAngle, hasMismatch, truckCabModel, revision]);
  return <canvas ref={canvas} width={WIDTH} height={HEIGHT} style={{width: '100%', display: 'block'}}/>;
}
