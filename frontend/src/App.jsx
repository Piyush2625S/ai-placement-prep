import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Landing from './pages/Landing'
import Login     from './pages/Login'
import Signup    from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Session   from './pages/Session'
import Resume    from './pages/Resume'
import NotFound  from './pages/NotFound'

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function App() {
  const location = useLocation()
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login"     element={<Login />} />
      <Route path="/signup"    element={<Signup />} />
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Dashboard key={location.key} />
        </PrivateRoute>
      } />
      <Route path="/session"   element={<PrivateRoute><Session /></PrivateRoute>} />
      
      <Route path="/resume"    element={<PrivateRoute><Resume /></PrivateRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App