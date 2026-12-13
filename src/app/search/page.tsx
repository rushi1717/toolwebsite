import type { Metadata } from "next";
import { SearchPage } from "@/components/SearchPage";

export const metadata: Metadata = {
  title: "Search tools",
  robots: { index: false },
};

export default function Search() {
  return <SearchPage />;
}