import { useEffect, useState } from 'react';
import {
  ArrowDown,
  Flame,
  Gift,
  Mail,
  MessageCircle,
  Music,
  Sparkles,
} from 'lucide-react';
import { AnimatedChristmasTree } from './components/AnimatedChristmasTree';
import { ChristmasLights } from './components/ChristmasLights';
import { ConfettiBurst } from './components/ConfettiBurst';
import { SparkleField } from './components/FestiveDecorations';
import { FireworksCanvas } from './components/FireworksCanvas';
import { FlyingSantaSleigh } from './components/FlyingSantaSleigh';
import { MusicToggleButton } from './components/MusicToggleButton';
import { SantasCornerSection } from './components/SantasCornerSection';
import { SharedWishView } from './components/SharedWishView';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { WishCreatorStudio } from './components/WishCreatorStudio';
import { HERO_WONDERLAND_IMAGE } from './data/festivePresets';
import { ChristmasWish, WishOccasion } from './types/wish';
import { christmasAudio } from './utils/christmasAudio';
import {
  buildShareUrl,
  decodeWishFromUrl,
  extractShortIdFromLocation,
  fetchWishByShortId,
  loadSavedWishes,
  removeSavedWish,
  saveWishLocally,
} from './utils/wishStorage';

export default function App() {
  const [sharedWish, setSharedWish] = useState<ChristmasWish | null>(() =>
    decodeWishFromUrl(window.location.search)
  );
  const [loadingSharedWish, setLoadingSharedWish] = useState<boolean>(() =>
    Boolean(
      extractShortIdFromLocation(window.location.pathname, window.location.search)
    )
  );
  const [sharedWishNotFound, setSharedWishNotFound] = useState(false);

  const [replyRecipient, setReplyRecipient] = useState('');
  const [studioResetKey, setStudioResetKey] = useState(0);
  const [savedWishes, setSavedWishes] = useState<ChristmasWish[]>(() =>
    loadSavedWishes()
  );
  const [confettiKey, setConfettiKey] = useState(0);
  const [fireworksBurstKey, setFireworksBurstKey] = useState(0);
  const [ambientFireworks, setAmbientFireworks] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const resolveRouteWish = async () => {
      const shortId = extractShortIdFromLocation(
        window.location.pathname,
        window.location.search
      );
      if (shortId) {
        setLoadingSharedWish(true);
        setSharedWishNotFound(false);
        const fetched = await fetchWishByShortId(shortId);
        if (!cancelled) {
          setSharedWish(fetched);
          setSharedWishNotFound(!fetched);
          setLoadingSharedWish(false);
        }
        return;
      }

      setLoadingSharedWish(false);
      setSharedWishNotFound(false);
      setSharedWish(decodeWishFromUrl(window.location.search));
    };

    void resolveRouteWish();

    const handlePopState = () => {
      void resolveRouteWish();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      cancelled = true;
      window.removeEventListener('popstate', handlePopState);
      christmasAudio.stop();
    };
  }, []);

  const triggerCelebration = () => {
    setConfettiKey((prev) => prev + 1);
    setFireworksBurstKey((prev) => prev + 1);
    christmasAudio.playSparkleChime();
  };

  const triggerFireworksOnly = () => {
    setFireworksBurstKey((prev) => prev + 1);
    setAmbientFireworks(true);
    christmasAudio.playSparkleChime();
  };

  const handleToggleMusic = () => {
    const nowPlaying = christmasAudio.toggle();
    setMusicPlaying(nowPlaying);
  };

  const handleWishCreated = (wish: ChristmasWish) => {
    const updated = saveWishLocally(wish);
    setSavedWishes(updated);
    triggerCelebration();
  };

  const handleWishSaved = (wish: ChristmasWish, replaceId?: string) => {
    const updated = saveWishLocally(wish, replaceId);
    setSavedWishes(updated);
  };

  const handleOccasionPreviewChange = (nextOccasion: WishOccasion) => {
    if (nextOccasion === 'new-year' || nextOccasion === 'christmas-new-year') {
      setAmbientFireworks(true);
      setFireworksBurstKey((prev) => prev + 1);
    }
  };

  const handlePreviewSharedWish = (wish: ChristmasWish) => {
    if (wish.shortId) {
      const url = new URL(buildShareUrl(wish));
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    }
    setSharedWishNotFound(false);
    setLoadingSharedWish(false);
    setSharedWish(wish);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSharedShortLinkCreated = (updatedWish: ChristmasWish) => {
    if (updatedWish.shortId) {
      const url = new URL(buildShareUrl(updatedWish));
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
    setSharedWish((prev) =>
      prev ? { ...updatedWish, id: prev.id } : updatedWish
    );
  };

  const handleCreateNewFromShared = (replyToName?: string) => {
    window.history.pushState({}, '', '/');
    setSharedWish(null);
    setSharedWishNotFound(false);
    setLoadingSharedWish(false);
    setReplyRecipient(replyToName ?? '');
    setStudioResetKey((prev) => prev + 1);

    window.setTimeout(() => {
      const target = document.getElementById('create-wish');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
  };

  const handleDeleteSavedWish = (id: string) => {
    setSavedWishes(removeSavedWish(id));
  };

  const scrollToSection = (sectionId: string) => {
    if (sharedWish || sharedWishNotFound || loadingSharedWish) {
      window.history.pushState({}, '', '/');
      setSharedWish(null);
      setSharedWishNotFound(false);
      setLoadingSharedWish(false);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#07111d] text-[#faf7f2]">
      {/* Global Continuous Snowfall, New Year Fireworks & Celebration Confetti */}
      <SnowfallCanvas
        intensity={sharedWish || loadingSharedWish ? 'gentle' : 'normal'}
      />
      <FireworksCanvas
        ambientActive={
          ambientFireworks ||
          sharedWish?.occasion === 'new-year' ||
          sharedWish?.occasion === 'christmas-new-year'
        }
        burstTrigger={fireworksBurstKey}
      />
      <ConfettiBurst triggerKey={confettiKey} />

      {/* 3-Zone Top Navigation Bar */}
      <header className="relative z-30 border-b border-white/10 bg-[#07111d]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              if (sharedWish || sharedWishNotFound || loadingSharedWish) {
                handleCreateNewFromShared();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#faf7f2] hover:text-[#f5c451] transition-colors whitespace-nowrap shrink-0"
          >
            Christmas Wish Maker 2026
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#cbd5e1]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('create-wish')}
              className="hover:text-[#f5c451] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Wish
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('themes')}
              className="hover:text-[#f5c451] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Card Themes
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('santa-corner')}
              className="hover:text-[#f5c451] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Countdowns
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('developer')}
              className="hover:text-[#f5c451] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Developer
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('create-wish')}
              className="inline-flex items-center justify-center rounded-xl bg-[#b91c1c] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#dc2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Make a Wish
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {loadingSharedWish ? (
          <section className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center px-4 text-center">
            <div className="rounded-3xl border border-white/10 bg-[#0b192b]/90 px-8 py-12 max-w-md w-full space-y-4">
              <Gift className="w-10 h-10 text-[#f5c451] mx-auto animate-bounce" />
              <h1 className="font-display text-2xl font-semibold text-[#faf7f2]">
                Unwrapping Your Holiday Wish...
              </h1>
              <p className="text-sm text-[#cbd5e1]">
                Fetching your personalized Christmas &amp; New Year greeting card.
              </p>
            </div>
          </section>
        ) : sharedWishNotFound ? (
          <section className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center px-4 text-center">
            <div className="rounded-3xl border border-white/10 bg-[#0b192b]/90 px-8 py-12 max-w-md w-full space-y-5">
              <Sparkles className="w-10 h-10 text-[#f5c451] mx-auto" />
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#faf7f2]">
                This Wish Link Was Not Found
              </h1>
              <p className="text-sm text-[#cbd5e1] leading-relaxed">
                The link may have expired or been mistyped. You can create a fresh
                Christmas 2026 or New Year 2027 wish card right now.
              </p>
              <button
                type="button"
                onClick={() => handleCreateNewFromShared()}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-6 py-3.5 text-sm font-semibold text-white hover:from-[#dc2626] hover:to-[#b91c1c] transition-colors cursor-pointer"
              >
                Create a New Wish
              </button>
            </div>
          </section>
        ) : sharedWish ? (
          <SharedWishView
            key={sharedWish.id}
            wish={sharedWish}
            onCelebrate={triggerCelebration}
            onCreateNewWish={handleCreateNewFromShared}
            onShortLinkCreated={handleSharedShortLinkCreated}
          />
        ) : (
          <>
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-white/10">
              {/* Background Wonderland Image */}
              <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
                {!heroImgFailed ? (
                  <img
                    src={HERO_WONDERLAND_IMAGE}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover animate-ken-burns opacity-55"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-[#0e2e24] via-[#081526] to-[#2a080d]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-[#07111d]/75 via-[#07111d]/60 to-[#07111d]" />
              </div>

              <SparkleField />

              {/* Garland String Lights */}
              <ChristmasLights bulbCount={20} className="relative z-10 pt-1" />

              {/* Animated Flying Santa Sleigh across the Night Sky */}
              <FlyingSantaSleigh className="relative z-10 -mt-1" />

              <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 sm:pt-6 sm:pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                  {/* Hero Copy & Primary CTA */}
                  <div className="lg:col-span-7 text-center lg:text-left animate-fade-up">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#f5c451]">
                      Christmas 2026 <span aria-hidden="true">·</span> Happy New Year 2027
                    </p>

                    <h1
                      className="mt-3 font-display font-semibold tracking-tight text-[#faf7f2] text-balance leading-[1.12]"
                      style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
                    >
                      Send Magical Christmas &amp; New Year Wishes
                    </h1>

                    <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-[#e2e8f0] leading-relaxed">
                      Create glowing personalized Christmas 2026 and Happy New Year
                      2027 keepsake cards with animated snowfall, midnight
                      fireworks, and gift-wrapped WhatsApp delivery.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => scrollToSection('create-wish')}
                        className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#991b1b] px-6 py-4 text-sm sm:text-base font-semibold text-white shadow-[0_12px_32px_rgba(185,28,28,0.5)] hover:from-[#dc2626] hover:to-[#b91c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#fde68a]" />
                        <span>Create Your Holiday Wish</span>
                      </button>

                      <button
                        type="button"
                        onClick={triggerFireworksOnly}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f5c451]/45 bg-[#f5c451]/12 px-5 py-4 text-sm font-medium text-[#fef3c7] hover:bg-[#f5c451]/22 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Flame className="w-4 h-4 text-[#fde047]" />
                        <span>Launch Fireworks</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleMusic}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#07111d]/75 px-5 py-4 text-sm font-medium text-[#e2e8f0] hover:border-[#f5c451]/45 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Music className="w-4 h-4 text-[#f5c451]" />
                        <span>
                          {musicPlaying ? 'Pause Music' : 'Play Music'}
                        </span>
                      </button>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-[#cbd5e1]">
                      <span>Christmas &amp; New Year 2027 Themes</span>
                      <span aria-hidden="true">·</span>
                      <span>Interactive Fireworks &amp; Gift Reveal</span>
                      <span aria-hidden="true">·</span>
                      <span>WhatsApp Sharing</span>
                    </div>
                  </div>

                  {/* Hero Focal Animated Christmas Tree */}
                  <div className="lg:col-span-5 flex flex-col items-center justify-center animate-fade-up">
                    <AnimatedChristmasTree
                      className="w-60 h-72 sm:w-72 sm:h-84"
                      onSparkle={triggerCelebration}
                    />
                    <button
                      type="button"
                      onClick={() => scrollToSection('create-wish')}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#f5c451]/90 hover:text-[#fef3c7] transition-colors cursor-pointer"
                    >
                      <span>Tap tree for fireworks &amp; sparkles</span>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Wish Creator Studio */}
            <WishCreatorStudio
              key={studioResetKey}
              initialRecipient={replyRecipient}
              savedWishes={savedWishes}
              onWishCreated={handleWishCreated}
              onWishSaved={handleWishSaved}
              onPreviewSharedWish={handlePreviewSharedWish}
              onDeleteSavedWish={handleDeleteSavedWish}
              onOccasionPreviewChange={handleOccasionPreviewChange}
            />

            {/* Santa Claus & Dual Christmas / New Year Countdown Section */}
            <SantasCornerSection
              onSantaCheer={triggerCelebration}
              onLaunchFireworks={triggerFireworksOnly}
              onJumpToCreate={() => scrollToSection('create-wish')}
            />
          </>
        )}
      </main>

      {/* Footer with AY-LEE Branding & Contact */}
      <footer
        id="developer"
        className="relative z-10 border-t border-white/10 bg-[#050d17] py-10 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <p className="font-display text-lg font-semibold text-[#faf7f2]">
              Christmas Wish Maker 2026 &amp; New Year 2027
            </p>
            <p className="mt-1 text-sm text-[#cbd5e1]">
              Built with ❤️ by{' '}
              <span className="font-semibold text-[#f5c451]">AY-LEE</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <a
              href="https://wa.me/2347036177100"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[#e2e8f0] hover:border-[#22c55e]/50 hover:text-[#86efac] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#22c55e]" />
              <span className="tabular-nums">WhatsApp: 07036177100</span>
            </a>

            <a
              href="mailto:ayleeoam@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[#e2e8f0] hover:border-[#f5c451]/50 hover:text-[#fef3c7] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#f5c451]" />
              <span>ayleeoam@gmail.com</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Always-accessible Optional Music Toggle */}
      <MusicToggleButton isPlaying={musicPlaying} onToggle={handleToggleMusic} />
    </div>
  );
}
