import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    source: {
      type: String,
      enum: [
        "website",
        "phone",
        "whatsapp",
        "email",
        "walk-in",
        "referral",
        "instagram",
        "facebook",
        "google",
        "indiamart",
        "justdial",
        "other",
      ],
      default: "website",
      required: true,
    },

    projectType: {
      type: String,
      default: "",
    },
    service: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    propertyType: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    areaSqFt: {
      type: Number,
      min: 0,
    },

    estimatedBudget: {
      type: Number,
      min: 0,
    },

    requirements: {
      type: String,
      maxlength: 3000,
      default: "",
    },

    preferredContact: {
      type: String,
      enum: ["phone", "whatsapp", "email"],
      default: "phone",
    },

    status: {
      type: String,
      enum: [
        "new",
        "contacted",
        "qualified",
        "site-visit",
        "quotation-sent",
        "negotiation",
        "converted",
        "lost",
      ],
      default: "new",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    followUpDate: {
      type: Date,
      default: null,
    },

    followUps: [
      {
        scheduledAt: {
          type: Date,
          required: true,
        },

        purpose: {
          type: String,
          trim: true,
          maxlength: 500,
          default: "",
        },

        status: {
          type: String,
          enum: ["pending", "completed", "cancelled"],
          default: "pending",
        },

        completedAt: {
          type: Date,
          default: null,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],


    notes: [
      {
        text: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ phone: 1 });
leadSchema.index({ followUpDate: 1 });
leadSchema.index({ "followUps.scheduledAt": 1, "followUps.status": 1 });

const Lead = mongoose.model("Lead", leadSchema);

export default Lead;