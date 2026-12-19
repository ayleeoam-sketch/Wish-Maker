import { Music, VolumeX } from 'lucide-react';

interface MusicToggleButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicToggleButton({
  isPlaying,
  onToggle,
}: MusicToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Turn off Christmas music' : 'Turn on Christmas music'}
      className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] whitespace-nowrap cursor-pointer ${
        isPlaying
          ? 'border-[#f5c451]/60 bg-[#991b1b]/95 text-[#fef3c7]'
          : 'border-white/15 bg-[#0b192b]/90 text-[#e2e8f0] hover:border-[#f5c451]/45'
      }`}
    >
      {isPlaying ? (
        <Music className="w-4 h-4 text-[#f5c451]" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#94a3b8]" />
      )}
      <span>{isPlaying ? 'Music: On' : 'Music: Off'}</span>
    </button>
  );
}
