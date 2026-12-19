import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SANTA_SLEIGH_IMAGE } from '../data/festivePresets';
import { ChampagneToast, WavingSanta } from './FestiveDecorations';

interface SantasCornerSectionProps {
  onSantaCheer: () => void;
  onLaunchFireworks: () => void;
  onJumpToCreate: () => void;
}

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getCountdownTo(targetMonth: number, targetDay: number, yearOffset = 0): CountdownValues {
  const now = new Date();
  let year = now.getFullYear() + yearOffset;
  let target = new Date(year, targetMonth, targetDay, 0, 0, 0);

  if (targetMonth === 11 && targetDay === 25 && now.getMonth() === 11 && now.getDate() === 25) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }

  if (target.getTime() <= now.getTime()) {
    year += 1;
    target = new Date(year, targetMonth, targetDay, 0, 0, 0);
  }

  const diff = target.getTime() - now.getTime();
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    arrived: false,
  };
}

export function SantasCornerSection({
  onSantaCheer,
  onLaunchFireworks,
  onJumpToCreate,
}: SantasCornerSectionProps) {
  const [countdownMode, setCountdownMode] = useState<'christmas' | 'new-year'>('christmas');
  const [christmasCd, setChristmasCd] = useState<CountdownValues>(() =>
    getCountdownTo(11, 25)
  );
  const [newYearCd, setNewYearCd] = useState<CountdownValues>(() =>
    getCountdownTo(0, 1, 1)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setChristmasCd(getCountdownTo(11, 25));
      setNewYearCd(getCountdownTo(0, 1, 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const activeCd = countdownMode === 'christmas' ? christmasCd : newYearCd;

  return (
    <section
      id="santa-corner"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-3xl border border-white/10 bg-[#0b192b]/85 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Left: Storybook Santa & Sleigh Illustration */}
        <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] bg-gradient-to-br from-[#0e2948] to-[#081526]">
          {!imgFailed ? (
            <img
              src={SANTA_SLEIGH_IMAGE}
              alt="Santa Claus waving beside his wooden sleigh and reindeer on a snowy pine ridge under moonlight"
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <p className="font-display text-2xl text-[#f5c451]">
                Santa’s Moonlight Sleigh
              </p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b192b]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0b192b]/50"
          />
        </div>

        {/* Right: Interactive Waving Santa + Dual Christmas & New Year 2027 Countdown */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="shrink-0">
              <WavingSanta onWaveCheer={onSantaCheer} />
              <p className="mt-1 text-[11px] text-[#94a3b8] text-center">
                Tap Santa to wave
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f5c451]">
                Holiday &amp; New Year Dispatch
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#faf7f2] text-balance">
                Countdown to Christmas &amp; 2027
              </h2>
              <p className="mt-2.5 text-sm text-[#cbd5e1] leading-relaxed">
                Track the final moments until Christmas Day and the midnight
                fireworks welcoming New Year 2027—and send your wish before the
                clock strikes twelve.
              </p>
            </div>
          </div>

          {/* Countdown Switcher Tabs */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#07111d]/85 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setCountdownMode('christmas')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  countdownMode === 'christmas'
                    ? 'bg-[#b91c1c] text-white'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                Christmas 2026
              </button>
              <button
                type="button"
                onClick={() => setCountdownMode('new-year')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  countdownMode === 'new-year'
                    ? 'bg-[#f5c451] text-[#1f1612]'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                <ChampagneToast className="w-4 h-4" />
                <span>New Year 2027</span>
              </button>
            </div>

            {/* Live Countdown Strip */}
            {activeCd.arrived ? (
              <div className="rounded-2xl border border-[#f5c451]/40 bg-[#991b1b]/30 px-5 py-4 text-center">
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#fef3c7]">
                  {countdownMode === 'christmas'
                    ? 'Merry Christmas! Today is Christmas Day!'
                    : 'Happy New Year 2027!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {[
                  { label: 'Days', value: pad(activeCd.days) },
                  { label: 'Hours', value: pad(activeCd.hours) },
                  { label: 'Minutes', value: pad(activeCd.minutes) },
                  { label: 'Seconds', value: pad(activeCd.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl border border-white/10 bg-[#07111d]/80 py-3.5 px-2 text-center"
                  >
                    <span className="block font-display text-2xl sm:text-3xl font-semibold text-[#f5c451] tabular-nums">
                      {unit.value}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-wider text-[#94a3b8]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onLaunchFireworks}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#f5c451]/35 bg-[#f5c451]/10 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#fde68a] hover:bg-[#f5c451]/20 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch Fireworks</span>
            </button>
            <button
              type="button"
              onClick={onJumpToCreate}
              className="inline-flex items-center justify-center rounded-xl bg-[#f5c451] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1f1612] hover:bg-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Send a Wish Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
