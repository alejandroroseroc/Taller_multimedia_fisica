import { useRef, useMemo } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'

// ── Shader: anima cada partícula según uTime ──────────────────────────
const vertexShader = `
  uniform float uTime;
  attribute vec3 aVelocity;

  void main() {
    // Mover partícula con su velocidad y agregar gravedad
    vec3 pos = position + aVelocity * uTime;
    pos.y -= 5.0 * uTime * uTime;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    // Tamaño disminuye con el tiempo
    gl_PointSize = 8.0 * (1.0 - uTime);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = `
  uniform float uTime;

  void main() {
    // Forma circular descartar píxeles fuera del círculo
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    // Desvanece con el tiempo
    float alpha = 1.0 - uTime;
    gl_FragColor = vec4(1.0, 0.5, 0.1, alpha); // color naranja
  }
`

// Crear el material personalizado con drei
const ParticleMaterial = shaderMaterial(
  { uTime: 0.0 }, // uniforms
  vertexShader,
  fragmentShader
)

// Registrar para poder usarlo como JSX
extend({ ParticleMaterial })

// Componente 
const CANTIDAD = 40
const DURACION = 1.0 // segundos

export default function Particles({ position, onDone }) {
  const matRef = useRef()
  const elapsed = useRef(0)
  const terminado = useRef(false)

  // Posiciones iniciales: todas en el centro (0,0,0)
  const positions = useMemo(() => {
    return new Float32Array(CANTIDAD * 3) // lleno de ceros
  }, [])

  // Velocidades aleatorias para cada partícula
  const velocities = useMemo(() => {
    const arr = new Float32Array(CANTIDAD * 3)
    for (let i = 0; i < CANTIDAD; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 6  // velocidad en X
      arr[i * 3 + 1] = Math.random() * 5 + 1       // velocidad en Y 
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6  // velocidad en Z
    }
    return arr
  }, [])

  // Animar con useFrame
  useFrame((_, delta) => {
    if (terminado.current || !matRef.current) return

    elapsed.current += delta
    const t = Math.min(elapsed.current / DURACION, 1.0)
    matRef.current.uTime = t

    // Cuando termina la animación, avisar al padre
    if (elapsed.current >= DURACION) {
      terminado.current = true
      onDone?.()
    }
  })

  return (
    <points position={position}>
      <bufferGeometry>
        {/* Posiciones iniciales */}
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        {/* Velocidades de cada partícula */}
        <bufferAttribute
          attach="attributes-aVelocity"
          args={[velocities, 3]}
        />
      </bufferGeometry>
      <particleMaterial
        ref={matRef}
        transparent
        depthWrite={false}
      />
    </points>
  )
}