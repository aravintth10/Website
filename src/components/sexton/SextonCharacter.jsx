// SextonCharacter.jsx — React Three Fiber component for the Sexton GLB.
// deps: three, @react-three/fiber, @react-three/drei  (drei's useGLTF decodes meshopt + Draco itself)
//
// <SextonCharacter state="Walk" />                       declarative state switching
// ref.current.play("React")                              imperative one-shots
// ref.current.setCurl("index", 0.8)                      live finger curl 0..1 (adds on top of the clip)
// ref.current.setLook(x, y)                              wrist / palm aim, -1..1 (e.g. from the pointer)
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { SEXTON_CLIPS } from './sextonClips';

const DIGITS = ['thumb', 'index', 'middle', 'ring', 'little'];
const CURL = [1.15, 1.35, 0.75];                        // radians at curl = 1 for joints _01, _02, _03
const AX = new THREE.Vector3(1, 0, 0), AZ = new THREE.Vector3(0, 0, 1);
const q = new THREE.Quaternion();
const poseGroup = (name) => (SEXTON_CLIPS[name]?.pose ?? 'stand').split('->').pop();

const SextonCharacter = forwardRef(function SextonCharacter(
  { url = '/models/sexton_web.glb', state = 'Idle', fade = 0.35, after = 'Idle',
    moveWithClip = true, pointerLook = true, onClipFinished, ...props }, ref) {
  const { scene, animations } = useGLTF(url);
  const model = useMemo(() => cloneSkinned(scene), [scene]);
  const root = useRef();
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model]);
  const current = useRef(null);                        // { name, action }
  const queue = useRef([]);
  const curl = useRef(Object.fromEntries(DIGITS.map((d) => [d, 0])));
  const look = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const bones = useMemo(() => {
    const b = {}; model.traverse((o) => { if (o.isBone) b[o.name] = o; });
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    return b;
  }, [model]);

  const start = (name) => {
    const clip = THREE.AnimationClip.findByName(animations, name);
    if (!clip) return console.warn('Sexton: no clip', name);
    const meta = SEXTON_CLIPS[name];
    const action = mixer.clipAction(clip);
    action.reset();
    action.setLoop(meta.loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    action.clampWhenFinished = !meta.loop;
    action.play();
    if (current.current && current.current.action !== action) current.current.action.crossFadeTo(action, fade, false);
    current.current = { name, action };
  };

  // route through Stop / Rise when the requested clip lives in the other pose family
  const request = (name) => {
    const from = current.current ? poseGroup(current.current.name) : 'stand';
    const to = (SEXTON_CLIPS[name]?.pose ?? 'stand').split('->')[0];
    queue.current = [];
    if (from === 'stand' && to === 'rest' && name !== 'Stop') { queue.current = [name]; start('Stop'); }
    else if (from === 'rest' && to === 'stand' && name !== 'Rise') { queue.current = [name]; start('Rise'); }
    else start(name);
  };

  useEffect(() => {
    const onFinished = (e) => {
      const name = e.action.getClip().name;
      onClipFinished?.(name);
      const next = queue.current.shift() ?? (name === 'Stop' ? 'Rest' : name === 'Rise' ? 'Idle' : after);
      request(next);
    };
    mixer.addEventListener('finished', onFinished);
    return () => mixer.removeEventListener('finished', onFinished);
  }, [mixer, after]);

  useEffect(() => { if (current.current?.name !== state) request(state); }, [state]);
  useEffect(() => () => mixer.stopAllAction(), [mixer]);

  useImperativeHandle(ref, () => ({
    play: request,
    setCurl: (digit, v) => { curl.current[digit] = THREE.MathUtils.clamp(v, 0, 1); },
    setLook: (x, y) => { look.current.x = x; look.current.y = y; },
    get clip() { return current.current?.name; },
    mixer, bones, object: root,
  }));

  useFrame((s, dt) => {
    dt = Math.min(dt, 1 / 20);
    mixer.update(dt);                                   // 1) clip pose

    // 2) in-place locomotion: move / turn the whole group with the active loop's weight
    if (moveWithClip && root.current) {
      for (const a of mixer._actions) {
        const m = SEXTON_CLIPS[a.getClip().name]; const w = a.getEffectiveWeight();
        if (!m || !w || !a.isRunning()) continue;
        if (m.speed) root.current.translateZ(-m.speed * w * dt);     // model faces -Z, metres in model space
        if (m.turnDegPerSec) root.current.rotation.y += THREE.MathUtils.degToRad(m.turnDegPerSec) * w * dt;
      }
    }

    // 3) additive interaction on top of the clip (local bone axes: -X curls / pitches down)
    const L = look.current;
    if (pointerLook) { L.x = s.pointer.x; L.y = s.pointer.y; }
    L.sx += (L.x - L.sx) * Math.min(1, dt * 4); L.sy += (L.y - L.sy) * Math.min(1, dt * 4);
    if (bones.palm) {
      bones.palm.quaternion.multiply(q.setFromAxisAngle(AX, L.sy * 0.22));
      bones.palm.quaternion.multiply(q.setFromAxisAngle(AZ, -L.sx * 0.3));
    }
    if (bones.cuff) bones.cuff.quaternion.multiply(q.setFromAxisAngle(AZ, L.sx * 0.15));
    for (const d of DIGITS) {
      const c = curl.current[d]; if (!c) continue;
      for (let i = 0; i < 3; i++) bones[`${d}_0${i + 1}`]?.quaternion.multiply(q.setFromAxisAngle(AX, -c * CURL[i]));
    }
  });

  return (
    <group ref={root} {...props}>
      <primitive object={model} />
    </group>
  );
});

export default SextonCharacter;
useGLTF.preload('/models/sexton_web.glb');
