# ADR 0002: shadcn style `radix-vega` instead of `new-york`

**Status:** accepted

The current shadcn CLI no longer ships `new-york` as a preset (available: nova, vega, maia, lyra, mira, luma, sera, rhea). `vega` is documented as "the classic shadcn/ui look", the direct successor, on the Radix base. Components live in `src/shared/ui`, the class helper in `src/shared/lib/cn.ts` (see `components.json`).
