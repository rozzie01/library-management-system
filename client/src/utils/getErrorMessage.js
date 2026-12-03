// Turns a failed axios request into one friendly sentence for the user.
export function getErrorMessage(err) {
  if (!err.response) {
    return 'Could not reach the library server. Is the API running?'
  }

  const { status, data } = err.response
  if (status === 429) {
    return 'Too many attempts. Please wait a minute and try again.'
  }

  // Nest sends either one message or a list of validation messages
  const message = Array.isArray(data?.message) ? data.message.join('. ') : data?.message
  return message || `Something went wrong (${status}).`
}