export function getApiErrorMessage(error) {
  const responseData = error?.response?.data
  const validationMessage = responseData?.errors
    ?.map(item => item.message)
    .filter(Boolean)
    .join(' ')

  return (
    validationMessage ||
    responseData?.message ||
    (error?.code === 'ECONNABORTED'
      ? 'The request timed out. Please try again.'
      : 'Unable to reach the RoundClock API. Check your connection and try again.')
  )
}
