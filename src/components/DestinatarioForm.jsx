import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

function DestinatarioForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [photo, setPhoto] = useState(null)
  const [formData, setFormData] = useState({
    // Datos personales
    codigo: '',
    nombre: '',
    apellido: '',
    apodo: '',
    fechaNacimiento: '',
    
    // Datos académicos
    nivelAcademico: '',
    estudiandoActualmente: '',
    sabeLeerEscribir: '',
    
    // Datos de origen
    nacionalidad: '',
    nacionalidadOtra: '',
    idiomaNatal: '',
    idiomaNatalOtro: '',
    procedencia: '',
    
    // Contacto y ubicación
    direccionActual: '',
    telefono: '',
    familiaTutor: '',
    familiaTutorOtro: '',
    
    // Salud y riesgos
    salud: [],
    saludOtra: '',
    condicionRiesgo: '',
    condicionRiesgoOtra: '',
    
    // Religión y sacramentos
    religion: '',
    religionOtra: '',
    sacramentos: [],
    
    // Estatus y fechas
    estado: 'Activo',
    fechaIngreso: '',
    notaIngreso: '',
    
    // Familia en el centro
    tieneFamiliaCentro: '',
    nombresRelacion: ''
  })

  useEffect(() => {
    if (id) {
      fetchDestinatario(id)
    }
  }, [id])

  const fetchDestinatario = async (id) => {
    try {
      const response = await axios.get(`/.netlify/functions/destinatarios/${id}`)
      setFormData(response.data)
      if (response.data.foto) {
        setPhoto(response.data.foto)
      }
    } catch (error) {
      console.error('Error fetching destinatario:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleCheckboxChange = (field, value) => {
    setFormData(prev => {
      const currentArray = prev[field] || []
      if (currentArray.includes(value)) {
        return {
          ...prev,
          [field]: currentArray.filter(item => item !== value)
        }
      } else {
        return {
          ...prev,
          [field]: [...currentArray, value]
        }
      }
    })
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhoto(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const dataToSubmit = {
      ...formData,
      foto: photo
    }

    try {
      if (id) {
        await axios.put(`/.netlify/functions/destinatarios/${id}`, dataToSubmit)
      } else {
        await axios.post('/.netlify/functions/destinatarios', dataToSubmit)
      }
      navigate('/registro')
    } catch (error) {
      console.error('Error saving destinatario:', error)
      alert('Error al guardar el destinatario')
    }
  }

  const handleCancel = () => {
    navigate('/registro')
  }

  return (
    <div className="destinatario-form">
      <h1>{id ? 'Editar Destinatario' : 'Agregar Destinatario'}</h1>
      
      <form onSubmit={handleSubmit}>
        {/* Datos Personales */}
        <div className="form-section">
          <h3>Datos Personales</h3>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Código de Destinatario</label>
                <input
                  type="text"
                  name="codigo"
                  value={formData.codigo}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Nombre</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </div>
          
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Apellido</label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Apodo</label>
                <input
                  type="text"
                  name="apodo"
                  value={formData.apodo}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Fecha de Nacimiento</label>
                <input
                  type="date"
                  name="fechaNacimiento"
                  value={formData.fechaNacimiento}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Foto</label>
                <div className={`photo-upload ${photo ? 'has-photo' : ''}`}>
                  {photo ? (
                    <img src={photo} alt="Foto del destinatario" />
                  ) : (
                    <div>
                      <p>Sin foto</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        style={{ display: 'none' }}
                        id="photo-input"
                      />
                      <label htmlFor="photo-input" className="btn btn-secondary">
                        Seleccionar archivo
                      </label>
                    </div>
                  )}
                  {photo && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => setPhoto(null)}
                      style={{ marginTop: '10px' }}
                    >
                      Eliminar foto
                    </button>
                  )}
                  {!photo && (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      style={{ marginTop: '10px' }}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Datos Académicos */}
        <div className="form-section">
          <h3>Datos Académicos</h3>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Nivel Académico Logrado</label>
                <select
                  name="nivelAcademico"
                  value={formData.nivelAcademico}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Selecciona...</option>
                  <option value="1ro Primaria">1ro Primaria</option>
                  <option value="2do Primaria">2do Primaria</option>
                  <option value="3ro Primaria">3ro Primaria</option>
                  <option value="4to Primaria">4to Primaria</option>
                  <option value="5to Primaria">5to Primaria</option>
                  <option value="6to Primaria">6to Primaria</option>
                  <option value="1ro Secundaria">1ro Secundaria</option>
                  <option value="2do Secundaria">2do Secundaria</option>
                  <option value="3ro Secundaria">3ro Secundaria</option>
                  <option value="4to Secundaria">4to Secundaria</option>
                  <option value="5to Secundaria">5to Secundaria</option>
                  <option value="6to Secundaria">6to Secundaria</option>
                </select>
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>¿Está estudiando actualmente?</label>
                <select
                  name="estudiandoActualmente"
                  value={formData.estudiandoActualmente}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Selecciona...</option>
                  <option value="Sí">Sí</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Sabe Leer / Escribir</label>
            <select
              name="sabeLeerEscribir"
              value={formData.sabeLeerEscribir}
              onChange={handleInputChange}
              required
            >
              <option value="">Selecciona...</option>
              <option value="Sabe leer">Sabe leer</option>
              <option value="Sabe escribir">Sabe escribir</option>
              <option value="Sabe leer y escribir">Sabe leer y escribir</option>
              <option value="No sabe leer">No sabe leer</option>
              <option value="No sabe escribir">No sabe escribir</option>
              <option value="No sabe leer ni escribir">No sabe leer ni escribir</option>
            </select>
          </div>
        </div>

        {/* Datos de Origen */}
        <div className="form-section">
          <h3>Datos de Origen</h3>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Nacionalidad</label>
                <select
                  name="nacionalidad"
                  value={formData.nacionalidad}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Selecciona...</option>
                  <option value="Venezolana">Venezolana</option>
                  <option value="Haitiana">Haitiana</option>
                  <option value="Dominicana">Dominicana</option>
                  <option value="Otra">Otra</option>
                </select>
                {formData.nacionalidad === 'Otra' && (
                  <input
                    type="text"
                    name="nacionalidadOtra"
                    value={formData.nacionalidadOtra}
                    onChange={handleInputChange}
                    placeholder="Si elegiste 'Otra', especifica"
                    style={{ marginTop: '10px' }}
                  />
                )}
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Idioma Natal</label>
                <select
                  name="idiomaNatal"
                  value={formData.idiomaNatal}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Selecciona...</option>
                  <option value="Inglés">Inglés</option>
                  <option value="Francés">Francés</option>
                  <option value="Español">Español</option>
                  <option value="Creole">Creole</option>
                  <option value="Otro">Otro</option>
                </select>
                {formData.idiomaNatal === 'Otro' && (
                  <input
                    type="text"
                    name="idiomaNatalOtro"
                    value={formData.idiomaNatalOtro}
                    onChange={handleInputChange}
                    placeholder="Si elegiste 'Otro', especifica"
                    style={{ marginTop: '10px' }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Procedencia</label>
            <input
              type="text"
              name="procedencia"
              value={formData.procedencia}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        {/* Contacto y Ubicación */}
        <div className="form-section">
          <h3>Contacto y Ubicación</h3>
          <div className="form-group">
            <label>Dirección Actual</label>
            <textarea
              name="direccionActual"
              value={formData.direccionActual}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Familia / Tutor Responsible (vive con)</label>
                <select
                  name="familiaTutor"
                  value={formData.familiaTutor}
                  onChange={handleInputChange}
                >
                  <option value="">Selecciona...</option>
                  <option value="Madre">Madre</option>
                  <option value="Padre">Padre</option>
                  <option value="Ambos padres">Ambos padres</option>
                  <option value="Abuelos">Abuelos</option>
                  <option value="Tíos">Tíos</option>
                  <option value="Hermanos">Hermanos</option>
                  <option value="Otros">Otros</option>
                </select>
                {formData.familiaTutor === 'Otros' && (
                  <input
                    type="text"
                    name="familiaTutorOtro"
                    value={formData.familiaTutorOtro}
                    onChange={handleInputChange}
                    placeholder="Si elegiste 'Otros', especifica"
                    style={{ marginTop: '10px' }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Salud y Riesgos */}
        <div className="form-section">
          <h3>Salud y Riesgos</h3>
          <div className="form-group">
            <label>Condición de Salud (puedes marcar varias)</label>
            <div className="checkbox-group">
              {['No sufre de nada', 'Diabético', 'Autismo', 'Problemas dermatológicos', 'Alérgico', 'Hipertenso', 'Anemia'].map(condicion => (
                <div key={condicion} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`salud-${condicion}`}
                    checked={formData.salud.includes(condicion)}
                    onChange={() => handleCheckboxChange('salud', condicion)}
                  />
                  <label htmlFor={`salud-${condicion}`}>{condicion}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Condición de Riesgo</label>
            <select
              name="condicionRiesgo"
              value={formData.condicionRiesgo}
              onChange={handleInputChange}
              required
            >
              <option value="">Selecciona...</option>
              <option value="Sin especificar">Sin especificar</option>
              <option value="Bajo">Bajo</option>
              <option value="Medio">Medio</option>
              <option value="Alto">Alto</option>
            </select>
          </div>
        </div>

        {/* Religión y Sacramentos */}
        <div className="form-section">
          <h3>Religión y Sacramentos</h3>
          <div className="form-group">
            <label>Religión</label>
            <select
              name="religion"
              value={formData.religion}
              onChange={handleInputChange}
            >
              <option value="">Selecciona...</option>
              <option value="Católica">Católica</option>
              <option value="Cristiana">Cristiana</option>
              <option value="Evangélica">Evangélica</option>
              <option value="Otra">Otra</option>
              <option value="Ninguna">Ninguna</option>
            </select>
            {formData.religion === 'Otra' && (
              <input
                type="text"
                name="religionOtra"
                value={formData.religionOtra}
                onChange={handleInputChange}
                placeholder="Si elegiste 'Otra', especifica"
                style={{ marginTop: '10px' }}
              />
            )}
          </div>

          <div className="form-group">
            <label>Sacramentos (puedes marcar varios)</label>
            <div className="checkbox-group">
              {['Bautismo', 'Primera comunión', 'Confirmación'].map(sacramento => (
                <div key={sacramento} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`sacramento-${sacramento}`}
                    checked={formData.sacramentos.includes(sacramento)}
                    onChange={() => handleCheckboxChange('sacramentos', sacramento)}
                  />
                  <label htmlFor={`sacramento-${sacramento}`}>{sacramento}</label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Estatus y Fechas */}
        <div className="form-section">
          <h3>Estatus y Fechas</h3>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Estado</label>
                <select
                  name="estado"
                  value={formData.estado}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Activo">Activo</option>
                  <option value="Salida no consentida">Salida no consentida</option>
                  <option value="Entregado a la familia">Entregado a la familia</option>
                  <option value="Inactivo - Egresado">Inactivo - Egresado</option>
                  <option value="Inactivo - Sin concluir">Inactivo - Sin concluir</option>
                  <option value="Reactivado">Reactivado</option>
                </select>
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Fecha de Ingreso</label>
                <input
                  type="date"
                  name="fechaIngreso"
                  value={formData.fechaIngreso}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Nota de Ingreso (si no hay fecha exacta)</label>
            <input
              type="text"
              name="notaIngreso"
              value={formData.notaIngreso}
              onChange={handleInputChange}
              placeholder="ej. Febrero, 4 años en la casa"
            />
          </div>
        </div>

        {/* Familia en el Centro */}
        <div className="form-section">
          <h3>Familia en el Centro</h3>
          <div className="form-group">
            <label>¿Tiene otros destinatarios en el centro de la misma familia?</label>
            <select
              name="tieneFamiliaCentro"
              value={formData.tieneFamiliaCentro}
              onChange={handleInputChange}
            >
              <option value="">Selecciona...</option>
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>
          </div>

          {formData.tieneFamiliaCentro === 'Sí' && (
            <div className="form-group">
              <label>Nombres / Relación (si aplica)</label>
              <input
                type="text"
                name="nombresRelacion"
                value={formData.nombresRelacion}
                onChange={handleInputChange}
              />
            </div>
          )}
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-primary">Guardar</button>
          <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancelar</button>
        </div>
      </form>
    </div>
  )
}

export default DestinatarioForm