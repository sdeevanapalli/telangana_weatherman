import { NextResponse } from "next/server";
import { getSupabaseService } from "@/lib/supabase";

// GET /api/admin/forecasts/[id] — Fetch single forecast by ID
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("forecasts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("GET /api/admin/forecasts/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch forecast." },
      { status: 500 }
    );
  }
}

// PUT /api/admin/forecasts/[id] — Update single forecast by ID
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseService();
    const body = await request.json();
    
    const { rawText, parsedData, isPublished } = body;

    if (!rawText || !parsedData) {
      return NextResponse.json(
        { error: "rawText and parsedData are required." },
        { status: 400 }
      );
    }

    // Fetch existing forecast to see if it is transitioning from Draft to Published
    const { data: existing } = await supabase
      .from("forecasts")
      .select("is_published")
      .eq("id", id)
      .single();

    const isNewlyPublished = isPublished && (!existing || !existing.is_published);

    const updatedForecast = {
      raw_text: rawText,
      parsed_json: parsedData,
      is_published: isPublished,
      published_at: isPublished ? (existing?.is_published ? undefined : new Date().toISOString()) : null,
    };

    // Remove undefined fields
    if (updatedForecast.published_at === undefined) {
      delete (updatedForecast as any).published_at;
    }

    const { data, error } = await supabase
      .from("forecasts")
      .update(updatedForecast)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Trigger Web Push notification if it was newly published
    if (isNewlyPublished) {
      try {
        const origin = new URL(request.url).origin;
        fetch(`${origin}/api/push/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            alertTitle: parsedData.alert_title,
            severity: parsedData.severity,
            forecastId: id
          }),
        }).catch(err => console.error("Web Push sending trigger error:", err));
      } catch (err) {
        console.error("Push notify error:", err);
      }
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("PUT /api/admin/forecasts/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update forecast." },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/forecasts/[id] — Delete single forecast by ID
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseService();
    
    const { error } = await supabase
      .from("forecasts")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/admin/forecasts/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete forecast." },
      { status: 500 }
    );
  }
}
