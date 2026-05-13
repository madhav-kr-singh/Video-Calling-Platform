import { Routes, Route, Navigate } from 'react-router-dom'
import Join from './pages/Join'
import Room from './pages/Room'
import History from './pages/History'

export default function App() {
  return (
    <div className="min-h-screen bg-[#060610] font-[Inter,sans-serif] text-white">
      <Routes>
        <Route path="/" element={<Join />} />
        <Route path="/room/:id" element={<Room />} />
        <Route path="/history" element={<History />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
