import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { articles, categories } from "@/data/articles";
import { cn } from "@/lib/utils";

export function HomePage() {
  const [cat, setCat] = useState<(typeof categories)[number]>("全部");
  const list = useMemo(
    () => (cat === "全部" ? articles : articles.filter((item) => item.cat === cat)),
    [cat],
  );

  return (
    <div className="space-y-8 pb-24">
      <section className="relative overflow-hidden rounded-xl border border-line bg-paper-card/90 p-7 shadow-page sm:p-10">
        <p className="text-xs font-bold tracking-[0.28em] text-accent">HKDSE 中文科指定範文</p>
        <h1 className="mt-3 font-serif text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
          十二篇範文
          <span className="mt-2 block text-2xl font-bold text-accent sm:text-3xl">宣紙上的溫習書齋</span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          完整原文、必考詞解、閃卡與仿真測驗、名句默書。向下捲動，墨竹自紙緣升起；移動游標，如以毛筆過紙。
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCat(item)}
            className={cn(
              "h-10 rounded-full px-4 text-sm font-medium transition-colors duration-150",
              cat === item ? "bg-ink text-paper" : "border border-line bg-paper-card text-ink-soft hover:text-ink",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((article) => (
          <Link
            key={article.id}
            to="/read/$id"
            params={{ id: article.id }}
            className="group flex min-h-[200px] flex-col justify-between rounded-xl border border-line bg-paper-card/95 p-6 shadow-page transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent"
          >
            <div>
              <span className="inline-block rounded-full bg-paper-deep px-3 py-1 text-[11px] font-bold tracking-wide text-muted">
                {article.cat}
              </span>
              <h2 className="mt-4 font-serif text-2xl font-bold leading-snug text-ink group-hover:text-accent">
                {article.title}
              </h2>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <p className="text-sm text-muted">作者：{article.author}</p>
              <ArrowRight className="size-5 text-line transition-colors group-hover:text-accent" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
