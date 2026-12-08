// Feature: Queue estimator - owner 2418986
// Hooks: live queue for a shop, and "is the logged-in user this shop's vendor?"
import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../firebase.js'
import { watchQueue, getShopOwner } from './queueApi.js'

export function useQueue(shopId) {
  const [queue, setQueue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    const stop = watchQueue(
      shopId,
      (data) => {
        setQueue(data)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )
    return stop
  }, [shopId])

  return { queue, loading, error }
}

export function useIsShopOwner(shopId) {
  const [user, setUser] = useState(null)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  useEffect(() => {
    let active = true
    if (!user) {
      setIsOwner(false)
      return
    }
    getShopOwner(shopId)
      .then((owner) => {
        if (active) setIsOwner(owner === user.uid)
      })
      .catch(() => {
        if (active) setIsOwner(false)
      })
    return () => {
      active = false
    }
  }, [shopId, user])

  return { user, isOwner }
}
