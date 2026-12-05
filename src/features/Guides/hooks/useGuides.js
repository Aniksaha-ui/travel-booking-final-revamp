import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { fetchGuides } from '../service/guidesService'

const DEFAULT_PAGINATION = {
  currentPage: 1,
  from: 0,
  lastPage: 1,
  to: 0,
  total: 0,
}

export default function useGuides() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let active = true

    const loadGuides = async () => {
      try {
        const result = await fetchGuides({ page, search: debouncedSearch })
        if (!active) return
        setItems(result.rows)
        setPagination(result.pagination)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load guides.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadGuides()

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

  return {
    error,
    isLoading,
    items,
    page,
    pagination,
    refresh,
    search,
    setPage: handleSetPage,
    setSearch: handleSetSearch,
  }
}
