import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Eye,
  Heart,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  GREETING_OPTIONS,
  MESSAGE_STARTERS,
  OCCASION_OPTIONS,
  ORNAMENT_OPTIONS,
  WISH_THEMES,
} from '../data/festivePresets';
import {
  ChristmasWish,
  WishOccasion,
  WishOrnamentId,
  WishThemeId,
} from '../types/wish';
import {
  buildShareUrl,
  buildWhatsAppShareUrl,
  createShortWish,
  generateWishId,
} from '../utils/wishStorage';
import { ChristmasLights } from './ChristmasLights';
import { ChristmasWishCard } from './ChristmasWishCard';
import {
  ChampagneToast,
  FestiveOrnamentBadge,
  SwayingStocking,
  SwingingBells,
} from './FestiveDecorations';

interface WishCreatorStudioProps {
  initialRecipient?: string;
  savedWishes: ChristmasWish[];
  onWishCreated: (wish: ChristmasWish, shareUrl: string) => void;
  onWishSaved: (wish: ChristmasWish, replaceId?: string) => void;
  onPreviewSharedWish: (wish: ChristmasWish) => void;
  onDeleteSavedWish: (id: string) => void;
  onOccasionPreviewChange?: (occasion: WishOccasion) => void;
}

export function WishCreatorStudio({
  initialRecipient = '',
  savedWishes,
  onWishCreated,
  onWishSaved,
  onPreviewSharedWish,
  onDeleteSavedWish,
  onOccasionPreviewChange,
}: WishCreatorStudioProps) {
  const [occasion, setOccasion] = useState<WishOccasion>('christmas-new-year');
  const [recipientName, setRecipientName] = useState(initialRecipient);
  const [senderName, setSenderName] = useState('');
  const [greeting, setGreeting] = useState(GREETING_OPTIONS[2]);
  const [message, setMessage] = useState(MESSAGE_STARTERS[2].text);
  const [theme, setTheme] = useState<WishThemeId>('crimson-velvet');
  const [ornament, setOrnament] = useState<WishOrnamentId>('tree');

  const [errorMsg, setErrorMsg] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [generatedWish, setGeneratedWish] = useState<ChristmasWish | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedHistoryId, setCopiedHistoryId] = useState<string | null>(null);
  const [historyActionError, setHistoryActionError] = useState('');

  useEffect(() => {
    if (!showShareModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowShareModal(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showShareModal]);

  const liveDraftWish: ChristmasWish = {
    id: generatedWish?.id ?? 'preview',
    occasion,
    recipientName,
    senderName,
    greeting,
    message,
    theme,
    ornament,
    createdAt: new Date().toISOString(),
  };

  const handleSelectOccasion = (nextOccasion: WishOccasion) => {
    setOccasion(nextOccasion);
    onOccasionPreviewChange?.(nextOccasion);
    if (generatedWish) setGeneratedWish(null);

    if (nextOccasion === 'new-year') {
      setGreeting('Happy New Year 2027');
      setTheme('new-year-fireworks');
      setOrnament('fireworks');
      setMessage(MESSAGE_STARTERS[1].text);
    } else if (nextOccasion === 'christmas') {
      setGreeting('Merry Christmas 2026');
      setTheme('crimson-velvet');
      setOrnament('tree');
      setMessage(MESSAGE_STARTERS[0].text);
    } else {
      setGreeting('Merry Christmas & Happy New Year 2027');
      setTheme('evergreen-gold');
      setOrnament('star2027');
      setMessage(MESSAGE_STARTERS[2].text);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreating) return;

    const trimmedRecipient = recipientName.trim();
    const trimmedSender = senderName.trim();
    const trimmedMessage = message.trim();

    if (!trimmedRecipient) {
      setErrorMsg('Please enter the recipient’s name.');
      return;
    }
    if (!trimmedSender) {
      setErrorMsg('Please enter your name so they know who sent the wish.');
      return;
    }
    if (trimmedMessage.length < 8) {
      setErrorMsg(
        'Please write a heartfelt wish message (at least 8 characters).'
      );
      return;
    }

    setErrorMsg('');
    setIsCreating(true);

    const draft: ChristmasWish = {
      id: generateWishId(),
      occasion,
      recipientName: trimmedRecipient,
      senderName: trimmedSender,
      greeting: greeting.trim() || GREETING_OPTIONS[2],
      message: trimmedMessage,
      theme,
      ornament,
      createdAt: new Date().toISOString(),
    };

    try {
      const created = await createShortWish(draft);
      const url = buildShareUrl(created);
      setGeneratedWish(created);
      setShareUrl(url);
      setCopied(false);
      setShowShareModal(true);
      onWishCreated(created, url);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not generate a short shareable link. Please try again.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const copyTextToClipboard = async (urlToCopy: string) => {
    try {
      await navigator.clipboard.writeText(urlToCopy);
    } catch {
      const input = document.createElement('input');
      input.value = urlToCopy;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
  };

  const handleCopyLink = async (urlToCopy: string) => {
    await copyTextToClipboard(urlToCopy);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const ensureShortWish = async (item: ChristmasWish): Promise<ChristmasWish> => {
    if (item.shortId) {
      return item;
    }
    const upgraded = await createShortWish(item);
    onWishSaved(upgraded, item.id);
    return upgraded;
  };

  const handleReset = () => {
    setShowShareModal(false);
    setGeneratedWish(null);
    setShareUrl('');
    setRecipientName('');
    setErrorMsg('');
    setCopied(false);
  };

  return (
    <section
      id="create-wish"
      className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Decorative header ornaments */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-4 mb-2">
          <SwayingStocking className="w-10 h-10" />
          <SwingingBells className="w-16 h-12" />
          <ChampagneToast className="w-10 h-10" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#faf7f2] text-balance">
          Craft Your Christmas &amp; New Year Wish
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#cbd5e1] leading-relaxed">
          Choose Christmas 2026, Happy New Year 2027, or both—customize your
          card design and share a gift-wrapped link on WhatsApp.
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#0b192b]/90 shadow-[0_24px_70px_rgba(0,0,0,0.5)] overflow-hidden">
        <ChristmasLights bulbCount={16} className="pt-1 pb-2 bg-[#07111d]/60" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-5 sm:p-8 lg:p-10 items-start">
          {/* Left Column: Wish Composer Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-6">
            {/* Occasion Selector */}
            <div>
              <span className="block text-sm font-medium text-[#f3e8d2] mb-2">
                Celebration Occasion
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl bg-[#07111d]/80 p-1.5 border border-white/10">
                {OCCASION_OPTIONS.map((opt) => {
                  const active = occasion === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOccasion(opt.id)}
                      className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#b91c1c] to-[#991b1b] text-white shadow-sm'
                          : 'text-[#cbd5e1] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="recipient-name"
                  className="block text-sm font-medium text-[#f3e8d2] mb-1.5"
                >
                  To (Recipient Name)
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  maxLength={60}
                  value={recipientName}
                  onChange={(e) => {
                    setRecipientName(e.target.value);
                    if (generatedWish) setGeneratedWish(null);
                  }}
                  placeholder="e.g. Sarah, Mom & Dad"
                  className="w-full rounded-xl border border-white/15 bg-[#07111d]/80 px-4 py-3 text-sm text-[#faf7f2] placeholder:text-[#64748b] focus:border-[#f5c451] focus:outline-none focus:ring-2 focus:ring-[#f5c451]/30 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="sender-name"
                  className="block text-sm font-medium text-[#f3e8d2] mb-1.5"
                >
                  From (Your Name)
                </label>
                <input
                  id="sender-name"
                  type="text"
                  maxLength={60}
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    if (generatedWish) setGeneratedWish(null);
                  }}
                  placeholder="e.g. AY-LEE, Daniel"
                  className="w-full rounded-xl border border-white/15 bg-[#07111d]/80 px-4 py-3 text-sm text-[#faf7f2] placeholder:text-[#64748b] focus:border-[#f5c451] focus:outline-none focus:ring-2 focus:ring-[#f5c451]/30 transition-colors"
                />
              </div>
            </div>

            {/* Greeting Headline */}
            <div>
              <label
                htmlFor="greeting-select"
                className="block text-sm font-medium text-[#f3e8d2] mb-1.5"
              >
                Festive Greeting Headline
              </label>
              <select
                id="greeting-select"
                value={greeting}
                onChange={(e) => {
                  setGreeting(e.target.value);
                  if (generatedWish) setGeneratedWish(null);
                }}
                className="w-full rounded-xl border border-white/15 bg-[#07111d]/80 px-4 py-3 text-sm text-[#faf7f2] focus:border-[#f5c451] focus:outline-none focus:ring-2 focus:ring-[#f5c451]/30 transition-colors"
              >
                {GREETING_OPTIONS.map((option) => (
                  <option key={option} value={option} className="bg-[#0b192b]">
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Heartfelt Message + Starter Templates */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="wish-message"
                  className="text-sm font-medium text-[#f3e8d2]"
                >
                  Your Holiday &amp; New Year Message
                </label>
                <span className="text-xs text-[#94a3b8] tabular-nums">
                  {message.length}/480
                </span>
              </div>
              <textarea
                id="wish-message"
                rows={4}
                maxLength={480}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (generatedWish) setGeneratedWish(null);
                }}
                placeholder="Write a warm Christmas & New Year 2027 blessing..."
                className="w-full rounded-xl border border-white/15 bg-[#07111d]/80 px-4 py-3 text-sm text-[#faf7f2] placeholder:text-[#64748b] focus:border-[#f5c451] focus:outline-none focus:ring-2 focus:ring-[#f5c451]/30 transition-colors resize-y"
              />

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#94a3b8]">Message ideas:</span>
                {MESSAGE_STARTERS.map((starter) => (
                  <button
                    key={starter.label}
                    type="button"
                    onClick={() => {
                      setMessage(starter.text);
                      if (generatedWish) setGeneratedWish(null);
                    }}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#e2e8f0] hover:bg-[#f5c451]/15 hover:border-[#f5c451]/40 hover:text-[#fef3c7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {starter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Theme Selector */}
            <div id="themes">
              <span className="block text-sm font-medium text-[#f3e8d2] mb-2">
                Choose Card Design
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WISH_THEMES.map((item) => {
                  const active = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTheme(item.id);
                        if (generatedWish) setGeneratedWish(null);
                      }}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                        active
                          ? 'border-[#f5c451] bg-[#f5c451]/12 shadow-[0_0_20px_rgba(245,196,81,0.14)]'
                          : 'border-white/10 bg-[#07111d]/60 hover:border-white/25'
                      }`}
                    >
                      <span className="flex -space-x-1 shrink-0" aria-hidden="true">
                        {item.swatchColors.map((hex, i) => (
                          <span
                            key={i}
                            className="h-5 w-5 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#faf7f2] truncate">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-[#94a3b8] truncate">
                          {item.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ornament Accent Selector */}
            <div>
              <span className="block text-sm font-medium text-[#f3e8d2] mb-2">
                Card Ornament
              </span>
              <div className="flex flex-wrap gap-2">
                {ORNAMENT_OPTIONS.map((item) => {
                  const active = ornament === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setOrnament(item.id);
                        if (generatedWish) setGeneratedWish(null);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#f5c451] bg-[#f5c451]/15 text-[#fef3c7]'
                          : 'border-white/10 bg-[#07111d]/60 text-[#cbd5e1] hover:border-white/25'
                      }`}
                    >
                      <FestiveOrnamentBadge
                        ornament={item.id}
                        className="w-5 h-5"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/35 bg-red-950/60 px-4 py-2.5 text-sm text-red-200"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(185,28,28,0.45)] hover:from-[#dc2626] hover:to-[#b91c1c] disabled:opacity-65 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isCreating
                    ? 'Creating Short Link...'
                    : 'Generate Shareable Wish Link'}
                </span>
              </button>

              {generatedWish && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>New Wish</span>
                </button>
              )}
            </div>
          </form>

          {/* Right Column: Live Preview & Share Success Panel */}
          <div className="lg:col-span-6 space-y-6">
            <ChristmasWishCard wish={liveDraftWish} isPreview={!generatedWish} />

            {generatedWish && shareUrl && (
              <div className="animate-fade-up rounded-2xl border border-[#f5c451]/40 bg-[#0e2d22]/85 p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#f5c451]">
                      Wish Ready to Share
                      {generatedWish.shortId && (
                        <span className="ml-2 text-[#fde68a]">
                          · /wish/{generatedWish.shortId}
                        </span>
                      )}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-white">
                      Your wish for {generatedWish.recipientName} is sealed!
                    </h3>
                  </div>
                  <Heart className="w-5 h-5 text-[#f5c451] shrink-0 mt-1" />
                </div>

                {/* Shareable URL display */}
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#07111d]/80 p-2 pl-3">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Unique shareable holiday wish link"
                    className="w-full bg-transparent text-xs text-[#cbd5e1] focus:outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(shareUrl)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5c451] px-3.5 py-2 text-xs font-semibold text-[#1f1612] hover:bg-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppShareUrl(generatedWish, shareUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#15803d] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Share on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onPreviewSharedWish(generatedWish)}
                    className="inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 rounded-xl border border-[#f5c451]/45 bg-[#f5c451]/12 px-4 py-3 text-sm font-semibold text-[#fef3c7] hover:bg-[#f5c451]/20 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview Gift Reveal</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Locally Saved Wishes History */}
      {savedWishes.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#faf7f2]">
              Your Recently Created Wishes
            </h3>
            <span className="text-xs text-[#94a3b8] tabular-nums">
              {savedWishes.length} saved on this device
            </span>
          </div>

          {historyActionError && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-400/35 bg-red-950/60 px-4 py-2.5 text-sm text-red-200"
            >
              {historyActionError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedWishes.map((item) => {
              const itemUrl = item.shortId ? buildShareUrl(item) : '';
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#0b192b]/80 p-4 flex flex-col justify-between gap-4 hover:border-[#f5c451]/35 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#faf7f2] truncate">
                        For {item.recipientName}
                      </p>
                      <FestiveOrnamentBadge
                        ornament={item.ornament}
                        className="w-6 h-6 shrink-0"
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#94a3b8]">
                      From {item.senderName}
                      {item.shortId && (
                        <span className="ml-2 text-[#f5c451]">
                          /wish/{item.shortId}
                        </span>
                      )}
                    </p>
                    <p className="mt-2.5 text-xs text-[#cbd5e1] line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => onPreviewSharedWish(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/8 px-2.5 py-1.5 text-xs font-medium text-[#faf7f2] hover:bg-white/15 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          setHistoryActionError('');
                          const ready = await ensureShortWish(item);
                          await copyTextToClipboard(buildShareUrl(ready));
                          setCopiedHistoryId(ready.id);
                          window.setTimeout(() => setCopiedHistoryId(null), 2000);
                        } catch (err) {
                          setHistoryActionError(
                            err instanceof Error
                              ? err.message
                              : 'Could not generate a short shareable link.'
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/8 px-2.5 py-1.5 text-xs font-medium text-[#faf7f2] hover:bg-white/15 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedHistoryId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#86efac]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    {itemUrl ? (
                      <a
                        href={buildWhatsAppShareUrl(item, itemUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a]/25 px-2.5 py-1.5 text-xs font-medium text-[#86efac] hover:bg-[#16a34a]/40 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            setHistoryActionError('');
                            const ready = await ensureShortWish(item);
                            const shortUrl = buildShareUrl(ready);
                            window.open(
                              buildWhatsAppShareUrl(ready, shortUrl),
                              '_blank',
                              'noopener,noreferrer'
                            );
                          } catch (err) {
                            setHistoryActionError(
                              err instanceof Error
                                ? err.message
                                : 'Could not generate a short shareable link.'
                            );
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a]/25 px-2.5 py-1.5 text-xs font-medium text-[#86efac] hover:bg-[#16a34a]/40 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteSavedWish(item.id)}
                      aria-label={`Delete wish for ${item.recipientName}`}
                      className="ml-auto rounded-lg p-1.5 text-[#94a3b8] hover:text-red-300 hover:bg-red-950/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Share Ready Popup Modal — appears immediately so users never need to scroll */}
      {showShareModal &&
        generatedWish &&
        shareUrl &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-modal-title"
            onClick={() => setShowShareModal(false)}
            className="fixed inset-0 z-[45] flex items-center justify-center p-4 bg-[#030812]/80 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-fade-up relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#f5c451]/45 bg-gradient-to-b from-[#0f2f24] via-[#0b2029] to-[#07111d] shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
            >
              <ChristmasLights
                bulbCount={14}
                className="pt-1 pb-2 bg-[#07111d]/60"
              />

              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label="Close share popup"
                className="absolute top-12 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#07111d]/80 text-[#cbd5e1] hover:border-[#f5c451]/50 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8 space-y-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#f5c451]/40 bg-[#f5c451]/15">
                  <Sparkles className="w-6 h-6 text-[#fde047]" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f5c451]">
                    Link Ready to Share
                    {generatedWish.shortId && (
                      <span className="ml-2 text-[#fde68a]">
                        · /wish/{generatedWish.shortId}
                      </span>
                    )}
                  </p>
                  <h3
                    id="share-modal-title"
                    className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-white text-balance"
                  >
                    Your wish for {generatedWish.recipientName} is ready!
                  </h3>
                  <p className="mt-1.5 text-sm text-[#cbd5e1]">
                    Copy your short link or send it straight on WhatsApp.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-[#07111d]/85 p-2 pl-3">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Short shareable wish link"
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full bg-transparent text-xs sm:text-sm text-[#faf7f2] focus:outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(shareUrl)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5c451] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1f1612] hover:bg-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildWhatsAppShareUrl(generatedWish, shareUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#15803d] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Share on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setShowShareModal(false);
                      onPreviewSharedWish(generatedWish);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#f5c451]/45 bg-[#f5c451]/12 px-5 py-3.5 text-sm font-semibold text-[#fef3c7] hover:bg-[#f5c451]/20 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview Gift Reveal</span>
                  </button>
                </div>

                <div className="pt-2 flex items-center justify-center gap-5 border-t border-white/10 text-xs sm:text-sm">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 font-medium text-[#cbd5e1] hover:text-[#f5c451] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Create Another Wish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    className="font-medium text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
