import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { fetchHotelCheckIns, updateHotelCheckInStatus } from '../service/hotelCheckInService'

const DEFAULT_PAGINATION = {
  currentPage: 1,
  from: 0,
  lastPage: 1,
  to: 0,
  total: 0,
}

export default function useHotelCheckIn() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [updatingBookingId, setUpdatingBookingId] = useState(null)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let active = true

    const loadCheckIns = async () => {
      try {
        const result = await fetchHotelCheckIns({ page, search: debouncedSearch })
        if (!active) return
        setItems(result.rows)
        setPagination(result.pagination)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load hotel check-in records.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadCheckIns()

    return () => {
      active = false
    }
  }, [debouncedSearch, page, refreshKey, toast])

  const refresh = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const handleSetPage = useCallback((nextPage) => {
    setIsLoading(true)
    setPage(nextPage)
  }, [])

  const handleSetSearch = useCallback((nextSearch) => {
    setIsLoading(true)
    setSearch(nextSearch)
  }, [])

  const changeCheckInStatus = useCallback(
    async (hotelBookingId, status) => {
      setUpdatingBookingId(hotelBookingId)

      try {
        await updateHotelCheckInStatus({ hotelBookingId, status })
        setItems((currentItems) =>
          currentItems.map((item) =>
            String(item.hotel_booking_id) === String(hotelBookingId) ? { ...item, status } : item,
          ),
        )
        toast.success(
          status === 'checked_in' ? 'Customer checked in successfully.' : 'Customer checked out successfully.',
        )
      } catch (updateError) {
        toast.error(updateError.message || 'Unable to update check-in status.')
      } finally {
        setUpdatingBookingId(null)
      }
    },
    [toast],
  )

  return {
    changeCheckInStatus,
    error,
    isLoading,
    items,
    page,
    pagination,
    refresh,
    search,
    setPage: handleSetPage,
    setSearch: handleSetSearch,
    updatingBookingId,
  }
}
