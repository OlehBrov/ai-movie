import type { NextRequest } from "next/server";
import { getMoviesByGenre } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const genre = request.nextUrl.searchParams.get("genre");
  if (!genre || !/^\d+$/.test(genre)) {
    return Response.json(
      { error: "The genre parameter must be a number" },
      { status: 400 },
    );
  }

  try {
    return Response.json({ movies: await getMoviesByGenre(genre) });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load movies" }, { status: 502 });
  }
}
