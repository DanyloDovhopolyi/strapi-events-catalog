import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">
        404 — Not found / Сторінку не знайдено
      </h1>
      <Link href="/" className="underline">
        Home / Головна
      </Link>
    </div>
  );
}
