import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import AddToListButton from '../components/AddToListButton.jsx'

export default function BookDetail() {
  const { id } = useParams() // the ":id" part of /books/:id, always text
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        setBook(res.data)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return
        const status = err.response?.status
        if (status === 404) setError('We could not find that book.')
        else if (status === 400) setError('That is not a valid book link.')
        else setError('Could not reach the library server. Is the API running?')
        setLoading(false)
      })

    return () => controller.abort()
  }, [id])

  const backLink = (
    <Link to="/" className="text-indigo-700 underline">
      &larr; Back to the catalog
    </Link>
  )

  if (loading) {
    return <p className="py-12 text-center text-slate-500">Loading book...</p>
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="mb-3 text-rose-800">{error}</p>
        {backLink}
      </div>
    )
  }

  const available = book.availableCopies > 0

  return (
    <article>
      <div className="mb-6">{backLink}</div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="flex h-64 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 text-8xl font-bold text-white/90">
          {book.title.charAt(0).toUpperCase()}
        </div>

        <div className="md:col-span-2">
          <h1 className="text-3xl font-bold">{book.title}</h1>
          <p className="mt-1 text-lg text-slate-600">by {book.author}</p>

          <span
            className={`mt-4 inline-block rounded-full px-3 py-1 text-sm ${
              available ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {available ? 'Available to borrow' : 'All copies borrowed'}
          </span>

          <div className="mt-4">
            <AddToListButton book={book} />
          </div>

           <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border bg-white p-4 text-sm">
            <div>
              <dt className="text-slate-500">Genre</dt>
              <dd className="font-medium">{book.genre?.name ?? 'Uncategorised'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">ISBN</dt>
              <dd className="font-medium">{book.isbn}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Copies available</dt>
              <dd className="font-medium">
                {book.availableCopies} of {book.totalCopies}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  )
}