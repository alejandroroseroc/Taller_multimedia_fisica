import { useRef, useEffect } from 'react'
import { useSphere } from '@react-three/cannon'

export default function Sphere({ position, onHitFloor }) {
  // Ref posición actual de la esfera
  const posRef = useRef([...position])
  // Evitar que el evento se dispare muchas veces seguidas
  const lastCollide = useRef(0)
  // Guardar la función en un ref para no tener closures viejos
  const onHitFloorRef = useRef(onHitFloor)

  useEffect(() => {
    onHitFloorRef.current = onHitFloor
  }, [onHitFloor])

  // Crear la esfera física
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position,
    restitution: 0.3, // rebote suave
    onCollide: () => {
      const now = Date.now()
      // Solo disparar si pasaron más de 400ms desde la última colisión
      if (now - lastCollide.current < 400) return
      lastCollide.current = now
      onHitFloorRef.current?.([...posRef.current])
    },
  }))

  // Suscribirse a la posición para tenerla actualizada
  useEffect(() => {
    const unsub = api.position.subscribe(p => {
      posRef.current = [...p]
    })
    return unsub
  }, [api])

  // fuerza hacia arriba
  const handleClick = (e) => {
    e.stopPropagation() // evitar queactive el clic del piso
    api.applyImpulse([0, 8, 0], [0, 0, 0])
  }

  return (
    <mesh ref={ref} castShadow onClick={handleClick}>
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshStandardMaterial color="royalblue" />
    </mesh>
  )
}