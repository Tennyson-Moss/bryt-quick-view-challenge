"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";






type Product = {
  handle: string;
  title: string;
  featuredImage?: { url: string; altText?: string | null } | null;
  priceRange: { minVariantPrice: { amount: string } };
};

export function ProductGrid({ products }: { products: Product[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Product | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [productData, setProductData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ctaState, setCtaState] = useState<"idle" | "loading" | "success">("idle");

const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
  {}
);

type Variant = {
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: { amount: string };
  image?: { url: string } | null;
};

function resolveVariant(
  variants: Variant[],
  selected: Record<string, string>
): Variant | null {
  // must match all selected keys
  return (
    variants.find((v) =>
      Object.entries(selected).every(([name, value]) =>
        v.selectedOptions.some((o) => o.name === name && o.value === value)
      )
    ) ?? null
  );
}

function isValueAvailable(
  variants: Variant[],
  nextSelected: Record<string, string>
) {
  return variants.some(
    (v) =>
      v.availableForSale &&
      Object.entries(nextSelected).every(([name, value]) =>
        v.selectedOptions.some((o) => o.name === name && o.value === value)
      )
  );
}



  async function openModal(p: Product) {
  console.log("openModal", p.handle);
  lastFocusRef.current = document.activeElement as HTMLElement;
  setActive(p);
  setOpen(true);
  
  setSelectedOptions({});
  
  setLoading(true);
  setProductData(null);
  setErrorMsg(null);

  const start = Date.now();

  try {
    const res = await fetch(`/api/product?handle=${encodeURIComponent(p.handle)}`);
    const text = await res.text();

    if (!res.ok) {
      throw new Error(`API ${res.status}: ${text}`);
    }

    const data = JSON.parse(text);

    const elapsed = Date.now() - start;
    const minDelay = 800;
    if (elapsed < minDelay) {
      await new Promise((r) => setTimeout(r, minDelay - elapsed));
    }

    setProductData(data);
  } catch (err: any) {
    setErrorMsg(err?.message ?? "Unknown error");
  } finally {
    setLoading(false);
  }
}

function closeModal() {
  setOpen(false);
  setProductData(null);
  setLoading(false);
  setErrorMsg(null);
  setSelectedOptions({});
}

  // scroll lock + focus in/out
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => closeBtnRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = prevOverflow;
      lastFocusRef.current?.focus?.();
    };
  }, [open]);

  // escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <div className="w-full flex flex-col gap-4">
        {products.map((p) => (
          <div
            key={p.handle}
            className="border rounded p-4 flex gap-4 items-center"
          >
            {p.featuredImage?.url && (
              <img
                src={p.featuredImage.url}
                alt={p.featuredImage.altText ?? p.title}
                className="w-20 h-20 object-cover rounded"
              />
            )}
            <div className="flex flex-col">
              <div className="text-xl font-semibold">{p.title}</div>
              <div className="text-xs text-gray-500">{p.handle}</div>
              <div className="text-sm opacity-80">
                ${p.priceRange.minVariantPrice.amount}
              </div>
            </div>

            <button
              className="ml-auto border px-4 py-2 rounded hover:bg-black hover:text-white transition"
              onClick={() => openModal(p)}
            >
              Quick View
            </button>
          </div>
        ))}
      </div>

      {/* ===================== MODAL ===================== */}
            <AnimatePresence>
            {open && active && (
                <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onMouseDown={(e) => {
                    if (e.target === e.currentTarget) closeModal();
                }}
                >
                {/* Backdrop */}
                <motion.div
                    className="absolute inset-0 bg-black/50  backdrop-blur-[2px]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    whileHover={{ y: -2 }}
                />

                {/* Modal Card */}
                <motion.div
                    className="relative z-10 w-[min(720px,92vw)] rounded-xl bg-white text-black p-6 shadow-xl"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    whileHover={{ y: -2 }}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                    <h2 className="text-2xl font-semibold">{active.title}</h2>
                    <button
                        ref={closeBtnRef}
                        onClick={closeModal}
                        className="text-4xl font-light leading-none px-3 py-1 rounded-full hover:bg-gray-200 transition"
                        >
                        ×
                        </button>
                    </div>

                    {/* Error */}
                    {errorMsg && (
                    <div className="mt-3 rounded border border-red-300 bg-red-50 p-3 text-sm">
                        {errorMsg}
                    </div>
                    )}

                    {/* Loading Skeleton */}
                    {loading && (
                    <div className="mt-4 grid gap-4">
                        <div className="h-56 w-full rounded-lg bg-gray-300 animate-pulse" />
                        <div className="h-6 w-2/3 rounded bg-gray-300 animate-pulse" />
                        <div className="h-4 w-full rounded bg-gray-300 animate-pulse" />
                        <div className="h-4 w-5/6 rounded bg-gray-300 animate-pulse" />
                        <div className="h-10 w-40 rounded bg-gray-300 animate-pulse" />
                    </div>
                    )}

                    {/* Content */}
                    {productData &&
                    (() => {
                        const variants: Variant[] = productData.variants?.nodes ?? [];
                        const resolved = resolveVariant(variants, selectedOptions);
                        const imgUrl =
                        resolved?.image?.url ?? productData.featuredImage?.url ?? null;

                        return (
                        <div className="mt-4 grid gap-6 md:grid-cols-2">
                            {/* Media */}
                            <div className="rounded-lg bg-gray-50 p-3">
                            <AnimatePresence mode="wait">
                                {imgUrl && (
                                <motion.img
                                    key={imgUrl}
                                    src={imgUrl}
                                    alt={productData.title}
                                    className="w-full max-h-80 object-contain"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                />
                                )}
                            </AnimatePresence>
                            </div>

                            {/* Details */}
                            <div className="flex flex-col gap-2">
                            {/* Price */}
                            <div className="text-2xl font-bold tracking-tight">
                                ${resolved?.price?.amount ?? variants?.[0]?.price?.amount ?? ""}
                            </div>

                            {/* Description */}
                            <div className="text-sm leading-relaxed opacity-90">
                                {productData.description}
                            </div>

                            <div className="h-px bg-gray-200 my-2" />

                            {/* Options */}
                            <div className="flex flex-col gap-4">
                                {(productData.options ?? []).map((opt: any) => (
                                <div key={opt.name} className="flex flex-col gap-2">
                                    {opt.name !== "Title" && (
                                        <div className="text-sm font-semibold">{opt.name}</div>
                                        )}

                                    <div className="flex flex-wrap gap-2">
                                    {opt.values
                                        .filter((val: string) => val !== "Default Title")
                                        .map((val: string) => {
                                            const nextSelected = { ...selectedOptions, [opt.name]: val };
                                            const enabled = isValueAvailable(variants, nextSelected);
                                            const selected = selectedOptions[opt.name] === val;

                                            return (
                                            <button
                                                key={val}
                                                disabled={!enabled}
                                                onClick={() =>
                                                setSelectedOptions((prev) => ({
                                                    ...prev,
                                                    [opt.name]: val,
                                                }))
                                                }
                                                className={[
                                                    "px-3 py-2 rounded-full border text-sm transition-all duration-150",
                                                    "hover:scale-[1.03] active:scale-[0.97]",
                                                    selected
                                                        ? "bg-black text-white border-black"
                                                        : "bg-white hover:bg-gray-100",
                                                    enabled
                                                        ? "opacity-100"
                                                        : "opacity-40 cursor-not-allowed hover:scale-100",
                                                    ].join(" ")}
                                            >
                                                {val}
                                            </button>
                                            );
                                        })}
                                    </div>
                                </div>
                                ))}
                            </div>

                            {/* CTA */}
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                disabled={
                                    !resolved || !resolved.availableForSale || ctaState !== "idle"
                                }
                                onClick={async () => {
                                    setCtaState("loading");
                                    await new Promise((r) => setTimeout(r, 1000));
                                    setCtaState("success");
                                    await new Promise((r) => setTimeout(r, 1200));
                                    setCtaState("idle");
                                }}
                                className={[
                                    "rounded px-4 py-3 w-full border transition-all duration-150 mt-2 hover:scale-[1.01] active:scale-[0.98] mt-2",
                                    resolved && resolved.availableForSale && ctaState === "idle"
                                    ? "bg-black text-white hover:bg-gray-900"
                                    : "opacity-40 cursor-not-allowed",
                                ].join(" ")}
                                >
                                {ctaState === "idle" && "Add to bag"}
                                {ctaState === "loading" && "Adding..."}
                                {ctaState === "success" && "Added ✓"}
                                </motion.button>
                            </div>
                        </div>
                        );
                    })()}
                </motion.div>
                </motion.div>
            )}
            </AnimatePresence>

    </>
  );
}