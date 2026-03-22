import { useState, useEffect, useCallback, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Physics } from '@react-three/cannon'
import GUI from 'lil-gui'

import Floor from '../components/Floor'
import Sphere from '../components/Sphere'
import Particles from '../components/Particles'

export default function Scene() {
  const [esferas, setEsferas] = useState([])
  const [efectos, setEfectos] = useState([])

  // Usar un ref para que lil-gui siempre llame la versión más reciente
  const addSphereRef = useRef()

  // Crear una nueva esfera en posición aleatoria
  const addSphere = useCallback(() => {
    const x = (Math.random() - 0.5) * 6
    const z = (Math.random() - 0.5) * 6
    setEsferas(prev => [...prev, {
      id: Date.now(),
      position: [x, 6, z]
    }])
  }, [])

  useEffect(() => {
    addSphereRef.current = addSphere
  }, [addSphere])

  // Configurar lil-gui
  useEffect(() => {
    const gui = new GUI({ title: 'Controles' })
    const opciones = {
      'Agregar esfera': () => addSphereRef.current()
    }
    gui.add(opciones, 'Agregar esfera')
    return () => gui.destroy() 
  }, [])

  // crear efecto de partículas
  const handleHitFloor = useCallback((posicion) => {
    setEfectos(prev => [...prev, {
      id: Date.now() + Math.random(),
      position: [posicion[0], 0.05, posicion[2]] // al ras del piso
    }])
  }, [])

  // Cuando el efecto termina → quitarlo de la escena
  const removeEfecto = useCallback((id) => {
    setEfectos(prev => prev.filter(e => e.id !== id))
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas
        camera={{ position: [0, 8, 14], fov: 60 }}
        shadows
      >
        {/* Luz ambiental suave */}
        <ambientLight intensity={0.4} />
        {/* Luz direccional con sombras */}
        <directionalLight
          position={[5, 10, 5]}
          intensity={1}
          castShadow
        />

        {/* Controles de cámara */}
        <OrbitControls />

        {/* Mundo físico con gravedad */}
        <Physics gravity={[0, -9.8, 0]}>
          <Floor onClick={addSphere} />
          {esferas.map(s => (
            <Sphere
              key={s.id}
              position={s.position}
              onHitFloor={handleHitFloor}
            />
          ))}
        </Physics>

        {/* Efectos de partículas */}
        {efectos.map(e => (
          <Particles
            key={e.id}
            position={e.position}
            onDone={() => removeEfecto(e.id)}
          />
        ))}
      </Canvas>
    </div>
  )
}