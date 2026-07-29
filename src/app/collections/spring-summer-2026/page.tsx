import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

// Membership marker: every entry in this drop was seeded with a dataSource of
// "Editorial — Summer 2026 launches (…)". `contains` avoids matching the em-dash exactly.
const COLLECTION_MARKER = "Summer 2026 launches";

// Refresh from the database hourly so late additions/edits surface without a redeploy.
export const revalidate = 3600;

const FAMILY_LABELS: Record<string, string> = {
  FRESH: "Fresh", AROMATIC: "Aromatic", WOODY: "Woody", ORIENTAL: "Oriental",
  GOURMAND: "Gourmand", LEATHER: "Leather", CITRUS: "Citrus", CHYPRE: "Chypre",
};

const PRICE_LABELS: Record<string, string> = {
  BUDGET: "<$30", ACCESSIBLE: "$30–80", MID: "$80–200", PREMIUM: "$200–400", ULTRA: "$400+",
};

const FAMILY_DOT: Record<string, string> = {
  FRESH: "bg-sky-400", AROMATIC: "bg-emerald-400", WOODY: "bg-amber-700",
  ORIENTAL: "bg-orange-500", GOURMAND: "bg-rose-400", LEATHER: "bg-stone-500",
  CITRUS: "bg-yellow-400", CHYPRE: "bg-lime-600",
};

export const metadata: Metadata = {
  title: "Spring–Summer 2026 — New Arrivals · Fumage",
  description:
    "The season's new masculine and unisex fragrance launches — designer, niche, and Middle-Eastern houses, May through July 2026.",
};

export default async function SpringSummer2026Page() {
  const fragrances = await prisma.fragrance.findMany({
    where: { dataSource: { contains: COLLECTION_MARKER } },
    include: { house: { select: { name: true } } },
    orderBy: [{ house: { name: "asc" } }, { name: "asc" }],
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-10">
        <p className="text-[10px] uppercase tracking-[0.2em] text-amber-500 mb-2">
          New Arrivals
        </p>
        <h1 className="text-3xl font-light text-stone-200">Spring–Summer 2026</h1>
        <p className="text-stone-500 text-sm mt-3 max-w-2xl leading-relaxed">
          The season&apos;s new masculine and unisex launches — {fragrances.length} fragrances
          released May through July 2026, spanning designer, niche, and Middle-Eastern houses.
        </p>
      </div>

      {fragrances.length === 0 ? (
        <p className="text-stone-600 text-sm">No fragrances in this collection yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {fragrances.map((f) => (
            <Link
              key={f.id}
              href={`/fragrances/${f.slug}`}
              className="group border border-stone-800 hover:border-stone-600 rounded p-4 transition-colors bg-stone-950/40"
            >
              {f.imageUrl && (
                <div className="aspect-[3/4] mb-3 flex items-center justify-center overflow-hidden rounded bg-stone-900/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={f.imageUrl}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <p className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-1 truncate">
                {f.house.name}
              </p>
              <p className="text-stone-200 text-sm font-light leading-snug mb-3 line-clamp-2">
                {f.name}
              </p>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] text-stone-500">
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      FAMILY_DOT[f.family] ?? "bg-stone-600"
                    }`}
                  />
                  {FAMILY_LABELS[f.family] ?? f.family}
                </span>
                <span className="text-[10px] text-stone-600">
                  {PRICE_LABELS[f.priceTier] ?? f.priceTier}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
