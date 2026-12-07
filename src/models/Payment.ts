import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPayment extends Document {
  studentId: string;
  studentName: string;
  amount: number;
  currency?: string;
  status: "paid" | "pending" | "overdue";
  dueDate: Date;
  paidAt?: Date;
  classGrade?: string;
  batch?: string;
  description?: string;
  reminderSentAt?: Date;
  reminderCount?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["paid", "pending", "overdue"], default: "pending" },
    dueDate: { type: Date, required: true },
    paidAt: { type: Date },
    classGrade: { type: String },
    batch: { type: String },
    description: { type: String, default: "Tuition & Course Academic Fee" },
    reminderSentAt: { type: Date },
    reminderCount: { type: Number, default: 0 },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    paymentMethod: { type: String },
    receiptNumber: { type: String },
  },
  { timestamps: true }
);

PaymentSchema.index({ studentId: 1, dueDate: -1 });
PaymentSchema.index({ dueDate: -1 });
PaymentSchema.index({ razorpayOrderId: 1 });

export const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
export default Payment;
