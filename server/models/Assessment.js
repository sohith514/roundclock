import { Schema, model } from 'mongoose'

const assessmentSchema = new Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    receivedAt: { type: Date, required: true },
    durationHours: {
      type: Number,
      required: true,
      min: 1,
      max: 720,
      validate: {
        validator: Number.isInteger,
        message: 'Duration must be a whole number of hours.',
      },
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'In Progress', 'Submitted'],
      default: 'Pending',
    },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true, toJSON: { virtuals: true } }
)

// Recalculate when either input changes. The database stores only the inputs.
assessmentSchema.virtual('dueAt').get(function () {
  const { receivedAt, durationHours } = this
  if (!receivedAt || !Number.isInteger(durationHours) || durationHours < 1 || durationHours > 720) {
    return null
  }
  const deadline = new Date(receivedAt.getTime() + durationHours * 3_600_000)
  return Number.isNaN(deadline.getTime()) ? null : deadline
})

export default model('Assessment', assessmentSchema)
