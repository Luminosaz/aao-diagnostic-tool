import { NextResponse } from "next/server";

import { diagnoseToolDefinition, normalizeToolDefinition } from "@/lib/diagnostics";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as unknown;
    const tool = normalizeToolDefinition(payload);
    const result = diagnoseToolDefinition(tool);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "诊断请求无法处理。",
      },
      { status: 400 },
    );
  }
}
