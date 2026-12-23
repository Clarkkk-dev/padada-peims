
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [connection, setConnection] = useState('Checking connection...')

  useEffect(() => {
    async function testConnection() {
      try {
        const { error } = await supabase
          .from('connection_test')
          .select('*')
          .limit(1)

        if (error && error.code === '42P01') {
          setConnection('Connected to Supabase! Database table not created yet.')
        } else if (error) {
          setConnection(`Supabase response: ${error.message}`)
        } else {
          setConnection('Connected to Supabase successfully!')
        }
      } catch (error) {
        setConnection(`Connection failed: ${error.message}`)
      }
    }

    testConnection()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          Barangay Property and Equipment Inventory
        </h1>

        <p className="mt-4 text-gray-600">
          Supabase Connection Status:
        </p>

        <p className="mt-2 font-semibold">
          {connection}
        </p>
      </div>
    </div>
  )
}

export default App
