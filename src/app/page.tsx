import { redirect } from "next/navigation";

/**
 * Root route — redirects to /discover.
 * Discover is the primary surface of this feature module.
 */
export default function RootPage() {
  redirect("/discover");
}
