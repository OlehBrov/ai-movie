import type { NextRequest } from "next/server";
import { getDetails } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const id = request.nextUrl.searchParams.get("id");
  if ((type !== "movie" && type !== "tv") || !id || !/^\d+$/.test(id)) {
    return Response.json(
      { error: "The type must be movie or tv, the id must be a number" },
      { status: 400 },
    );
  }

  try {
    const media = await getDetails(type, id);
    if (!media) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ media });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load details" }, { status: 502 });
  }
}
