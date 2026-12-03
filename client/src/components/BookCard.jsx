import { Link } from 'react-router-dom'
import AddToListButton from './AddToListButton.jsx'

export default function BookCard({ book }) {
  const available = book.availableCopies > 0

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/books/${book.id}`} className="group flex flex-1 flex-col">
        <div className="flex h-36 items-center justify-center bg-linear-to-br from-indigo-500 to-purple-600 text-5xl font-bold text-white/90">
          {book.title.charAt(0).toUpperCase()}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          <h3 className="line-clamp-2 text-lg font-semibold group-hover:text-indigo-700">
            {book.title}
          </h3>
          <p className="text-sm text-slate-600">by {book.author}</p>

          <div className="mt-auto flex items-center justify-between pt-3 text-xs">
            <span className="rounded-full bg-slate-100 px-2 py-1">
              {book.genre?.name ?? 'Uncategorised'}
            </span>
            <span className={available ? 'text-emerald-700' : 'text-rose-700'}>
              {available ? `${book.availableCopies} available` : 'All borrowed'}
            </span>
          </div>
        </div>
      </Link>

      <div className="border-t border-slate-100 p-3">
        <AddToListButton book={book} />
      </div>
    </div>
  )
}