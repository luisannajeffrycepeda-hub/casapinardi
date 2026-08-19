import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import axios from 'axios'

function Dashboard() {
  const [stats, setStats] = useState({
    riesgo: [],
    edad: [],
    procedencia: [],
    ingresos: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/.netlify/functions/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
      // Use dummy data for now
      setStats({
        riesgo: [
          { name: 'Bajo', value: 18 },
          { name: 'Medio', value: 8 },
          { name: 'Alto', value: 3 },
          { name: 'Sin especificar', value: 5 }
        ],
        edad: [
          { name: '<12', value: 9 },
          { name: '13-14', value: 11 },
          { name: '15-16', value: 8 },
          { name: '17-18', value: 4 },
          { name: '19+', value: 2 },
          { name: 'Sin fecha', value: 2 }
        ],
        procedencia: [
          { name: 'Santo Domingo', value: 15 },
          { name: 'Santiago', value: 8 },
          { name: 'San Pedro', value: 5 },
          { name: 'La Vega', value: 4 },
          { name: 'Otro', value: 10 }
        ],
        ingresos: [
          { name: '2022', value: 12 },
          { name: '2023', value: 18 },
          { name: '2024', value: 15 },
          { name: '2025', value: 9 },
          { name: '2026', value: 4 }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="card">Cargando estadísticas...</div>
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Dashboard - Casa Pinardi</h1>
      
      <div className="stats-grid">
        <div className="card">
          <h2>Condición de Riesgo</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.riesgo}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Distribución por Edad</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.edad}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#764ba2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Procedencia</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.procedencia}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#28a745" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Ingresos por Año</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.ingresos}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#dc3545" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Dashboard