import { useCallback, useEffect, useState } from 'react'

// Ejecuta una función async (un servicio) y expone { data, loading, error, reload, setData }.
// `deps` funciona igual que en useEffect: si cambian, vuelve a pedir los datos.
export default function useFetch(fetcher, deps = []) {
  const [version, setVersion] = useState(0)
  const requestKey = JSON.stringify([...deps, version])
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    let ignore = false
    fetcher()
      .then((data) => !ignore && setResult({ key: requestKey, data, error: null }))
      .catch((error) => !ignore && setResult({ key: requestKey, data: null, error }))
    return () => {
      ignore = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  // Permite actualizar los datos localmente (ej: tras guardar un cambio)
  const setData = useCallback(
    (updater) =>
      setResult((r) => ({ ...r, data: typeof updater === 'function' ? updater(r.data) : updater })),
    [],
  )

  return {
    data: result.data,
    error: result.error,
    loading: result.key !== requestKey,
    reload,
    setData,
  }
}
