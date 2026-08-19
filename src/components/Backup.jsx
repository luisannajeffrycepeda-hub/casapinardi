import { useState } from 'react'
import axios from 'axios'

function Backup() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleBackup = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      const response = await axios.get('/.netlify/functions/backup', {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `casa-pinardi-backup-${new Date().toISOString().split('T')[0]}.db`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      setMessage('Backup descargado exitosamente')
    } catch (error) {
      console.error('Error creating backup:', error)
      setMessage('Error al crear el backup. Verifica que tienes permisos de administrador.')
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (e) => {
    e.preventDefault()
    const file = e.target.files[0]
    
    if (!file) {
      setMessage('Por favor selecciona un archivo de backup')
      return
    }
    
    setLoading(true)
    setMessage('')
    
    const formData = new FormData()
    formData.append('backup', file)
    
    try {
      const response = await axios.post('/.netlify/functions/backup', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      setMessage('Backup restaurado exitosamente. La página se recargará.')
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      console.error('Error restoring backup:', error)
      setMessage('Error al restaurar el backup. Verifica que el archivo es válido y tienes permisos de administrador.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="backup">
      <h1>Backup del Sistema</h1>
      <p className="subtitle">
        Esta sección está restringida solo para administradores autorizados.
      </p>

      <div className="card">
        <h2>Crear Backup</h2>
        <p>
          Descarga una copia de seguridad completa de la base de datos con todos los destinatarios y su información.
        </p>
        <button 
          className="btn btn-primary" 
          onClick={handleBackup}
          disabled={loading}
        >
          {loading ? 'Creando backup...' : '📥 Descargar Backup'}
        </button>
      </div>

      <div className="card">
        <h2>Restaurar Backup</h2>
        <p>
          Restaura una copia de seguridad previa. ⚠️ Esto reemplazará todos los datos actuales.
        </p>
        <div className="form-group">
          <input
            type="file"
            accept=".db"
            onChange={handleRestore}
            disabled={loading}
          />
        </div>
        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="card warning">
        <h2>⚠️ Advertencia de Seguridad</h2>
        <ul>
          <li>Los backups contienen información sensible de menores de edad</li>
          <li>Guarda los archivos de backup en un lugar seguro y encriptado</li>
          <li>No compartas los archivos de backup con personas no autorizadas</li>
          <li>Usa siempre las credenciales de administrador para acceder a esta función</li>
          <li>Se recomienda crear backups regularmente (al menos una vez por semana)</li>
        </ul>
      </div>

      <style jsx>{`
        .backup {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .subtitle {
          color: #666;
          margin-bottom: 30px;
          font-style: italic;
        }
        
        .card {
          background: white;
          border-radius: 10px;
          padding: 25px;
          margin-bottom: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .card h2 {
          color: #667eea;
          margin-bottom: 15px;
        }
        
        .card p {
          color: #666;
          margin-bottom: 20px;
          line-height: 1.6;
        }
        
        .warning {
          border-left: 4px solid #dc3545;
          background: #fff5f5;
        }
        
        .warning h2 {
          color: #dc3545;
        }
        
        .warning ul {
          color: #666;
          padding-left: 20px;
        }
        
        .warning li {
          margin-bottom: 10px;
        }
        
        .message {
          padding: 15px;
          border-radius: 5px;
          margin-top: 15px;
        }
        
        .message.success {
          background: #d4edda;
          color: #155724;
        }
        
        .message.error {
          background: #f8d7da;
          color: #721c24;
        }
      `}</style>
    </div>
  )
}

export default Backup