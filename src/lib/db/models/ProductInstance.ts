import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const IntegrationToggleSchema = new Schema(
  {
    type: { type: String, enum: ["shopify", "crm"], required: true },
    enabled: { type: Boolean, default: false },
    config: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const ProductInstanceSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    namespace: { type: String, required: true },
    productType: { type: String, required: true }, // e.g. "ai-sales-assistant"
    displayName: { type: String, required: true },
    integrations: { type: [IntegrationToggleSchema], default: [] },
  },
  { timestamps: true }
);

ProductInstanceSchema.index({ projectId: 1, namespace: 1 }, { unique: true });

export type ProductInstanceDoc = InferSchemaType<typeof ProductInstanceSchema> & {
  _id: string;
};
export const ProductInstance: Model<ProductInstanceDoc> =
  (models.ProductInstance as Model<ProductInstanceDoc>) ||
  model<ProductInstanceDoc>("ProductInstance", ProductInstanceSchema);
