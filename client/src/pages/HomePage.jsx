import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import BookGrid from '../components/BookGrid.jsx'
import SearchBar from '../components/SearchBar.jsx'

export default function HomePage() {
  // the shared filter state lives here, in the lowest common parent
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [page, setPage] = useState(1)
  const [genres, setGenres] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    axios
      .get(`${import.meta.env.VITE_API_URL}/genres`, { signal: controller.signal })
      .then((res) => setGenres(res.data))
      .catch((err) => {
        if (!axios.isCancel(err)) console.error('Could not load genres', err)
      })
    return () => controller.abort()
  }, [])

  // a new search or genre always starts again from page 1
  const handleSearch = useCallback((value) => {
    setSearch(value)
    setPage(1)
  }, [])

  function handleGenreChange(event) {
    setGenreId(event.target.value)
    setPage(1)
  }

  return (
    <section>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchBar onSearch={handleSearch} />

        <select
          value={genreId}
          onChange={handleGenreChange}
          aria-label="Filter by genre"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 shadow-sm sm:w-56"
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} page={page} onPageChange={setPage} />
    </section>
  )
}