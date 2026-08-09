import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPayment extends Document {
  _id: Types.ObjectId;
  application: Types.ObjectId;
  utrNumber: string;
  amount: number;
  date: Date;
  recordedBy: Types.ObjectId;
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    application: { type: Schema.Types.ObjectId, ref: "Application", required: true },
    utrNumber: { type: String, required: true, unique: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IPayment>("Payment", PaymentSchema);
