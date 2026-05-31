import { NextResponse } from "next/server";
import { getSupabaseService } from "@/lib/supabase";

// GET /api/admin/forecasts — List all forecasts (drafts + published) for Admin
export async function GET() {
  try {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("forecasts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("GET /api/admin/forecasts error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch forecasts." },
      { status: 500 }
    );
  }
}

// POST /api/admin/forecasts — Create a new forecast
export async function POST(request: Request) {
  try {
    const supabase = getSupabaseService();
    const body = await request.json();
    
    const { rawText, parsedData, isPublished } = body;

    if (!rawText || !parsedData) {
      return NextResponse.json(
        { error: "rawText and parsedData are required." },
        { status: 400 }
      );
    }

    const newForecast = {
      raw_text: rawText,
      parsed_json: parsedData,
      is_published: isPublished,
      published_at: isPublished ? new Date().toISOString() : null,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("forecasts")
      .insert([newForecast])
      .select()
      .single();

    if (error) throw error;

    // Trigger Web Push notification if published
    if (isPublished) {
      try {
        // We will call a helper/internal route to trigger notification asynchronously
        const origin = new URL(request.url).origin;
        fetch(`${origin}/api/push/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            alertTitle: parsedData.alert_title,
            severity: parsedData.severity,
            forecastId: data.id
          }),
        }).catch(err => console.error("Web Push sending trigger error:", err));
      } catch (err) {
        console.error("Push notify error:", err);
      }
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("POST /api/admin/forecasts error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create forecast." },
      { status: 500 }
    );
  }
}
