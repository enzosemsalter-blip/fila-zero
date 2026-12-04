"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StarRating } from "@/components/material/StarRating";
import { useToast } from "@/components/material/ToastProvider";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";
import { SpotlightCard } from "@/components/motion/SpotlightCard";

export interface ReviewDTO {
  id: number;
  authorName: string;
  stars: number;
  comment: string | null;
  createdAt: string;
}

function formatDatePtBr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const br = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  const dd = String(br.getUTCDate()).padStart(2, "0");
  const mm = String(br.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = br.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function ReviewsSection({
  slug,
  initialRating,
  initialCount,
  initialReviews,
  isLoggedIn,
}: {
  slug: string;
  initialRating: number;
  initialCount: number;
  initialReviews: ReviewDTO[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState(initialRating);
  const [reviewCount, setReviewCount] = useState(initialCount);
  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/establishments/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Não foi possível enviar sua avaliação",
          description: data.error ?? "Tente novamente.",
          variant: "warning",
        });
        return;
      }

      setRating(data.rating);
      setReviewCount(data.reviewCount);
      setReviews((prev) => [data.review, ...prev]);
      setComment("");
      setStars(5);
      toast({
        title: "Avaliação publicada!",
        description: "Obrigado por compartilhar sua experiência.",
        variant: "success",
      });
      router.refresh();
    } catch {
      toast({
        title: "Erro de conexão",
        description: "Confira sua internet e tente novamente.",
        variant: "warning",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="flex flex-col gap-5 pt-4 border-t border-[rgba(7,27,43,0.10)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-bold text-[#071B2B]">
            Avaliações de quem já usou a fila
          </h2>
          <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
            Nota média atual:{" "}
            <strong className="text-[#071B2B]">
              {rating.toFixed(1).replace(".", ",")}
            </strong>{" "}
            ({reviewCount} {reviewCount === 1 ? "avaliação" : "avaliações"})
          </p>
        </div>
        <StarRating value={rating} readOnly />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <SpotlightCard tone="white" className="flex flex-col gap-4">
            <h3 className="text-[18px] font-bold text-[#071B2B]">
              Deixe sua avaliação
            </h3>

            {isLoggedIn ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#071B2B]">
                    Sua nota
                  </span>
                  <StarRating value={stars} onChange={setStars} />
                </div>

                <textarea
                  rows={3}
                  maxLength={400}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Conte como foi o tempo de espera e o atendimento (opcional)"
                  className="w-full rounded-[14px] bg-[#F2F4F5] border border-[#167D8D]/50 p-3 text-[14px] text-[#071B2B] focus:outline-none focus:border-[#167D8D] focus:bg-[#FFFFFF]"
                />

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="h-[46px] px-5 w-full"
                >
                  {submitting ? "Publicando..." : "Enviar avaliação"}
                </MagneticButton>
              </form>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                  Entre na sua conta para avaliar o atendimento e ajudar outras pessoas a escolherem o melhor horário.
                </p>
                <Link
                  href="/entrar"
                  className="inline-flex items-center justify-center h-[44px] px-5 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold w-fit"
                >
                  Entrar para avaliar →
                </Link>
              </div>
            )}
          </SpotlightCard>
        </div>

        <div className="lg:col-span-7">
          {reviews.length === 0 ? (
            <SpotlightCard tone="white">
              <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                Ainda não há comentários escritos para este estabelecimento. Seja o primeiro a avaliar!
              </p>
            </SpotlightCard>
          ) : (
            <AnimatedList className="flex flex-col gap-3">
              {reviews.map((rev, idx) => (
                <AnimatedListItem key={rev.id} itemKey={rev.id} index={idx}>
                  <SpotlightCard tone="white" className="p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[15px] font-bold text-[#071B2B]">
                        {rev.authorName}
                      </p>
                      <StarRating value={rev.stars} readOnly size="sm" />
                    </div>
                    {rev.comment && (
                      <p className="text-[14px] text-[rgba(7,27,43,0.76)] leading-relaxed">
                        {rev.comment}
                      </p>
                    )}
                    <p className="text-[12px] text-[rgba(7,27,43,0.52)] tabular-nums">
                      {formatDatePtBr(rev.createdAt)}
                    </p>
                  </SpotlightCard>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          )}
        </div>
      </div>
    </section>
  );
}
