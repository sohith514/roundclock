import mongoose from 'mongoose'

export async function connectDB({ uri, user, pass }) {
  await mongoose.connect(uri, {
    user,
    pass,
    authSource: 'admin',
    serverSelectionTimeoutMS: 10000,
  })
}

export async function isDBConnected() {
  const connection = mongoose.connection
  if (connection.readyState !== 1) return false

  try {
    await connection.db.command({ ping: 1 }, { timeoutMS: 2500 })
    return true
  } catch {
    return false
  }
}

export function disconnectDB() {
  return mongoose.disconnect()
}
