import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AUTH_CHANGED_EVENT } from '../api/client.js'
import { CART_UPDATED_EVENT, getCart } from '../pages/Cart/cart.js'

const Snapshot = createContext(null)
const guest = { status: 'guest', cart: null }

// One read of the server cart for the whole page, including cards in sliders.
// Mutations still go through the existing services and cart-updated event.
export function CartSnapshot({ children }) {
  const { i18n } = useTranslation()
  const [state, setState] = useState({ status: 'loading', cart: null })
  const revision = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++revision.current
    if (!localStorage.getItem('ventum_access_token')) {
      setState(guest)
      return
    }
    setState(({ cart }) => ({ status: 'loading', cart }))
    try {
      const cart = await getCart()
      if (revision.current === id) setState({ status: 'ready', cart })
    } catch (error) {
      if (revision.current === id) {
        setState(error.response?.status === 401 ? guest : { status: 'error', cart: null })
      }
    }
  }, [])

  useEffect(() => {
    const sessionChanged = () => {
      setState(guest)
      refresh()
    }
    const restored = (event) => {
      if (event.persisted) refresh()
    }
    refresh()
    window.addEventListener(CART_UPDATED_EVENT, refresh)
    window.addEventListener(AUTH_CHANGED_EVENT, sessionChanged)
    window.addEventListener('pageshow', restored)
    return () => {
      ++revision.current
      window.removeEventListener(CART_UPDATED_EVENT, refresh)
      window.removeEventListener(AUTH_CHANGED_EVENT, sessionChanged)
      window.removeEventListener('pageshow', restored)
    }
  }, [refresh, i18n.language])

  return <Snapshot.Provider value={{ ...state, refresh }}>{children}</Snapshot.Provider>
}

export function useCartSnapshot() {
  return useContext(Snapshot)
}
