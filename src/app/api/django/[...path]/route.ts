import { NextRequest, NextResponse } from "next/server";
import { isIP } from "node:net";

import { handleMock } from "@/server/mock-api";

/**
 * Same-origin API gateway.
 *
 * - When DJANGO_API_URL is set, every request under /api/django/* is forwarded
 *   to Django with the access cookie forwarded as a bearer token.
 * - Login and refresh tokens are stored in HttpOnly cookies, not returned to
 *   browser JavaScript.
 * - Otherwise the in-memory demo backend answers, so the app is fully
 *   interactive without a running server.
 */

const DJANGO_API_URL = process.env.DJANGO_API_URL?.replace(/\/+$/, "") ?? "";
const ACCESS_COOKIE = "sahara.access";
const REFRESH_COOKIE = "sahara.refresh";
const AUTH_COOKIE_PATH = "/api/django";

export const dynamic = "force-dynamic";

function setAuthCookies(req: NextRequest, res: NextResponse, access: string, refresh: string) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || req.nextUrl.protocol === "https:",
    sameSite: "lax" as const,
    path: AUTH_COOKIE_PATH,
  };
  res.cookies.set(ACCESS_COOKIE, access, { ...cookieOptions, maxAge: 30 * 60 });
  res.cookies.set(REFRESH_COOKIE, refresh, { ...cookieOptions, maxAge: 14 * 24 * 60 * 60 });
}

function clearAuthCookies(req: NextRequest, res: NextResponse) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || req.nextUrl.protocol === "https:",
    sameSite: "lax" as const,
    path: AUTH_COOKIE_PATH,
    maxAge: 0,
  };
  res.cookies.set(ACCESS_COOKIE, "", cookieOptions);
  res.cookies.set(REFRESH_COOKIE, "", cookieOptions);
}

function finishAuthResponse(
  req: NextRequest,
  response: NextResponse,
  payload: unknown,
  path: string,
  isDemo: boolean,
): NextResponse {
  const isLogin = path === "/auth/token/";
  const isRefresh = path === "/auth/token/refresh/";
  const isLogout = path === "/auth/logout/";
  if (isLogout) {
    clearAuthCookies(req, response);
    return response;
  }
  if (!isLogin && !isRefresh) return response;
  if (!response.ok) {
    if (isRefresh) clearAuthCookies(req, response);
    return response;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ detail: "Invalid authentication response." }, { status: 502 });
  }

  const data = { ...(payload as Record<string, unknown>) };
  const access = data.access;
  const refresh = data.refresh ?? (isDemo ? req.cookies.get(REFRESH_COOKIE)?.value : undefined);
  if (typeof access !== "string" || typeof refresh !== "string") {
    return NextResponse.json({ detail: "Authentication tokens were not returned." }, { status: 502 });
  }
  delete data.access;
  delete data.refresh;
  const securedResponse = NextResponse.json(data, {
    status: response.status,
    headers: response.headers,
  });
  setAuthCookies(req, securedResponse, access, refresh);
  return securedResponse;
}

async function forward(req: NextRequest, path: string[]): Promise<NextResponse> {
  // Django URLs all end with "/"; append it here so Django never issues
  // an APPEND_SLASH 301 (which would strip the POST body).
  const apiPath = `/${path.join("/")}/`;
  const search = req.nextUrl.search;
  const isRefresh = apiPath === "/auth/token/refresh/";
  const isLogout = apiPath === "/auth/logout/";
  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  if (DJANGO_API_URL) {
    const url = `${DJANGO_API_URL}/api${apiPath}${search}`;
    const headers = new Headers();
    const proxySecret = process.env.DJANGO_PROXY_SECRET;
    const clientIp = req.headers.get("x-real-ip")
      ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim();
    if (proxySecret) {
      headers.set("X-Django-Proxy-Secret", proxySecret);
      headers.set("X-Forwarded-Proto", req.nextUrl.protocol.slice(0, -1));
      if (clientIp && isIP(clientIp)) headers.set("X-Forwarded-For", clientIp);
    }
    if (
      accessToken
      && apiPath !== "/auth/register/"
      && apiPath !== "/auth/token/"
      && apiPath !== "/auth/token/refresh/"
      && !isLogout
    ) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    const contentType = req.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    headers.set("Accept", "application/json");

    let body: string | undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const text = await req.text();
      body = text;
      if (isRefresh || isLogout) {
        let payload: Record<string, unknown> = {};
        if (text) {
          try {
            const parsed: unknown = JSON.parse(text);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              payload = parsed as Record<string, unknown>;
            }
          } catch {
            payload = {};
          }
        }
        if (refreshToken) payload.refresh = refreshToken;
        body = JSON.stringify(payload);
        headers.set("Content-Type", "application/json");
      }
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
      const response = new NextResponse(
        upstream.status === 204 ? null : text,
        { status: upstream.status, headers: outHeaders },
      );
      let payload: unknown;
      try {
        payload = text ? JSON.parse(text) : null;
      } catch {
        payload = null;
      }
      return finishAuthResponse(req, response, payload, apiPath, false);
    } catch {
      const response = NextResponse.json({ detail: "Backend unreachable." }, { status: 502 });
      if (isRefresh || isLogout) clearAuthCookies(req, response);
      return response;
    }
  }

  // ----- demo mode -----
  if (isLogout) {
    const response = new NextResponse(null, {
      status: 204,
      headers: { "x-sahara-mode": "demo" },
    });
    clearAuthCookies(req, response);
    return response;
  }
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
    if (isRefresh && body && refreshToken) body.refresh = refreshToken;
  }
  const result = handleMock({
    method: req.method,
    path: apiPath,
    params: req.nextUrl.searchParams,
    body,
    authHeader:
      accessToken
      && apiPath !== "/auth/register/"
      && apiPath !== "/auth/token/"
      && apiPath !== "/auth/token/refresh/"
      ? `Bearer ${accessToken}`
      : null,
  });
  const headers = new Headers({ "Content-Type": "application/json" });
  headers.set("x-sahara-mode", "demo");
  if (result.status === 204) {
    return new NextResponse(null, { status: 204, headers });
  }
  const response = NextResponse.json(result.json, { status: result.status, headers });
  return finishAuthResponse(req, response, result.json, apiPath, true);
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
