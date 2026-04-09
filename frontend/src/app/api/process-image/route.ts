/**
 * API Route: /api/process-image
 * Proxies image processing requests to the Python FastAPI backend.
 * This avoids CORS issues and keeps the backend URL server-side.
 */

import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const blurRadius = formData.get("blurRadius") || "10";
    const brightness = formData.get("brightness") || "0.5";

    // Forward to Python backend
    const backendForm = new FormData();
    backendForm.append("file", file);

    const backendUrl = `${API_BASE_URL}/process-image?blur_radius=${blurRadius}&brightness=${brightness}`;

    const response = await fetch(backendUrl, {
      method: "POST",
      body: backendForm,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: "Backend error" }));
      return NextResponse.json(
        { success: false, error: errorData.detail || "Processing failed" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Process image proxy error:", message);
    return NextResponse.json(
      { success: false, error: `Failed to connect to backend: ${message}` },
      { status: 502 }
    );
  }
}
