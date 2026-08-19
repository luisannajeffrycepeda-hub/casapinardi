const { Pool } = require('pg')

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

exports.handler = async (event, context) => {
  try {
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    }

    if (event.httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers,
        body: ''
      }
    }

    // GET backup
    if (event.httpMethod === 'GET') {
      const destinatarios = await pool.query('SELECT * FROM destinatarios')
      
      const backupData = {
        timestamp: new Date().toISOString(),
        destinatarios: destinatarios.rows
      }
      
      return {
        statusCode: 200,
        headers: {
          ...headers,
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename=casapinardi-backup-${new Date().toISOString().split('T')[0]}.json`
        },
        body: JSON.stringify(backupData, null, 2)
      }
    }

    // POST restore backup
    if (event.httpMethod === 'POST') {
      const { backup } = JSON.parse(event.body)
      
      if (!backup) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'No backup data provided' })
        }
      }
      
      const backupData = typeof backup === 'string' ? JSON.parse(backup) : backup
      
      if (!backupData.destinatarios || !Array.isArray(backupData.destinatarios)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Invalid backup format' })
        }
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
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Backup restored successfully' })
      }
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    }

  } catch (error) {
    console.error('Error:', error)
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
      },
      body: JSON.stringify({ error: error.message })
    }
  }
}