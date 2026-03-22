import { usePlane } from '@react-three/cannon'

// El piso estático de la escena
export default function Floor({ onClick }) {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0], // horizontal
    position: [0, 0, 0],
    type: 'Static',
  }))

  return (
    <mesh ref={ref} receiveShadow onClick={onClick}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#444444" />
    </mesh>
  )
}