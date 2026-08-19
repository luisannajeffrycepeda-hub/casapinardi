const express = require('express')
const cors = require('cors')
const { Pool } = require('pg')
const path = require('path')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../frontend/dist')))

// PostgreSQL Database setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/casapinardi',
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
})

// Initialize database schema
async function initializeDatabase() {
  try {
    // Check if destinatarios table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'destinatarios'
      )
    `)

    if (!tableCheck.rows[0].exists) {
      console.log('Creating destinatarios table...')
      
      await pool.query(`
        CREATE TABLE destinatarios (
          id SERIAL PRIMARY KEY,
          codigo TEXT UNIQUE NOT NULL,
          nombre TEXT NOT NULL,
          apellido TEXT NOT NULL,
          apodo TEXT,
          fechaNacimiento TEXT,
          foto TEXT,
          nivelAcademico TEXT,
          estudiandoActualmente TEXT,
          sabeLeerEscribir TEXT,
          nacionalidad TEXT,
          nacionalidadOtra TEXT,
          idiomaNatal TEXT,
          idiomaNatalOtro TEXT,
          procedencia TEXT,
          direccionActual TEXT,
          telefono TEXT,
          familiaTutor TEXT,
          familiaTutorOtro TEXT,
          salud TEXT,
          condicionRiesgo TEXT,
          religion TEXT,
          religionOtra TEXT,
          sacramentos TEXT,
          estado TEXT DEFAULT 'Activo',
          fechaIngreso TEXT,
          notaIngreso TEXT,
          tieneFamiliaCentro TEXT,
          nombresRelacion TEXT,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      // Create indexes for better performance
      await pool.query('CREATE INDEX idx_estado ON destinatarios(estado)')
      await pool.query('CREATE INDEX idx_codigo ON destinatarios(codigo)')
      await pool.query('CREATE INDEX idx_nombre ON destinatarios(nombre)')
      await pool.query('CREATE INDEX idx_apellido ON destinatarios(apellido)')
      
      console.log('Database initialized successfully')
    } else {
      console.log('Database already initialized')
    }
  } catch (error) {
    console.error('Error initializing database:', error)
  }
}

// Helper function to parse JSON fields
function parseJSONField(field) {
  if (!field) return []
  try {
    return JSON.parse(field)
  } catch (e) {
    return []
  }
}

// API Routes

// Get all destinatarios with optional filter
app.get('/api/destinatarios', async (req, res) => {
  try {
    const { estado, search } = req.query
    let query = 'SELECT * FROM destinatarios'
    let conditions = []
    let params = []
    let paramCount = 0

    if (estado && estado !== 'Todos') {
      paramCount++
      conditions.push(`estado = $${paramCount}`)
      params.push(estado)
    }

    if (search) {
      const searchPattern = `%${search}%`
      paramCount++
      conditions.push(`(nombre ILIKE $${paramCount} OR apellido ILIKE $${paramCount + 1} OR codigo ILIKE $${paramCount + 2})`)
      params.push(searchPattern, searchPattern, searchPattern)
      paramCount += 2
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ')
    }

    query += ' ORDER BY createdAt DESC'

    const result = await pool.query(query, params)
    
    // Parse JSON fields
    const destinatarios = result.rows.map(d => ({
      ...d,
      salud: parseJSONField(d.salud),
      sacramentos: parseJSONField(d.sacramentos)
    }))

    res.json(destinatarios)
  } catch (error) {
    console.error('Error fetching destinatarios:', error)
    res.status(500).json({ error: 'Error fetching destinatarios' })
  }
})

// Get single destinatario
app.get('/api/destinatarios/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM destinatarios WHERE id = $1', [req.params.id])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Destinatario not found' })
    }

    const destinatario = result.rows[0]
    
    // Parse JSON fields
    const parsedDestinatario = {
      ...destinatario,
      salud: parseJSONField(destinatario.salud),
      sacramentos: parseJSONField(destinatario.sacramentos)
    }

    res.json(parsedDestinatario)
  } catch (error) {
    console.error('Error fetching destinatario:', error)
    res.status(500).json({ error: 'Error fetching destinatario' })
  }
})

