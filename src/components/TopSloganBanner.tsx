import React from 'react';
import { Sparkles, Flag, Star } from 'lucide-react';

interface TopSloganBannerProps {
  slogan: string;
  className?: string;
}

export const TopSloganBanner: React.FC<TopSloganBannerProps> = ({ 
  slogan,
  className = "11A13"
}) => {
  const displaySlogan = slogan || "11A13 – ĐOÀN KẾT • TRÁCH NHIỆM • YÊU THƯƠNG • TIẾN BỘ • VƯƠN TỚI THÀNH CÔNG";

  // Item to repeat in each half of the marquee
  const items = [
    displaySlogan,
    displaySlogan,
    displaySlogan,
  ];

  return (
    <div 
      className="sticky top-0 z-40 h-9 w-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-stone-950 border-b border-amber-500/80 shadow-xs px-2 sm:px-4 flex items-center overflow-hidden select-none"
      title="Khẩu hiệu lớp học - Rê chuột để tạm dừng"
    >
      {/* Fixed Left Tag */}
      <div className="shrink-0 flex items-center gap-1.5 z-10 bg-stone-950 text-amber-300 px-2.5 py-0.5 rounded-full font-black text-[11px] tracking-wider shadow-sm mr-3">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
        <span className="uppercase whitespace-nowrap">Khẩu hiệu {className}:</span>
      </div>

      {/* Seamless Left-to-Right Marquee Track */}
      <div className="overflow-hidden w-full relative flex items-center">
        <div className="animate-marquee-ltr flex items-center text-xs sm:text-sm font-black text-emerald-950 tracking-wide cursor-default">
          {/* Half 1 */}
          <div className="flex items-center shrink-0">
            {items.map((text, idx) => (
              <React.Fragment key={`half1-${idx}`}>
                <span className="whitespace-nowrap px-4">{text}</span>
                <span className="text-stone-900/60 font-bold text-xs">★ ★ ★</span>
              </React.Fragment>
            ))}
          </div>

          {/* Half 2 (Exact clone for seamless infinite loop from left to right) */}
          <div className="flex items-center shrink-0">
            {items.map((text, idx) => (
              <React.Fragment key={`half2-${idx}`}>
                <span className="whitespace-nowrap px-4">{text}</span>
                <span className="text-stone-900/60 font-bold text-xs">★ ★ ★</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Right subtle indicator */}
      <div className="hidden md:flex items-center gap-1 text-[10px] font-bold text-stone-800 shrink-0 ml-3 z-10 bg-amber-400/80 px-2 py-0.5 rounded">
        <span>Niên khóa 2026 - 2027</span>
      </div>
    </div>
  );
};
