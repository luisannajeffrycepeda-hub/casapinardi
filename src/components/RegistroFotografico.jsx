import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

function RegistroFotografico() {
  const navigate = useNavigate()
  const [destinatarios, setDestinatarios] = useState([])
  const [filter, setFilter] = useState('Activo')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedItems, setSelectedItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDestinatarios()
  }, [filter])

  const fetchDestinatarios = async () => {
    try {
      const response = await axios.get(`/.netlify/functions/destinatarios?estado=${filter}`)
      setDestinatarios(response.data)
    } catch (error) {
      console.error('Error fetching destinatarios:', error)
      // Use dummy data for now
      setDestinatarios([
        {
          id: 1,
          codigo: 'CP001',
          nombre: 'Justin',
          apellido: 'Rosario Ortega',
          foto: null,
          fechaIngreso: '2026-08-13',
          estado: 'Activo'
        },
        {
          id: 2,
          codigo: 'CP002',
          nombre: 'María',
          apellido: 'García López',
          foto: null,
          fechaIngreso: '2026-07-20',
          estado: 'Activo'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter)
    setSelectedItems([])
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleSelectItem = (id) => {
    setSelectedItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id)
      } else {
        return [...prev, id]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectedItems.length === filteredDestinatarios.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(filteredDestinatarios.map(d => d.id))
    }
  }

  const handleEdit = (id) => {
    navigate(`/editar/${id}`)
  }

  const handleExportPDF = async (destinatario) => {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      // Header
      pdf.setFontSize(16)
      pdf.setTextColor(102, 126, 234)
      pdf.text('salesianos CASA PINARDI', 105, 20, { align: 'center' })
      
      pdf.setFontSize(14)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Ficha de datos básicos de destinatarios/as', 105, 30, { align: 'center' })
      
      // Photo
      if (destinatario.foto) {
        pdf.addImage(destinatario.foto, 'JPEG', 15, 40, 40, 40)
      }
      
      // Status badge
      pdf.setFontSize(10)
      pdf.setTextColor(255, 255, 255)
      pdf.setFillColor(40, 167, 69)
      pdf.rect(140, 40, 40, 8, 'F')
      pdf.text(destinatario.estado, 160, 46, { align: 'center' })
      
      // Information
      pdf.setTextColor(0, 0, 0)
      pdf.setFontSize(11)
      
      let y = 90
      const lineHeight = 8
      
      const addField = (label, value) => {
        pdf.setFont(undefined, 'bold')
        pdf.text(`${label}:`, 15, y)
        pdf.setFont(undefined, 'normal')
        pdf.text(value || '-', 60, y)
        y += lineHeight
      }
      
      addField('Nombre', `${destinatario.nombre} ${destinatario.apellido}`)
      addField('Estado', destinatario.estado)
      
      // Calculate age
      if (destinatario.fechaNacimiento) {
        const age = Math.floor((new Date() - new Date(destinatario.fechaNacimiento)) / (365.25 * 24 * 60 * 60 * 1000))
        addField('Edad', `${age} años`)
      }
      
      addField('¿Está estudiando actualmente?', destinatario.estudiandoActualmente)
      addField('Nacionalidad', destinatario.nacionalidad)
      addField('Procedencia', destinatario.procedencia)
      addField('Familia/tutor (vive con)', destinatario.familiaTutor)
      addField('Religión', destinatario.religion || '-')
      
      if (destinatario.fechaIngreso) {
        const fechaIngreso = new Date(destinatario.fechaIngreso).toLocaleDateString('es-ES')
        addField('Fecha de ingreso', fechaIngreso)
      }
      
      addField('Familia en el centro', destinatario.tieneFamiliaCentro)
      
      if (destinatario.fechaNacimiento) {
        const fechaNacimiento = new Date(destinatario.fechaNacimiento).toLocaleDateString('es-ES')
        addField('Fecha de nacimiento', fechaNacimiento)
      }
      
      addField('Nivel académico logrado', destinatario.nivelAcademico)
      addField('Sabe leer/escribir', destinatario.sabeLeerEscribir)
      addField('Idioma natal', destinatario.idiomaNatal)
      addField('Teléfono', destinatario.telefono || 'Sin información')
      addField('Condición de riesgo', destinatario.condicionRiesgo)
      
      if (destinatario.sacramentos && destinatario.sacramentos.length > 0) {
        addField('Sacramentos', destinatario.sacramentos.join(', '))
      } else {
        addField('Sacramentos', 'Sin información')
      }
      
      addField('Nota de ingreso', destinatario.notaIngreso || 'Sin información')
      
      // Save
      pdf.save(`Ficha_${destinatario.nombre}_${destinatario.apellido}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error al generar el PDF')
    }
  }

  const handleExportMultiplePDFs = async () => {
    if (selectedItems.length === 0) {
      alert('Por favor selecciona al menos un destinatario')
      return
    }
    
    for (const id of selectedItems) {
      const destinatario = destinatarios.find(d => d.id === id)
      if (destinatario) {
        await handleExportPDF(destinatario)
      }
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este destinatario?')) {
      try {
        await axios.delete(`/.netlify/functions/destinatarios/${id}`)
        fetchDestinatarios()
      } catch (error) {
        console.error('Error deleting destinatario:', error)
        alert('Error al eliminar el destinatario')
      }
    }
  }

  const filteredDestinatarios = destinatarios.filter(d => {
    const searchLower = searchTerm.toLowerCase()
    return (
      d.nombre.toLowerCase().includes(searchLower) ||
      d.apellido.toLowerCase().includes(searchLower) ||
      d.codigo.toLowerCase().includes(searchLower)
    )
  })

  const getStatusClass = (estado) => {
    switch (estado) {
      case 'Activo':
        return 'status-activo'
      case 'Inactivo - Egresado':
      case 'Inactivo - Sin concluir':
        return 'status-inactivo'
      case 'Reactivado':
        return 'status-reactivado'
      default:
        return ''
    }
  }

  if (loading) {
    return <div className="card">Cargando destinatarios...</div>
  }

  return (
    <div className="registro-fotografico">
      <div className="row" style={{ alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Registro Fotográfico</h1>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn btn-primary" onClick={() => navigate('/agregar')}>
            + Agregar Nuevo
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <button 
          className={filter === 'Activo' ? 'active' : ''}
          onClick={() => handleFilterChange('Activo')}
        >
          Activo
        </button>
        <button 
          className={filter === 'Todos' ? 'active' : ''}
          onClick={() => handleFilterChange('Todos')}
        >
          Todos
        </button>
        <button 
          className={filter === 'Salida no consentida' ? 'active' : ''}
          onClick={() => handleFilterChange('Salida no consentida')}
        >
          Salida no consentida
        </button>
        <button 
          className={filter === 'Entregado a la familia' ? 'active' : ''}
          onClick={() => handleFilterChange('Entregado a la familia')}
        >
          Entregado a la familia
        </button>
        <button 
          className={filter === 'Inactivo - Egresado' ? 'active' : ''}
          onClick={() => handleFilterChange('Inactivo - Egresado')}
        >
          Inactivo - Egresado
        </button>
        <button 
          className={filter === 'Inactivo - Sin concluir' ? 'active' : ''}
          onClick={() => handleFilterChange('Inactivo - Sin concluir')}
        >
          Inactivo - Sin concluir
        </button>
        <button 
          className={filter === 'Reactivado' ? 'active' : ''}
          onClick={() => handleFilterChange('Reactivado')}
        >
          Reactivado
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Buscar por nombre, apellido o código..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {selectedItems.length > 0 && (
        <div className="card" style={{ marginBottom: '20px', padding: '15px' }}>
          <div className="row" style={{ alignItems: 'center' }}>
            <span>{selectedItems.length} destinatarios seleccionados</span>
            <div style={{ marginLeft: 'auto' }}>
              <button className="btn btn-success" onClick={handleExportMultiplePDFs}>
                Exportar PDFs seleccionados
              </button>
              <button className="btn btn-secondary" onClick={() => setSelectedItems([])}>
                Limpiar selección
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="photo-grid">
        {filteredDestinatarios.map(destinatario => (
          <div key={destinatario.id} className="photo-card">
            <div 
              style={{ position: 'relative', cursor: 'pointer' }}
              onClick={() => handleSelectItem(destinatario.id)}
            >
              {selectedItems.includes(destinatario.id) && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: '#667eea',
                  color: 'white',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1
                }}>
                  ✓
                </div>
              )}
              {destinatario.foto ? (
                <img src={destinatario.foto} alt={`${destinatario.nombre} ${destinatario.apellido}`} />
              ) : (
                <div style={{
                  width: '100%',
                  height: '200px',
                  background: '#f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}>
                  Sin foto
                </div>
              )}
            </div>
            <div className="photo-card-info">
              <span className={`status-badge ${getStatusClass(destinatario.estado)}`}>
                {destinatario.estado}
              </span>
              <h4>{destinatario.nombre} {destinatario.apellido}</h4>
              <p>Código: {destinatario.codigo}</p>
              {destinatario.fechaIngreso && (
                <p>
                  Ingreso: {new Date(destinatario.fechaIngreso).toLocaleDateString('es-ES')}
                </p>
              )}
              <div className="btn-group" style={{ marginTop: '10px' }}>
                <button 
                  className="btn btn-primary" 
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                  onClick={() => handleEdit(destinatario.id)}
                >
                  Editar
                </button>
                <button 
                  className="btn btn-success" 
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                  onClick={() => handleExportPDF(destinatario)}
                >
                  PDF
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                  onClick={() => handleDelete(destinatario.id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredDestinatarios.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p>No se encontraron destinatarios</p>
        </div>
      )}
    </div>
  )
}

export default RegistroFotografico