// Create destinatario
app.post('/api/destinatarios', async (req, res) => {
  try {
    const data = req.body
    
    // Convert arrays to JSON strings
    const saludJson = JSON.stringify(data.salud || [])
    const sacramentosJson = JSON.stringify(data.sacramentos || [])

    const query = `
      INSERT INTO destinatarios (
        codigo, nombre, apellido, apodo, fechaNacimiento, foto,
        nivelAcademico, estudiandoActualmente, sabeLeerEscribir,
        nacionalidad, nacionalidadOtra, idiomaNatal, idiomaNatalOtro,
        procedencia, direccionActual, telefono, familiaTutor, familiaTutorOtro,
        salud, condicionRiesgo, religion, religionOtra, sacramentos,
        estado, fechaIngreso, notaIngreso, tieneFamiliaCentro, nombresRelacion
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28)
      RETURNING id
    `

    const params = [
      data.codigo, data.nombre, data.apellido, data.apodo, data.fechaNacimiento, data.foto,
      data.nivelAcademico, data.estudiandoActualmente, data.sabeLeerEscribir,
      data.nacionalidad, data.nacionalidadOtra, data.idiomaNatal, data.idiomaNatalOtro,
      data.procedencia, data.direccionActual, data.telefono, data.familiaTutor, data.familiaTutorOtro,
      saludJson, data.condicionRiesgo, data.religion, data.religionOtra, sacramentosJson,
      data.estado, data.fechaIngreso, data.notaIngreso, data.tieneFamiliaCentro, data.nombresRelacion
    ]

    const result = await pool.query(query, params)
    res.status(201).json({ id: result.rows[0].id, ...data })
  } catch (error) {
    console.error('Error creating destinatario:', error)
    if (error.code === '23505') { // Unique violation
      res.status(400).json({ error: 'El código de destinatario ya existe' })
    } else {
      res.status(500).json({ error: 'Error creating destinatario' })
    }
  }
})

// Update destinatario
app.put('/api/destinatarios/:id', async (req, res) => {
  try {
    const data = req.body
    
    // Convert arrays to JSON strings
    const saludJson = JSON.stringify(data.salud || [])
    const sacramentosJson = JSON.stringify(data.sacramentos || [])

    const query = `
      UPDATE destinatarios SET
        codigo = $1, nombre = $2, apellido = $3, apodo = $4, fechaNacimiento = $5, foto = $6,
        nivelAcademico = $7, estudiandoActualmente = $8, sabeLeerEscribir = $9,
        nacionalidad = $10, nacionalidadOtra = $11, idiomaNatal = $12, idiomaNatalOtro = $13,
        procedencia = $14, direccionActual = $15, telefono = $16, familiaTutor = $17, familiaTutorOtro = $18,
        salud = $19, condicionRiesgo = $20, religion = $21, religionOtra = $22, sacramentos = $23,
        estado = $24, fechaIngreso = $25, notaIngreso = $26, tieneFamiliaCentro = $27, nombresRelacion = $28,
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = $29
    `

    const params = [
      data.codigo, data.nombre, data.apellido, data.apodo, data.fechaNacimiento, data.foto,
      data.nivelAcademico, data.estudiandoActualmente, data.sabeLeerEscribir,
      data.nacionalidad, data.nacionalidadOtra, data.idiomaNatal, data.idiomaNatalOtro,
      data.procedencia, data.direccionActual, data.telefono, data.familiaTutor, data.familiaTutorOtro,
      saludJson, data.condicionRiesgo, data.religion, data.religionOtra, sacramentosJson,
      data.estado, data.fechaIngreso, data.notaIngreso, data.tieneFamiliaCentro, data.nombresRelacion,
      req.params.id
    ]

    await pool.query(query, params)
    res.json({ id: req.params.id, ...data })
  } catch (error) {
    console.error('Error updating destinatario:', error)
    res.status(500).json({ error: 'Error updating destinatario' })
  }
})

