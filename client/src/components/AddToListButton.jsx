import { useContext } from 'react'
import { ReadingListContext } from '../context/ReadingListContext.jsx'

export default function AddToListButton({ book }) {
  const { readingList, dispatch } = useContext(ReadingListContext)
  const onList = readingList.some((item) => item.id === book.id)

  function handleClick() {
    if (onList) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id })
    } else {
      // save only what the list needs, not the whole book record
      dispatch({
        type: 'ADD_BOOK',
        payload: {
          id: book.id,
          title: book.title,
          author: book.author,
          genre: book.genre?.name ?? null,
        },
      })
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={onList}
      aria-label={`${onList ? 'Remove' : 'Add'} ${book.title} ${onList ? 'from' : 'to'} reading list`}
      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
        onList
          ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
          : 'border-indigo-600 bg-white text-indigo-700 hover:bg-indigo-50'
      }`}
    >
      {onList ? 'On your list' : 'Add to list'}
    </button>
  )
}