import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from './client.js'

export function useProduct(sku) {
  const { i18n } = useTranslation()
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState(null)
  const key = `${sku}:${i18n.language}:${request}`

  useEffect(() => {
    const controller = new AbortController()
    api.get(`/api/catalog/products/${encodeURIComponent(sku)}/`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ key, status: 'ready', product: data })
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ key, status: error.response?.status === 404 ? 'missing' : 'error' })
        }
      })
    return () => controller.abort()
  }, [sku, key])

  return {
    ...(result?.key === key ? result : { status: 'loading' }),
    retry: () => setRequest((n) => n + 1),
  }
}
