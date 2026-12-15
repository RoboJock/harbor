import type { Metadata } from "next";
import { Saved } from "../../components/Saved";

export const metadata: Metadata = {
  title: "Favorited",
};

export default function SavedPage() {
  return <Saved />;
}
