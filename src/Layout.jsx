import { Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
      <Outlet />
    </div>
  )
}