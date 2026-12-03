import { useContext } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ReadingListContext } from '../context/ReadingListContext.jsx'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-indigo-700'
  }`

export default function Navbar() {
  const { readingList } = useContext(ReadingListContext)
  const navigate = useNavigate()
  useLocation() // re-render on every page change, so Login/Logout stays up to date
  const loggedIn = Boolean(localStorage.getItem('token'))

  function handleLogout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-auto text-xl font-bold text-indigo-700">
          Library Catalog
        </Link>

        <NavLink to="/" end className={linkClass}>
          Catalog
        </NavLink>

        <NavLink to="/reading-list" className={linkClass}>
          Reading List
          <span
            aria-label={`${readingList.length} books on your reading list`}
            className="ml-2 inline-flex min-w-6 justify-center rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white"
          >
            {readingList.length}
          </span>
        </NavLink>

        <NavLink to="/book-space" className={linkClass}>
          Book a Space
        </NavLink>

        {loggedIn ? (
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
          >
            Log out
          </button>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>
              Log in
            </NavLink>
            <NavLink to="/register" className={linkClass}>
              Register
            </NavLink>
          </>
        )}
      </nav>
    </header>
  )
}