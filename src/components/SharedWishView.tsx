import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Gift,
  MessageCircle,
  PenLine,
  Reply,
  Sparkles,
} from 'lucide-react';
import { getOccasionLabel } from '../data/festivePresets';
import { ChristmasWish } from '../types/wish';
import { buildShareUrl, buildWhatsAppShareUrl } from '../utils/wishStorage';
import { ChristmasLights } from './ChristmasLights';
import { ChristmasWishCard } from './ChristmasWishCard';
import { AnimatedGiftBox, SparkleField } from './FestiveDecorations';

interface SharedWishViewProps {
  wish: ChristmasWish;
  onCelebrate: () => void;
  onCreateNewWish: (replyToName?: string) => void;
}

export function SharedWishView({
  wish,
  onCelebrate,
  onCreateNewWish,
}: SharedWishViewProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [isUnwrapped, setIsUnwrapped] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = buildShareUrl(wish);
  const occasionLabel = getOccasionLabel(wish.occasion);

  const deliveryHeading =
    wish.occasion === 'new-year'
      ? `A New Year 2027 Wish for ${wish.recipientName}`
      : wish.occasion === 'christmas-new-year'
      ? `A Christmas & New Year Wish for ${wish.recipientName}`
      : `A Christmas Wish for ${wish.recipientName}`;

  const handleOpenGift = () => {
    if (isOpening || isUnwrapped) return;
    setIsOpening(true);
    onCelebrate();
    window.setTimeout(() => {
      setIsUnwrapped(true);
    }, 450);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center py-10 sm:py-16 px-4 sm:px-6 overflow-hidden">
      <SparkleField />

      <div className="relative z-10 max-w-3xl mx-auto w-full">
        {/* Top return navigation */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onCreateNewWish()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#cbd5e1] hover:text-[#f5c451] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Wish Maker</span>
          </button>

          <span className="text-xs text-[#94a3b8]">
            {occasionLabel} <span aria-hidden="true">·</span> Shared Keepsake
          </span>
        </div>

        {!isUnwrapped ? (
          <div className="animate-fade-up rounded-3xl border border-[#f5c451]/30 bg-gradient-to-b from-[#0d2238]/95 to-[#07111d]/95 p-7 sm:p-12 text-center shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
            <ChristmasLights bulbCount={12} className="mb-6" />

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f5c451]">
              Special {occasionLabel} Delivery
            </p>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#faf7f2] text-balance">
              {deliveryHeading}
            </h1>

            <p className="mt-2 text-sm sm:text-base text-[#cbd5e1]">
              Thoughtfully sent by{' '}
              <span className="font-semibold text-[#fef3c7]">
                {wish.senderName}
              </span>
            </p>

            <div className="my-6 flex justify-center">
              <AnimatedGiftBox
                isOpened={isOpening}
                onOpen={handleOpenGift}
                recipientName={wish.recipientName}
              />
            </div>

            <button
              type="button"
              onClick={handleOpenGift}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-7 py-4 text-sm sm:text-base font-semibold text-white shadow-[0_10px_28px_rgba(185,28,28,0.5)] hover:from-[#dc2626] hover:to-[#b91c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Gift className="w-5 h-5" />
              <span>Open Your Holiday Wish</span>
            </button>
          </div>
        ) : (
          <div className="animate-fade-up space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#0b192b]/75 p-3 sm:p-5 shadow-2xl">
              <ChristmasLights bulbCount={14} className="mb-3" />
              <ChristmasWishCard wish={wish} />
            </div>

            {/* Action Bar */}
            <div className="rounded-2xl border border-white/10 bg-[#0b192b]/90 p-5 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onCreateNewWish()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-5 py-3 text-sm font-semibold text-white hover:from-[#dc2626] hover:to-[#b91c1c] transition-all whitespace-nowrap cursor-pointer"
                >
                  <PenLine className="w-4 h-4" />
                  <span>Create Your Own Wish</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCreateNewWish(wish.senderName)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f5c451]/40 bg-[#f5c451]/12 px-5 py-3 text-sm font-semibold text-[#fef3c7] hover:bg-[#f5c451]/20 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Reply className="w-4 h-4" />
                  <span>Reply to {wish.senderName}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCelebrate}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#f5c451]/35 bg-[#f5c451]/10 px-3.5 py-3 text-xs sm:text-sm font-medium text-[#fde68a] hover:bg-[#f5c451]/20 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Fireworks</span>
                </button>

                <a
                  href={buildWhatsAppShareUrl(wish, shareUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#15803d] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs sm:text-sm font-medium text-[#faf7f2] hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#86efac]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
