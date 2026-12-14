import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Movies & TV Shows" };

export default function CatalogPage() {
  return <ComingSoon title="Movies & TV Shows" />;
}
