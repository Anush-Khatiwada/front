import { NextRequest, NextResponse } from "next/server";

import { handleMock } from "@/server/mock-api";

/**
 * Same-origin API gateway.
 *
 * - When DJANGO_API_URL is set, every request under /api/django/* is forwarded
 *   verbatim to the Django backend (Authorization header included).
 * - Otherwise the in-memory demo backend answers, so the app is fully
 *   interactive without a running server.
 */

const DJANGO_API_URL = process.env.DJANGO_API_URL?.replace(/\/+$/, "") ?? "";

export const dynamic = "force-dynamic";

async function forward(req: NextRequest, path: string[]): Promise<NextResponse> {
  // Django URLs all end with "/"; append it here so Django never issues
  // an APPEND_SLASH 301 (which would strip the POST body).
  const apiPath = `/${path.join("/")}/`;
  const search = req.nextUrl.search;

  if (DJANGO_API_URL) {
    const url = `${DJANGO_API_URL}/api${apiPath}${search}`;
    const headers = new Headers();
    const auth = req.headers.get("authorization");
    if (auth) headers.set("Authorization", auth);
    const contentType = req.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    headers.set("Accept", "application/json");

    let body: string | undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      body = await req.text();
    }

    try {
      const upstream = await fetch(url, {
        method: req.method,
        headers,
        body,
        cache: "no-store",
        redirect: "manual",
      });
      const text = await upstream.text();
      const outHeaders = new Headers();
      outHeaders.set("Content-Type", upstream.headers.get("content-type") ?? "application/json");
      outHeaders.set("x-sahara-mode", "live");
      return new NextResponse(text, { status: upstream.status, headers: outHeaders });
    } catch {
      return NextResponse.json({ detail: "Backend unreachable." }, { status: 502 });
    }
  }

  // ----- demo mode -----
  let body: Record<string, unknown> | null = null;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const text = await req.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
    }
  }
  const result = handleMock({
    method: req.method,
    path: apiPath,
    params: req.nextUrl.searchParams,
    body,
    authHeader: req.headers.get("authorization"),
  });
  const headers = new Headers({ "Content-Type": "application/json" });
  headers.set("x-sahara-mode", "demo");
  if (result.status === 204) {
    return new NextResponse(null, { status: 204, headers });
  }
  return NextResponse.json(result.json, { status: result.status, headers });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return forward(req, path);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return forward(req, path);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return forward(req, path);
}
export async function PUT(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return forward(req, path);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return forward(req, path);
}
