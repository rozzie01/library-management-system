import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard.jsx'

const PAGE_SIZE = 9

export default function BookGrid({ search, genreId, page, onPageChange }) {
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    axios
      .get(`${import.meta.env.VITE_API_URL}/books`, {
        // only send the filters that are actually set
        params: {
          ...(genreId && { genreId }),
          ...(search && { search }),
          page,
          limit: PAGE_SIZE,
        },
        signal: controller.signal,
      })
      .then((res) => {
        setBooks(res.data.data) // the API wraps the list: { data: [...], meta: {...} }
        setMeta(res.data.meta)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return // an older request was cancelled on purpose
        setError(
          err.response
            ? `The server answered with an error (${err.response.status}).`
            : 'Could not reach the library server. Is the API running?',
        )
        setLoading(false)
      })

    // cleanup: if filters change before the answer arrives, ignore the old request
    return () => controller.abort()
  }, [search, genreId, page, retryCount])

  if (loading) {
    return <p className="py-12 text-center text-slate-500">Loading books...</p>
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-rose-800">{error}</p>
        <button
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>
    )
  }

  if (books.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg font-medium">No books found</p>
        <p className="mt-1 text-slate-600">Try a different search or choose another genre.</p>
      </div>
    )
  }

  return (
    <>
      <p className="mb-4 text-sm text-slate-600">
        {meta.total} {meta.total === 1 ? 'book' : 'books'} found
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {meta.totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= meta.totalPages}
            className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </>
  )
}