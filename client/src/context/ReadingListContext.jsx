import { createContext, useEffect, useReducer } from 'react'

const STORAGE_KEY = 'readingList'

export const ReadingListContext = createContext(null)

// (current list, what happened) => new list
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // a book can only be on the list once
      if (state.some((book) => book.id === action.payload.id)) return state
      return [...state, action.payload]
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

// runs once, when the provider first appears: restore the saved list, if any
function loadSavedList() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, [], loadSavedList)

  // every time the list changes, save it
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList))
    } catch {
      // storage is full or blocked: the list still works, it just won't be saved
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}