import React, { useState, useEffect, useRef } from 'react';
import { 
  Music, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Upload, 
  RotateCcw,
  Check
} from 'lucide-react';
import { schoolMusic } from '../utils/schoolMusic';

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(35);
  const [showVolumePopup, setShowVolumePopup] = useState<boolean>(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    schoolMusic.setListener((playing) => {
      if (!customAudioUrl) {
        setIsPlaying(playing);
      }
    });

    return () => {
      schoolMusic.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [customAudioUrl]);

  const togglePlayback = () => {
    if (customAudioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(console.warn);
      }
    } else {
      const nowPlaying = schoolMusic.toggle();
      setIsPlaying(nowPlaying);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    schoolMusic.setVolumeLevel(newVol / 100);
    if (audioRef.current) {
      audioRef.current.volume = newVol / 100;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Stop synthesizer
    schoolMusic.stop();

    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomFileName(file.name);

    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.volume = volume / 100;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(console.warn);
    }
  };

  const resetToSynth = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCustomAudioUrl(null);
    setCustomFileName(null);
    schoolMusic.stop();
    setIsPlaying(false);
  };

  return (
    <div className="relative inline-flex items-center">
      {/* Hidden audio element for custom file */}
      <audio
        ref={audioRef}
        loop
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex items-center gap-1.5 bg-emerald-900/90 hover:bg-emerald-900 text-white px-2.5 py-1.5 rounded-xl border border-emerald-700/60 shadow-xs transition-all">
        {/* Play/Pause Button */}
        <button
          onClick={togglePlayback}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
            isPlaying ? 'bg-amber-400 text-stone-950 font-bold shadow-xs' : 'bg-emerald-800 text-white hover:bg-emerald-700'
          }`}
          title={isPlaying ? "Tạm dừng nhạc" : "Bật bài hát: Một ngày đến trường là một niềm vui"}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
        </button>

        {/* Song Info & Equalizer */}
        <div 
          onClick={togglePlayback}
          className="flex items-center gap-2 cursor-pointer select-none text-left pr-1"
        >
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-emerald-300 tracking-wider uppercase flex items-center gap-1">
              <Music className="w-3 h-3 text-amber-400" />
              <span>Nhạc nền lớp học</span>
            </span>
            <span className="text-xs font-bold text-white max-w-[140px] sm:max-w-[180px] truncate leading-tight">
              {customFileName || "Một ngày đến trường là một niềm vui"}
            </span>
          </div>

          {/* Equalizer Wave Animation */}
          {isPlaying && (
            <div className="flex items-end gap-0.5 h-4 w-5 pb-0.5">
              <span className="w-1 bg-amber-400 rounded-full animate-[bounce_0.8s_infinite] h-3" />
              <span className="w-1 bg-amber-300 rounded-full animate-[bounce_1.1s_infinite] h-4" />
              <span className="w-1 bg-emerald-300 rounded-full animate-[bounce_0.7s_infinite] h-2" />
            </div>
          )}
        </div>

        {/* Volume & Settings Trigger */}
        <button
          onClick={() => setShowVolumePopup(!showVolumePopup)}
          className="p-1 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 cursor-pointer ml-1"
          title="Âm lượng & Tùy chọn bài hát"
        >
          {volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Volume & Audio Settings Popup */}
      {showVolumePopup && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 p-3.5 z-50 text-stone-900 space-y-3">
          <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
            <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Âm Lượng & Bài Hát</span>
            </span>
            <button
              onClick={() => setShowVolumePopup(false)}
              className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Volume Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-stone-500 font-medium">
              <span>Mức âm lượng:</span>
              <strong className="text-stone-800">{volume}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
              className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-700"
            />
          </div>

          {/* Audio Source Info */}
          <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-600 space-y-2">
            <p className="leading-snug">
              🎵 Bản phối hòa tấu giai điệu học đường <strong>"Một ngày đến trường là một niềm vui"</strong> được tích hợp sẵn.
            </p>

            {/* Custom file upload */}
            <div className="pt-1">
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Hoặc tải lên bài hát thu âm (.mp3):
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="w-full text-[10px] text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
              />
            </div>

            {customAudioUrl && (
              <button
                onClick={resetToSynth}
                className="w-full flex items-center justify-center gap-1 py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Trở lại bản nhạc hòa tấu gốc</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
