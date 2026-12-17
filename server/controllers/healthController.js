export function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    message: 'RoundClock API is healthy',
  })
}
