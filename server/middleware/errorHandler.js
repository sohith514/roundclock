export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)

  const statusCode =
    error.name === 'ValidationError' || error.name === 'CastError'
      ? 400
      : Number(error.statusCode || error.status) || 500
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message

  if (statusCode >= 500) {
    console.error(error)
  }

  res.status(statusCode).json({
    status: 'error',
    message,
  })
}
