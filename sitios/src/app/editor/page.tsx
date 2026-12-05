import { Editor } from "@/components/app/editor";
import { dunaTemplate } from "@/templates/duna";

export const metadata = { title: "Editor · Duna Café · Somi XL" };

export default function EditorPage() {
  return <Editor slug="duna" nombre="Duna Café" initial={dunaTemplate} />;
}
