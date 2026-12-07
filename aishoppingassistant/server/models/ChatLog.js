import mongoose from 'mongoose';

const chatLogSchema = new mongoose.Schema(
  {
    messageId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      default: null,
      index: true,
    },
    query: {
      type: String,
      required: true,
    },
    toolsUsed: {
      type: [String],
      default: [],
    },
    latencyMs: {
      type: Number,
      required: true,
      min: 0,
    },
    inputTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    outputTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    cached: {
      type: Boolean,
      default: false,
    },
    fallback: {
      type: Boolean,
      default: false,
    },
    hallucinationsBlocked: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      enum: [1, -1, null],
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    versionKey: false,
  }
);

const ChatLog = mongoose.models.ChatLog || mongoose.model('ChatLog', chatLogSchema);

export default ChatLog;