// Delete destinatario
app.delete('/api/destinatarios/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM destinatarios WHERE id = $1', [req.params.id])
    res.json({ message: 'Destinatario deleted successfully' })
  } catch (error) {
    console.error('Error deleting destinatario:', error)
    res.status(500).json({ error: 'Error deleting destinatario' })
  }
})

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    // Risk condition stats
    const riesgoResult = await pool.query(`
      SELECT 
        CASE 
          WHEN condicionRiesgo IS NULL OR condicionRiesgo = '' THEN 'Sin especificar'
          ELSE condicionRiesgo
        END as name,
        COUNT(*) as value
      FROM destinatarios
      GROUP BY condicionRiesgo
    `)

    // Age distribution stats
    const edadResult = await pool.query(`
      SELECT 
        CASE 
          WHEN fechaNacimiento IS NULL THEN 'Sin fecha'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, fechaNacimiento::date)) < 12 THEN '<12'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, fechaNacimiento::date)) < 15 THEN '13-14'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, fechaNacimiento::date)) < 17 THEN '15-16'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, fechaNacimiento::date)) < 19 THEN '17-18'
          ELSE '19+'
        END as name,
        COUNT(*) as value
      FROM destinatarios
      GROUP BY name
    `)

    // Origin stats
    const procedenciaResult = await pool.query(`
      SELECT 
        CASE 
          WHEN procedencia IS NULL OR procedencia = '' THEN 'Sin especificar'
          WHEN LENGTH(procedencia) > 20 THEN SUBSTR(procedencia, 1, 20) || '...'
          ELSE procedencia
        END as name,
        COUNT(*) as value
      FROM destinatarios
      GROUP BY name
      ORDER BY value DESC
      LIMIT 5
    `)

    // Income by year stats
    const ingresosResult = await pool.query(`
      SELECT 
        CASE 
          WHEN fechaIngreso IS NULL THEN 'Sin fecha'
          ELSE TO_CHAR(fechaIngreso::date, 'YYYY')
        END as name,
        COUNT(*) as value
      FROM destinatarios
      WHERE fechaIngreso IS NOT NULL
      GROUP BY name
      ORDER BY name DESC
    `)

    res.json({
      riesgo: riesgoResult.rows,
      edad: edadResult.rows,
      procedencia: procedenciaResult.rows,
      ingresos: ingresosResult.rows
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ error: 'Error fetching stats' })
  }
})

// Backup endpoints
app.get('/api/backup', async (req, res) => {
  try {
    // For PostgreSQL, we'll create a JSON backup
    const destinatarios = await pool.query('SELECT * FROM destinatarios')
    
    const backupData = {
      timestamp: new Date().toISOString(),
      destinatarios: destinatarios.rows
    }
    
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', `attachment; filename=casapinardi-backup-${new Date().toISOString().split('T')[0]}.json`)
    res.send(JSON.stringify(backupData, null, 2))
  } catch (error) {
    console.error('Error creating backup:', error)
    res.status(500).json({ error: 'Error creating backup' })
  }
})

// Restore backup
app.post('/api/backup/restore', async (req, res) => {
  try {
    const { backup } = req.body
    
    if (!backup) {
      return res.status(400).json({ error: 'No backup data provided' })
    }
    
    // Parse the backup data
    const backupData = typeof backup === 'string' ? JSON.parse(backup) : backup
    
    if (!backupData.destinatarios || !Array.isArray(backupData.destinatarios)) {
      return res.status(400).json({ error: 'Invalid backup format' })
    }
    
    // Clear existing data
    await pool.query('DELETE FROM destinatarios')
    
    // Restore data
    for (const destinatario of backupData.destinatarios) {
      const query = `
        INSERT INTO destinatarios (
          id, codigo, nombre, apellido, apodo, fechaNacimiento, foto,
          nivelAcademico, estudiandoActualmente, sabeLeerEscribir,
          nacionalidad, nacionalidadOtra, idiomaNatal, idiomaNatalOtro,
          procedencia, direccionActual, telefono, familiaTutor, familiaTutorOtro,
          salud, condicionRiesgo, religion, religionOtra, sacramentos,
          estado, fechaIngreso, notaIngreso, tieneFamiliaCentro, nombresRelacion,
          createdAt, updatedAt
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31)
      `
      
      const params = [
        destinatario.id, destinatario.codigo, destinatario.nombre, destinatario.apellido, 
        destinatario.apodo, destinatario.fechaNacimiento, destinatario.foto,
        destinatario.nivelAcademico, destinatario.estudiandoActualmente, destinatario.sabeLeerEscribir,
        destinatario.nacionalidad, destinatario.nacionalidadOtra, destinatario.idiomaNatal, 
        destinatario.idiomaNatalOtro, destinatario.procedencia, destinatario.direccionActual, 
        destinatario.telefono, destinatario.familiaTutor, destinatario.familiaTutorOtro,
        destinatario.salud, destinatario.condicionRiesgo, destinatario.religion, 
        destinatario.religionOtra, destinatario.sacramentos, destinatario.estado, 
        destinatario.fechaIngreso, destinatario.notaIngreso, destinatario.tieneFamiliaCentro, 
        destinatario.nombresRelacion, destinatario.createdAt, destinatario.updatedAt
      ]
      
      await pool.query(query, params)
    }
    
    res.json({ message: 'Backup restored successfully' })
  } catch (error) {
    console.error('Error restoring backup:', error)
    res.status(500).json({ error: 'Error restoring backup' })
  }
})

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'healthy', database: 'connected' })
  } catch (error) {
    res.status(500).json({ status: 'unhealthy', database: 'disconnected' })
  }
})

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
})

// Initialize database and start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}).catch(error => {
  console.error('Failed to start server:', error)
  process.exit(1)
})