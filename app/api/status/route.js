import { NextResponse } from "next/server";
import { providerStatus } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

/** Which AI features are available. Never returns keys or other secrets. */
export function GET() {
  return NextResponse.json(providerStatus());
}
