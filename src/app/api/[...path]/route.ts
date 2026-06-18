import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = "http://localhost:8080";

async function handleProxy(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const backendPath = url.pathname + url.search;
    const targetUrl = `${BACKEND_URL}${backendPath}`;

    let body: any = null;
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      try {
        body = await req.text();
      } catch (err) {
        // Body was empty or failed to parse
      }
    }

    const headers = new Headers();
    req.headers.forEach((value, key) => {
      if (!["host", "connection", "content-length", "accept-encoding"].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      body: body ? body : undefined,
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") || "";
    let data: any;

    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    // Return the response
    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error: any) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Internal Server Error in API Proxy", message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) { return handleProxy(req); }
export async function POST(req: NextRequest) { return handleProxy(req); }
export async function PUT(req: NextRequest) { return handleProxy(req); }
export async function DELETE(req: NextRequest) { return handleProxy(req); }
export async function PATCH(req: NextRequest) { return handleProxy(req); }
