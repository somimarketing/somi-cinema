import { SiteRenderer } from "@/components/app/site-renderer";
import { dunaTemplate } from "@/templates/duna";

export const metadata = { title: "Duna Café · Café de especialidad" };

export default function DunaPage() {
  return <SiteRenderer data={dunaTemplate} />;
}
