import { FieldLabel, type CustomField, type Field } from "@puckeditor/core";

/**
 * Image field shown in the editor sidebar. Today it takes an image link.
 * This is the hook point for the Somi XL generators: a "Generar" action
 * here can write the generated image URL straight into the block.
 */
export function imageField(label = "Imagen"): CustomField<string> {
  return {
    type: "custom",
    label,
    render: ({ field, value, onChange, readOnly }) => (
      <FieldLabel label={field.label ?? label} el="div" readOnly={readOnly}>
        <div className="flex flex-col gap-2 font-app">
          <input
            type="url"
            inputMode="url"
            placeholder="Pega el enlace de una imagen"
            value={value ?? ""}
            readOnly={readOnly}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-full rounded-md border border-[#dcdad4] bg-white px-3 text-sm text-[#1c1c1c] outline-none placeholder:text-[#9a9892] focus:border-[#1c1c1c]"
          />
          {value ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-[#efeee9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          ) : (
            <p className="text-xs leading-snug text-[#6b6a66]">
              Sin imagen, el bloque muestra una ilustración con los colores del tema.
            </p>
          )}
        </div>
      </FieldLabel>
    ),
  };
}

export const anchorField: Field<string> = {
  type: "text",
  label: "Ancla para enlaces (sin #)",
};

export const siNo = (label: string): Field<"si" | "no"> => ({
  type: "radio",
  label,
  options: [
    { label: "Sí", value: "si" },
    { label: "No", value: "no" },
  ],
});

export const linkField = (label: string): Field<{ texto: string; destino: string }> => ({
  type: "object",
  label,
  objectFields: {
    texto: { type: "text", label: "Texto" },
    destino: { type: "text", label: "Enlace" },
  },
});
