import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Drives the admin dashboard layout/widgets.
 *
 * Each section has an ordered list of widgets. Editing this document in MongoDB
 * changes the rendered admin dashboard (no code change).
 */
const WidgetSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "stat",
        "list",
        "chart-bar",
        "chart-line",
        "table",
        "markdown",
        "integration-status",
      ],
      required: true,
    },
    title: { type: String, required: true },
    // Widget-specific config (data source key, filters, etc.)
    props: { type: Schema.Types.Mixed, default: {} },
    width: { type: String, enum: ["sm", "md", "lg", "full"], default: "md" },
  },
  { _id: false }
);

const SectionSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    widgets: { type: [WidgetSchema], default: [] },
  },
  { _id: false }
);

const DashboardConfigSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
      index: true,
    },
    title: { type: String, default: "Admin Dashboard" },
    sections: { type: [SectionSchema], default: [] },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export type DashboardConfigDoc = InferSchemaType<typeof DashboardConfigSchema> & {
  _id: string;
};
export const DashboardConfig: Model<DashboardConfigDoc> =
  (models.DashboardConfig as Model<DashboardConfigDoc>) ||
  model<DashboardConfigDoc>("DashboardConfig", DashboardConfigSchema);
