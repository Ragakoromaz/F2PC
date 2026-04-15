import { useMemo, useState } from "react";
import type { SnackCategory, SnackItem } from "../../types/console";

interface SnackModalProps {
  consoleName: string;
  onClose: () => void;
  onSubmit: (snack: SnackItem) => void;
}

const categories: Array<{ value: SnackCategory; label: string }> = [
  { value: "beverages", label: "Beverages" },
  { value: "chips", label: "Chips" },
  { value: "snacks", label: "Snacks" },
];

export const SnackModal = ({ consoleName, onClose, onSubmit }: SnackModalProps) => {
  const [name, setName] = useState("");
  const [unitPriceSyp, setUnitPriceSyp] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [category, setCategory] = useState<SnackCategory>("snacks");

  const isDisabled = useMemo(() => name.trim().length === 0 || unitPriceSyp <= 0 || quantity <= 0, [
    name,
    quantity,
    unitPriceSyp,
  ]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isDisabled) {
      return;
    }

    onSubmit({
      id: crypto.randomUUID(),
      category,
      name: name.trim(),
      unitPriceSyp,
      quantity,
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5"
      >
        <h3 className="text-lg font-bold text-slate-100">Add Snack - {consoleName}</h3>
        <p className="mt-1 text-sm text-slate-400">Catalog starts empty, add items on demand.</p>

        <div className="mt-4 space-y-3">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Item name"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as SnackCategory)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={unitPriceSyp}
            onChange={(event) => setUnitPriceSyp(Number(event.target.value))}
            placeholder="Unit price (SYP)"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          />
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
            placeholder="Quantity"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isDisabled}
            className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
          >
            Add Item
          </button>
        </div>
      </form>
    </div>
  );
};
