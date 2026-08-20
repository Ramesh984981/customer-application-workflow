import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idempotencyKey = req.headers.get("x-idempotency-key");
    const simulateError = req.headers.get("x-simulate-error") === "true";

    if (simulateError) {
      return NextResponse.json(
        {
          error: "External Service Simulation Failure: Gateway 503",
          status: 503,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      externalReference: "EXT-MOCK-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      receivedAt: new Date().toISOString(),
      idempotencyKey: idempotencyKey || null,
      message: "Application payload successfully ingested into external clearing house.",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
