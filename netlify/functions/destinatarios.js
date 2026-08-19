const { Pool } = require('pg')

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

// Helper function to parse JSON fields
function parseJSONField(field) {
  if (!field) return []
  try {
    return JSON.parse(field)
  } catch (e) {
    return []
  }
}

// Handler for all destinatarios operations
exports.handler = async (event, context) => {
  const { httpMethod, path, body, queryStringParameters } = event
  
  try {
    // Set CORS headers
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    }

    // Handle OPTIONS request for CORS
    if (httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers,
        body: ''
      }
    }

    // GET all destinatarios
    if (httpMethod === 'GET' && path === '/.netlify/functions/destinatarios') {
      const { estado, search } = queryStringParameters || {}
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
      
      const destinatarios = result.rows.map(d => ({
        ...d,
        salud: parseJSONField(d.salud),
        sacramentos: parseJSONField(d.sacramentos)
      }))

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(destinatarios)
      }
    }

    // GET single destinatario
    if (httpMethod === 'GET' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      const result = await pool.query('SELECT * FROM destinatarios WHERE id = $1', [id])
      
      if (result.rows.length === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Destinatario not found' })
        }
      }

      const destinatario = result.rows[0]
      const parsedDestinatario = {
        ...destinatario,
        salud: parseJSONField(destinatario.salud),
        sacramentos: parseJSONField(destinatario.sacramentos)
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(parsedDestinatario)
      }
    }

    // POST create destinatario
    if (httpMethod === 'POST' && path === '/.netlify/functions/destinatarios') {
      const data = JSON.parse(body)
      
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
      
      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ id: result.rows[0].id, ...data })
      }
    }

    // PUT update destinatario
    if (httpMethod === 'PUT' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      const data = JSON.parse(body)
      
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
        id
      ]

      await pool.query(query, params)
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ id, ...data })
      }
    }

    // DELETE destinatario
    if (httpMethod === 'DELETE' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      await pool.query('DELETE FROM destinatarios WHERE id = $1', [id])
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Destinatario deleted successfully' })
      }
    }

    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Not found' })
    }

  } catch (error) {
    console.error('Error:', error)
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
      },
      body: JSON.stringify({ error: error.message })
    }
  }
}