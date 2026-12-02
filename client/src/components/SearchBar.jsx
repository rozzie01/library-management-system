import { useEffect, useState } from 'react'

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    // wait 400ms after the last keystroke, then report the search text
    const timer = setTimeout(() => onSearch(query.trim()), 400)
    // cleanup: a new keystroke cancels the previous timer
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <input
      type="search"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search by title or author..."
      aria-label="Search books by title or author"
      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
    />
  )
}