import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import DestinatarioForm from './components/DestinatarioForm'
import RegistroFotografico from './components/RegistroFotografico'
import Login from './components/Login'
import Backup from './components/Backup'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentPage, setCurrentPage] = useState('dashboard')

  useEffect(() => {
    const auth = localStorage.getItem('casapinardi_auth')
    if (auth === 'true') {
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = (username, password) => {
    if (username === 'casapinardi' && password === 'casapinardi 2026') {
      setIsAuthenticated(true)
      localStorage.setItem('casapinardi_auth', 'true')
      return true
    }
    return false
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('casapinardi_auth')
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <Router>
      <div className="app">
        <header className="header">
          <h1>🏠 Casa Pinardi - Sistema de Gestión</h1>
          <nav className="nav">
            <button 
              className={currentPage === 'dashboard' ? 'active' : ''}
              onClick={() => setCurrentPage('dashboard')}
            >
              <Link to="/">Dashboard</Link>
            </button>
            <button 
              className={currentPage === 'agregar' ? 'active' : ''}
              onClick={() => setCurrentPage('agregar')}
            >
              <Link to="/agregar">Agregar Destinatario</Link>
            </button>
            <button 
              className={currentPage === 'registro' ? 'active' : ''}
              onClick={() => setCurrentPage('registro')}
            >
              <Link to="/registro">Registro Fotográfico</Link>
            </button>
            <button 
              className={currentPage === 'backup' ? 'active' : ''}
              onClick={() => setCurrentPage('backup')}
            >
              <Link to="/backup">Backup</Link>
            </button>
            <button onClick={handleLogout}>Cerrar Sesión</button>
          </nav>
        </header>

        <main className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agregar" element={<DestinatarioForm />} />
            <Route path="/editar/:id" element={<DestinatarioForm />} />
            <Route path="/registro" element={<RegistroFotografico />} />
            <Route path="/backup" element={<Backup />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App