
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        invoice: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Invoice",
            required: true,
            index: true,
        },

        paymentNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01,
        },

        paymentDate: {
            type: Date,
            required: true,
            default: Date.now,
        },

        paymentMode: {
            type: String,
            enum: [
                "cash",
                "upi",
                "bank-transfer",
                "cheque",
                "other",
            ],
            required: true,
        },

        transactionReference: {
            type: String,
            trim: true,
            default: "",
            maxlength: 200,
        },

        notes: {
            type: String,
            trim: true,
            default: "",
            maxlength: 2000,
        },

        receivedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

paymentSchema.index({ invoice: 1, paymentDate: -1 });
paymentSchema.index({ createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
