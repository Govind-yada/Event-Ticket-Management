const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required.'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Event code must be at least 2 characters.'],
      maxlength: [40, 'Event code cannot exceed 40 characters.'],
    },
    name: {
      type: String,
      required: [true, 'Event name is required.'],
      trim: true,
      minlength: [2, 'Event name must be at least 2 characters.'],
      maxlength: [140, 'Event name cannot exceed 140 characters.'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required.'],
      trim: true,
      minlength: [2, 'Venue must be at least 2 characters.'],
      maxlength: [160, 'Venue cannot exceed 160 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true,
      minlength: [2, 'Category must be at least 2 characters.'],
      maxlength: [60, 'Category cannot exceed 60 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters.'],
      default: '',
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time are required.'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required.'],
      min: [0, 'Ticket price cannot be negative.'],
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats count is required.'],
      min: [0, 'Available seats cannot be negative.'],
      validate: {
        validator: Number.isInteger,
        message: 'Available seats must be a whole number.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventSchema.index({ dateTime: 1 });
eventSchema.index({ category: 1, dateTime: 1 });
eventSchema.index({ ticketPrice: 1 });

module.exports = mongoose.model('Event', eventSchema);
