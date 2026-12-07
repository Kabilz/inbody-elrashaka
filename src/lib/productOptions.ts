/**
 * Product options (flavour, size…). Stored on products.options as JSON.
 * The database function public.place_order applies the same rules when an
 * order is placed: chosen values must exist and be available, required
 * options must be chosen, and each value's extra price is added.
 */

export type OptionValue = {
  name: string;
  /** Added to the product price when this value is chosen (ر.س). */
  price: number;
  image: string | null;
  available: boolean;
};

export type ProductOption = {
  name: string;
  required: boolean;
  values: OptionValue[];
};

/** What the customer picked: option name → value name. */
export type ChosenOptions = { name: string; value: string }[];

/** Reads options from the database or a form, dropping anything malformed. */
export function parseOptions(raw: unknown): ProductOption[] {
  let data = raw;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  return data
    .map((o): ProductOption | null => {
      if (!o || typeof o !== 'object') return null;
      const name = String((o as { name?: unknown }).name ?? '').trim();
      const values = Array.isArray((o as { values?: unknown }).values) ? ((o as { values: unknown[] }).values) : [];
      const clean = values
        .map((v): OptionValue | null => {
          if (!v || typeof v !== 'object') return null;
          const vn = String((v as { name?: unknown }).name ?? '').trim();
          if (!vn) return null;
          const price = Number((v as { price?: unknown }).price ?? 0);
          const image = (v as { image?: unknown }).image;
          return {
            name: vn,
            price: Number.isFinite(price) && price > 0 ? Math.round(price * 100) / 100 : 0,
            image: typeof image === 'string' && image.trim() ? image.trim() : null,
            available: (v as { available?: unknown }).available !== false,
          };
        })
        .filter((v): v is OptionValue => v !== null);
      if (!name || !clean.length) return null;
      return { name, required: (o as { required?: unknown }).required !== false, values: clean };
    })
    .filter((o): o is ProductOption => o !== null);
}

/** Extra price for the chosen values, or null when the choice is not valid. */
export function optionsExtra(options: ProductOption[], chosen: ChosenOptions = []): number | null {
  let extra = 0;
  for (const c of chosen) {
    const opt = options.find((o) => o.name === c.name);
    const val = opt?.values.find((v) => v.name === c.value);
    if (!val || !val.available) return null;
    extra += val.price;
  }
  for (const o of options) {
    if (o.required && !chosen.some((c) => c.name === o.name)) return null;
  }
  return extra;
}

/** "النكهة: فانيلا، الحجم: L" */
export function optionsLabel(chosen: ChosenOptions = []) {
  return chosen.map((c) => `${c.name}: ${c.value}`).join('، ');
}

/** One cart line per product and choice of options. */
export function cartLineId(productId: string, chosen: ChosenOptions = []) {
  return chosen.length ? `${productId}|${chosen.map((c) => `${c.name}=${c.value}`).join('|')}` : productId;
}

/** True when the product cannot be added straight from a card. */
export function needsChoice(options: ProductOption[]) {
  return options.some((o) => o.required);
}
