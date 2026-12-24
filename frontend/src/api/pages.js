import { api } from './client.js'

// Some lists are plain arrays, others use DRF page numbers. Keep requests on
// the original endpoint even when the response contains an absolute next URL.
export async function fetchList(path, params = {}, signal) {
  const items = []
  let page = 1
  while (true) {
    const { data } = await api.get(path, {
      params: page === 1 ? params : { ...params, page },
      signal,
    })
    if (Array.isArray(data)) return items.concat(data)
    if (!Array.isArray(data?.results)) throw new Error('Invalid list response')
    items.push(...data.results)
    if (!data.next || !data.results.length) return items
    const nextPage = Number(new URL(data.next, window.location.origin).searchParams.get('page'))
    if (!Number.isInteger(nextPage) || nextPage <= page) throw new Error('Invalid next page')
    page = nextPage
  }
}
