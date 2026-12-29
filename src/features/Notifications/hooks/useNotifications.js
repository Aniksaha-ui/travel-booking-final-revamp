import { useCallback, useEffect, useState } from 'react'
import { getNotifications, markNotificationsRead } from '../service/notificationsService'

// shortcut: a new notification can take a minute to show, use websockets if it must appear at once
const POLL_INTERVAL_MS = 60_000

export default function useNotifications(isOpen) {
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (before) => {
    setIsLoading(true)
    try {
      const data = await getNotifications(before)
      setItems((current) => (before ? [...current, ...data.notifications] : data.notifications))
      setUnreadCount(data.unread_count)
      setHasMore(data.has_more)
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Unable to load notifications.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const markRead = async (target) => {
    try {
      const data = await markNotificationsRead(target)
      setUnreadCount(data.unread_count)
      setItems((current) =>
        current.map((item) => (item.id === target.id || item.id <= target.up_to ? { ...item, is_read: true } : item)),
      )
    } catch (markError) {
      setError(markError.message || 'Unable to update notifications.')
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeoutId)
  }, [load])

  useEffect(() => {
    if (isOpen) return undefined // the list must not jump while someone reads it
    const intervalId = window.setInterval(() => {
      if (!document.hidden) void load()
    }, POLL_INTERVAL_MS)
    return () => window.clearInterval(intervalId)
  }, [isOpen, load])

  return { error, hasMore, isLoading, items, load, markRead, unreadCount }
}
