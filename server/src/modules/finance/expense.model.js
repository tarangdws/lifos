import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['expense', 'income'], required: true, default: 'expense' },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, uppercase: true, trim: true, minlength: 3, maxlength: 3, default: 'INR' },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, default: '', maxlength: 300 },
    occurredAt: { type: Date, required: true, default: Date.now },
    paymentMethod: { type: String, trim: true, default: 'UPI', maxlength: 40 },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, occurredAt: -1 });
expenseSchema.index({ userId: 1, type: 1, category: 1 });

export const Expense = mongoose.model('Expense', expenseSchema);
