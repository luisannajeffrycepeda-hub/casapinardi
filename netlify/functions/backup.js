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
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    }

    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' }
    }

    // GET backup
    if (event.httpMethod === 'GET') {
      const result = await client.query(
        q.Map(
          q.Paginate(q.Match(q.Index('all_destinatarios')), { size: 1000 }),
          q.Lambda('ref', q.Get(q.Var('ref')))
        )
      )
      
      const backupData = {
        timestamp: new Date().toISOString(),
        destinatarios: result.data.map(d => d.data)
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
      const existing = await client.query(
        q.Map(
          q.Paginate(q.Match(q.Index('all_destinatarios')), { size: 1000 }),
          q.Lambda('ref', q.Delete(q.Var('ref')))
        )
      )
      
      // Restore data
      for (const destinatario of backupData.destinatarios) {
        await client.query(
          q.Create(q.Collection('destinatarios'), {
            data: {
              ...destinatario,
              createdAt: destinatario.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          })
        )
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