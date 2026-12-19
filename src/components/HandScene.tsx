import { useLayoutEffect, useMemo, type RefObject } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import SextonCharacter, { type SextonHandle } from './sexton/SextonCharacter'

const URL = '/models/sexton/sexton_web_lite.glb'

type Props = {
  hand: RefObject<SextonHandle | null>
  turn: RefObject<THREE.Group | null>
  visible: boolean
  onReady: () => void
}

function Hand({ hand, turn, onReady }: Omit<Props, 'visible'>) {
  const { scene } = useGLTF(URL)
  const { camera, size } = useThree()

  // centre the model so it turns on the spot, and measure it to fill the canvas
  const { offset, radius } = useMemo(() => {
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3()
    scene.traverse((o) => {
      const m = o as THREE.SkinnedMesh
      if (!m.isMesh) return
      if (m.isSkinnedMesh) {
        m.computeBoundingBox()
        box.union(m.boundingBox!.clone().applyMatrix4(m.matrixWorld))
      } else box.expandByObject(m)
    })
    const c = box.getCenter(new THREE.Vector3())
    return {
      offset: [-c.x, -c.y, -c.z] as [number, number, number],
      radius: box.getSize(new THREE.Vector3()).length() / 2,
    }
  }, [scene])

  useLayoutEffect(() => {
    camera.position.set(0, radius * 2, radius * 5)
    camera.lookAt(0, 0, 0)
    camera.near = radius / 10
    camera.far = radius * 20
    ;(camera as THREE.OrthographicCamera).zoom = size.width / (radius * 2.1)
    camera.updateProjectionMatrix()
    onReady()
  }, [camera, size.width, radius, onReady])

  return (
    <group ref={turn} rotation-y={Math.PI - 0.45}>
      <SextonCharacter ref={hand} url={URL} position={offset} moveWithClip={false} pointerLook={false} />
    </group>
  )
}

export default function HandScene({ visible, ...rest }: Props) {
  return (
    <Canvas orthographic dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'} gl={{ alpha: true }}
      resize={{ offsetSize: true }} // ignore the pop-in and squash scaling when measuring
      style={{ touchAction: 'pan-y' }}>
      <hemisphereLight args={['#fff6ea', '#6b4a44', 2.2]} />
      <directionalLight position={[1, 2, 2]} intensity={2.4} />
      <directionalLight position={[-2, 1, -1]} intensity={1.6} color="#ff8a66" />
      <Hand {...rest} />
    </Canvas>
  )
}
