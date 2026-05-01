import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const StepSchema = new Schema(
  {
    label: { type: String, required: true },
    detail: { type: String, default: "" },
  },
  { _id: false }
);

const MessageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    productInstanceId: {
      type: Schema.Types.ObjectId,
      ref: "ProductInstance",
      required: true,
    },
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    steps: { type: [StepSchema], default: [] },
  },
  { timestamps: true }
);

export type MessageDoc = InferSchemaType<typeof MessageSchema> & { _id: string };
export const Message: Model<MessageDoc> =
  (models.Message as Model<MessageDoc>) || model<MessageDoc>("Message", MessageSchema);
