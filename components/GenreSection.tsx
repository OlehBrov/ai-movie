import { connection } from "next/server";
import type { Genre } from "@/lib/media";
import { getGenres } from "@/lib/tmdb";
import { GenreSlider } from "./GenreSlider";
import { SectionError } from "./SectionError";

export async function GenreSection() {
  await connection();

  let genres: Genre[] = [];
  try {
    genres = await getGenres();
  } catch (error) {
    console.error(error);
  }

  if (genres.length === 0) {
    return (
      <SectionError>
        Could not load categories. Please refresh the page later.
      </SectionError>
    );
  }
  return <GenreSlider genres={genres} />;
}
