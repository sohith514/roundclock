export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = Number(error.statusCode || error.status) || 500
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
