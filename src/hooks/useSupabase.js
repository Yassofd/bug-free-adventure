import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// Hook générique pour fetcher des données
export function useFetch(table, options = {}) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    async function fetch() {
      setLoading(true)
      let query = supabase.from(table).select(options.select || '*')

      if (options.eq)     query = query.eq(options.eq[0], options.eq[1])
      if (options.filter) options.filter.forEach(([col, val]) => { query = query.eq(col, val) })
      if (options.order)  query = query.order(options.order[0], { ascending: options.order[1] ?? true })
      if (options.limit)  query = query.limit(options.limit)
      if (options.single) query = query.single()

      const { data, error } = await query
      if (error) setError(error)
      else       setData(data)
      setLoading(false)
    }
    fetch()
  }, [table, JSON.stringify(options)])

  return { data, loading, error }
}
