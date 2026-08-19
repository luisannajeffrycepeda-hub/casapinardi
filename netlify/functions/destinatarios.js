const faunadb = require('faunadb')

const q = faunadb.query
const client = new faunadb.Client({
  secret: process.env.FAUNA_SECRET
})

// Helper function to handle errors
const handleError = (error) => {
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

exports.handler = async (event, context) => {
  const { httpMethod, path, body, queryStringParameters } = event
  
  try {
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    }

    if (httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' }
    }

    // GET all destinatarios
    if (httpMethod === 'GET' && path === '/.netlify/functions/destinatarios') {
      const { estado, search } = queryStringParameters || {}
      
      let query = q.Map(
        q.Paginate(q.Match(q.Index('all_destinatarios')), { size: 1000 }),
        q.Lambda('ref', q.Get(q.Var('ref')))
      )
      
      const result = await client.query(query)
      const destinatarios = result.data.map(d => d.data)
      
      // Apply filters
      let filtered = destinatarios
      if (estado && estado !== 'Todos') {
        filtered = filtered.filter(d => d.estado === estado)
      }
      if (search) {
        const searchLower = search.toLowerCase()
        filtered = filtered.filter(d => 
          d.nombre?.toLowerCase().includes(searchLower) ||
          d.apellido?.toLowerCase().includes(searchLower) ||
          d.codigo?.toLowerCase().includes(searchLower)
        )
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(filtered)
      }
    }

    // GET single destinatario
    if (httpMethod === 'GET' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      
      try {
        const result = await client.query(
          q.Get(q.Ref(q.Collection('destinatarios'), id))
        )
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(result.data)
        }
      } catch (error) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Destinatario not found' })
        }
      }
    }

    // POST create destinatario
    if (httpMethod === 'POST' && path === '/.netlify/functions/destinatarios') {
      const data = JSON.parse(body)
      
      const result = await client.query(
        q.Create(q.Collection('destinatarios'), {
          data: {
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        })
      )
      
      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ id: result.ref.id, ...data })
      }
    }

    // PUT update destinatario
    if (httpMethod === 'PUT' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      const data = JSON.parse(body)
      
      const result = await client.query(
        q.Update(q.Ref(q.Collection('destinatarios'), id), {
          data: {
            ...data,
            updatedAt: new Date().toISOString()
          }
        })
      )
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ id, ...data })
      }
    }

    // DELETE destinatario
    if (httpMethod === 'DELETE' && path.match(/\/\.netlify\/functions\/destinatarios\/\d+/)) {
      const id = path.split('/').pop()
      
      await client.query(q.Delete(q.Ref(q.Collection('destinatarios'), id)))
      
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
    return handleError(error)
  }
}