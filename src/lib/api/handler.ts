import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/lib/access/errors";

export function jsonError(e: unknown) {
  if (e instanceof ZodError) {
    return NextResponse.json(
      { error: "ValidationError", issues: e.flatten() },
      { status: 400 }
    );
  }
  if (e instanceof AppError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  const msg = e instanceof Error ? e.message : "Server error";
  console.error("Unhandled route error:", e);
  return NextResponse.json({ error: msg }, { status: 500 });
}
