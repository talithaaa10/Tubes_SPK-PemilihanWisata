import { NextResponse } from "next/server";
import { readCloudState, writeCloudState } from "@/lib/cloud-store";
import { isValidAppState } from "@/lib/state-validation";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  try {
    const data = await readCloudState();
    return NextResponse.json(data, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("GET /api/state failed:", err);
    return NextResponse.json(
      { error: "Gagal memuat data dari server." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!isValidAppState(body)) {
    return NextResponse.json(
      { error: "Format data tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const res = await writeCloudState(body);
    return NextResponse.json(
      { ok: true, persisted: res.persisted, state: body },
      { headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    console.error("PUT /api/state failed:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data ke server." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
