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
      'Access-Control-Allow-Methods': 'GET, OPTIONS'
    }

    if (event.httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers,
        body: ''
      }
    }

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

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        riesgo: riesgoResult.rows,
        edad: edadResult.rows,
        procedencia: procedenciaResult.rows,
        ingresos: ingresosResult.rows
      })
    }

  } catch (error) {
    console.error('Error:', error)
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS'
      },
      body: JSON.stringify({ error: error.message })
    }
  }
}