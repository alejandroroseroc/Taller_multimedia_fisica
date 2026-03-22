import { Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import Scene from './Pages/Scene'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Scene />} />
      </Route>
    </Routes>
  )
}