import { notFound } from "next/navigation";
import { KingRender } from "./KingRender";

/** Dev-only: renders the still poster of the 3D king (scripts/render-king.mjs). */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <KingRender />;
}
