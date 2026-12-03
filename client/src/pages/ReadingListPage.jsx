import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ReadingListContext } from '../context/ReadingListContext.jsx'

export default function ReadingListPage() {
  const { readingList, dispatch } = useContext(ReadingListContext)

  if (readingList.length === 0) {
    return (
      <div className="py-12 text-center">
        <h1 className="text-2xl font-bold">Your reading list is empty</h1>
        <p className="mt-2 text-slate-600">Find a book you like and press "Add to list".</p>
        <Link to="/" className="mt-4 inline-block text-indigo-700 underline">
          Browse the catalog
        </Link>
      </div>
    )
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Your reading list ({readingList.length})
        </h1>
        <button
          onClick={() => dispatch({ type: 'CLEAR_LIST' })}
          className="rounded-lg border border-rose-300 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
        >
          Clear list
        </button>
      </div>

      <ul className="space-y-3">
        {readingList.map((book) => (
          <li
            key={book.id}
            className="flex items-center justify-between gap-4 rounded-xl border bg-white p-4"
          >
            <div>
              <Link to={`/books/${book.id}`} className="font-semibold hover:text-indigo-700">
                {book.title}
              </Link>
              <p className="text-sm text-slate-600">
                by {book.author}
                {book.genre ? ` · ${book.genre}` : ''}
              </p>
            </div>
            <button
              onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}
              aria-label={`Remove ${book.title} from reading list`}
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}