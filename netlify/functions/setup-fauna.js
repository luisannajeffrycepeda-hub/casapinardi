const faunadb = require('faunadb')

const q = faunadb.query

// This function sets up FaunaDB collections and indexes
exports.handler = async (event, context) => {
  try {
    const client = new faunadb.Client({
      secret: process.env.FAUNA_SECRET
    })

    // Create collection
    try {
      await client.query(q.CreateCollection({ name: 'destinatarios' }))
      console.log('Collection created')
    } catch (error) {
      if (error.message !== 'instance already exists') {
        throw error
      }
      console.log('Collection already exists')
    }

    // Create index
    try {
      await client.query(
        q.CreateIndex({
          name: 'all_destinatarios',
          source: q.Collection('destinatarios')
        })
      )
      console.log('Index created')
    } catch (error) {
      if (error.message !== 'instance already exists') {
        throw error
      }
      console.log('Index already exists')
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'FaunaDB setup completed successfully' })
    }
  } catch (error) {
    console.error('Setup error:', error)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    }
  }
}