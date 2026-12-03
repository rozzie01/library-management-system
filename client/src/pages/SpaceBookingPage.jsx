import { useState } from 'react'

// hardcoded for now: the real list and conflict-checking come from the API next week
const SPACES = [
  { id: '1', name: 'Room A (4 seats)' },
  { id: '2', name: 'Room B (6 seats)' },
  { id: '3', name: 'Quiet Study Pod (1 seat)' },
]

const emptyForm = { spaceId: '', date: '', startTime: '', endTime: '' }

export default function SpaceBookingPage() {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [request, setRequest] = useState(null)

  // today's date in YYYY-MM-DD, so past dates can't be picked (worked out once)
  const [today] = useState(() => new Date().toLocaleDateString('en-CA'))

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    setRequest(null)

    if (form.endTime <= form.startTime) {
      setError('The end time must be after the start time.')
      return
    }

    setError('')
    // next week this becomes: axios.post(`${import.meta.env.VITE_API_URL}/bookings`, form)
    setRequest(form)
    setForm(emptyForm)
  }

  const chosenSpace = request && SPACES.find((space) => space.id === request.spaceId)

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Book a study space</h1>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-white p-6 shadow-sm">
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        <label className="block text-sm font-medium">
          Space
          <select
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Select a study space</option>
            {SPACES.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Date
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            min={today}
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-medium">
            Start time
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            End time
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          Request booking
        </button>
      </form>

      {request && (
        <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <p className="font-medium text-emerald-800">Booking request ready</p>
          <p className="mt-1 text-emerald-900">
            {chosenSpace?.name} on {request.date}, {request.startTime} to {request.endTime}.
          </p>
          <p className="mt-2 text-emerald-700">
            It isn't sent to the server yet. That connection is built next week.
          </p>
        </div>
      )}
    </div>
  )
}