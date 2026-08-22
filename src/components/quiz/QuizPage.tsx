import { Award, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { articles, getArticle } from "@/data/articles";
import { clearAnswers, recordQuizAnswer } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function QuizPage({ initialId }: { initialId?: string }) {
  const [articleId, setArticleId] = useState(initialId && getArticle(initialId) ? initialId : articles[0].id);
  const [mode, setMode] = useState<"flash" | "test">("flash");
  const article = useMemo(() => getArticle(articleId) ?? articles[0], [articleId]);

  useEffect(() => {
    if (initialId && getArticle(initialId)) setArticleId(initialId);
  }, [initialId]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-24">
      <section className="space-y-4 rounded-xl border border-line bg-paper-card/95 p-6 text-center shadow-page">
        <h1 className="font-serif text-2xl font-bold">深度記憶提取箱</h1>
        <p className="text-sm text-muted">選擇文章，挑戰每篇專屬閃卡與仿真測驗。</p>
        <select
          value={article.id}
          onChange={(event) => setArticleId(event.target.value)}
          className="mx-auto w-full max-w-md rounded-lg border border-line bg-paper-deep p-3 text-center text-sm font-medium outline-none focus:ring-2 focus:ring-accent"
        >
          {articles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </section>

      <div className="flex border-b border-line">
        <button
          type="button"
          onClick={() => setMode("flash")}
          className={cn(
            "flex-1 py-4 text-sm font-bold",
            mode === "flash" ? "border-b-2 border-accent text-accent" : "text-muted",
          )}
        >
          閃卡背誦（{article.f.length}）
        </button>
        <button
          type="button"
          onClick={() => setMode("test")}
          className={cn(
            "flex-1 py-4 text-sm font-bold",
            mode === "test" ? "border-b-2 border-accent text-accent" : "text-muted",
          )}
        >
          仿真測驗（{article.q.length}）
        </button>
      </div>

      {mode === "flash" ? <FlashPanel key={article.id} cards={article.f} /> : <TestPanel key={article.id} articleId={article.id} title={article.title} questions={article.q} />}
    </div>
  );
}

function FlashPanel({ cards }: { cards: { f: string; b: string }[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => setFlipped((v) => !v)}
        className="relative flex min-h-[280px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-line bg-paper-card p-8 text-center shadow-page transition-colors hover:border-accent"
      >
        <span
          className={cn(
            "mb-6 rounded-full px-3 py-1 text-xs font-bold tracking-widest",
            flipped ? "bg-seal/12 text-seal" : "bg-paper-deep text-muted",
          )}
        >
          {flipped ? "答案面" : "問題面"}
        </span>
        <p className="font-serif text-2xl font-bold leading-relaxed text-ink">{flipped ? card.b : card.f}</p>
        <p className="mt-8 text-[10px] text-muted">點擊卡片翻面</p>
      </button>
      <div className="flex items-center justify-between px-2">
        <span className="text-sm font-bold tabular-nums text-muted">
          {index + 1} / {cards.length}
        </span>
        <Button
          variant="ink"
          onClick={() => {
            setFlipped(false);
            setIndex((i) => (i + 1) % cards.length);
          }}
        >
          下一張
        </Button>
      </div>
    </div>
  );
}

function TestPanel({
  articleId,
  title,
  questions,
}: {
  articleId: string;
  title: string;
  questions: { q: string; o: string[]; a: number }[];
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const question = questions[index];
  const [correctCount, setCorrectCount] = useState(0);


  if (done) {
    const percent = Math.round((correctCount / questions.length) * 100);
    const headline = percent >= 80 ? "太棒了！完美掌握！" : percent >= 50 ? "表現不錯，繼續保持！" : "要再加油喔！";
    return (
      <div className="rounded-xl border border-line bg-paper-card p-8 text-center shadow-page">
        <div className="mx-auto mb-4 inline-flex rounded-full bg-accent-mist p-3 text-accent">
          <Award className="size-10" />
        </div>
        <h2 className="font-serif text-xl font-bold">《{title}》測驗結算</h2>
        <p className="mt-2 text-ink-soft">{headline}</p>
        <div className="mx-auto mt-5 max-w-sm rounded-lg border border-line bg-paper-deep p-5">
          <div className="text-xs font-semibold text-muted">本次答對成績</div>
          <div className="mt-1 text-3xl font-extrabold tabular-nums text-accent">
            {correctCount} <span className="text-base font-normal text-muted">/ {questions.length} 題（{percent}%）</span>
          </div>
        </div>
        <Button
          className="mt-6"
          onClick={() => {
            clearAnswers(articleId);
            setIndex(0);
            setPicked(null);
            setDone(false);
            setCorrectCount(0);
          }}
        >
          <RotateCcw className="size-4" /> 再測一次
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 rounded-xl border border-line bg-paper-card p-6 shadow-page sm:p-10">
      <span className="rounded-md bg-accent-mist px-3 py-1 text-xs font-bold text-accent">
        Q{index + 1} / {questions.length}
      </span>
      <h2 className="font-serif text-xl font-bold leading-relaxed sm:text-2xl">{question.q}</h2>
      <div className="grid grid-cols-1 gap-4">
        {question.o.map((opt, i) => {
          const revealed = picked !== null;
          const isCorrect = i === question.a;
          const isWrong = revealed && i === picked && !isCorrect;
          return (
            <button
              key={opt}
              type="button"
              disabled={revealed}
              onClick={() => {
                if (picked !== null) return;
                setPicked(i);
                const ok = i === question.a;
                if (ok) setCorrectCount((n) => n + 1);
                recordQuizAnswer(articleId, index, ok);
              }}
              className={cn(
                "w-full rounded-lg border-2 p-5 text-left text-base font-medium transition-colors",
                !revealed && "border-line hover:border-accent hover:bg-accent-mist/40",
                revealed && isCorrect && "border-ok bg-ok/10 font-bold text-ok",
                isWrong && "border-bad bg-bad/10 text-bad",
                revealed && !isCorrect && !isWrong && "border-line opacity-60",
              )}
            >
              {i + 1}. {opt}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <span className={cn("flex items-center gap-2 text-base font-bold", picked === question.a ? "text-ok" : "text-bad")}>
            {picked === question.a ? (
              <>
                <CheckCircle2 className="size-6" /> 完全正確
              </>
            ) : (
              <>
                <XCircle className="size-6" /> 正確答案是選項 {question.a + 1}
              </>
            )}
          </span>
          <Button
            onClick={() => {
              if (index >= questions.length - 1) {
                setDone(true);
                return;
              }
              setPicked(null);
              setIndex((n) => n + 1);
            }}
          >
            {index >= questions.length - 1 ? "查看成績" : "下一題"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
