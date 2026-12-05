import { SavedSite } from "@/components/app/saved-site";
import { dunaTemplate } from "@/templates/duna";

export const metadata = { title: "Tu sitio · Duna Café" };

export default function SitioPage() {
  return <SavedSite slug="duna" fallback={dunaTemplate} />;
}
