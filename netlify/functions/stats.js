const faunadb = require('faunadb')

const q = faunadb.query
const client = new faunadb.Client({
  secret: process.env.FAUNA_SECRET
})

exports.handler = async (event, context) => {
  try {
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, OPTIONS'
    }

    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' }
    }

    // Get all destinatarios
    const result = await client.query(
      q.Map(
        q.Paginate(q.Match(q.Index('all_destinatarios')), { size: 1000 }),
        q.Lambda('ref', q.Get(q.Var('ref')))
      )
    )
    
    const destinatarios = result.data.map(d => d.data)

    // Calculate stats
    const riesgoStats = {}
    const edadStats = {}
    const procedenciaStats = {}
    const ingresosStats = {}

    destinatarios.forEach(d => {
      // Risk condition
      const riesgo = d.condicionRiesgo || 'Sin especificar'
      riesgoStats[riesgo] = (riesgoStats[riesgo] || 0) + 1

      // Age distribution
      if (d.fechaNacimiento) {
        const age = Math.floor((new Date() - new Date(d.fechaNacimiento)) / (365.25 * 24 * 60 * 60 * 1000))
        let ageGroup
        if (age < 12) ageGroup = '<12'
        else if (age < 15) ageGroup = '13-14'
        else if (age < 17) ageGroup = '15-16'
        else if (age < 19) ageGroup = '17-18'
        else ageGroup = '19+'
        edadStats[ageGroup] = (edadStats[ageGroup] || 0) + 1
      } else {
        edadStats['Sin fecha'] = (edadStats['Sin fecha'] || 0) + 1
      }

      // Origin
      const procedencia = d.procedencia || 'Sin especificar'
      const procedenciaShort = procedencia.length > 20 ? procedencia.substring(0, 20) + '...' : procedencia
      procedenciaStats[procedenciaShort] = (procedenciaStats[procedenciaShort] || 0) + 1

      // Income by year
      if (d.fechaIngreso) {
        const year = new Date(d.fechaIngreso).getFullYear().toString()
        ingresosStats[year] = (ingresStats[year] || 0) + 1
      }
    })

    const formatStats = (stats) => Object.entries(stats).map(([name, value]) => ({ name, value }))

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        riesgo: formatStats(riesgoStats),
        edad: formatStats(edadStats),
        procedencia: formatStats(procedenciaStats).slice(0, 5),
        ingresos: formatStats(ingresStats).sort((a, b) => b.name.localeCompare(a.name))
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