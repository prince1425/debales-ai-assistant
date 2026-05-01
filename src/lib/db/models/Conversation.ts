import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ConversationSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    productInstanceId: {
      type: Schema.Types.ObjectId,
      ref: "ProductInstance",
      required: true,
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "New chat" },
  },
  { timestamps: true }
);

export type ConversationDoc = InferSchemaType<typeof ConversationSchema> & { _id: string };
export const Conversation: Model<ConversationDoc> =
  (models.Conversation as Model<ConversationDoc>) ||
  model<ConversationDoc>("Conversation", ConversationSchema);
