import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

const TRACK_DURATION_SECONDS = 60;

export function CalmAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const chimeIntervalRef = useRef<number | null>(null);
  const wantPlayingRef = useRef(false);

  const clearTimers = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (chimeIntervalRef.current !== null) {
      window.clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
    }
  };

  const stopAudioEngine = () => {
    wantPlayingRef.current = false;
    clearTimers();
    if (masterGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  };

  useEffect(() => {
    return () => {
      stopAudioEngine();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current && isPlaying) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.setTargetAtTime(isMuted ? 0.0001 : 0.14, now, 0.15);
    }
  }, [isMuted, isPlaying]);

  useEffect(() => {
    if (isPlaying && elapsedSeconds >= TRACK_DURATION_SECONDS) {
      stopAudioEngine();
      setIsPlaying(false);
      setElapsedSeconds(0);
    }
  }, [isPlaying, elapsedSeconds]);

  const playWarmChime = (ctx: AudioContext, destination: AudioNode, freq: number) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    env.gain.setValueAtTime(0.0001, ctx.currentTime);
    env.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.8);
    osc.connect(env);
    env.connect(destination);
    osc.start();
    osc.stop(ctx.currentTime + 5.0);
  };

  const startAudioEngine = async () => {
    wantPlayingRef.current = true;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) {
      const ctx = new AudioContextClass();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      const frequencies = [130.81, 196.0, 261.63];
      frequencies.forEach((hz, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = hz;
        voiceGain.gain.value = idx === 0 ? 0.45 : 0.22;
        osc.connect(voiceGain);
        voiceGain.connect(master);
        osc.start();
      });

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }

    if (audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume();
    }

    if (!wantPlayingRef.current) {
      return;
    }

    clearTimers();

    if (masterGainRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.setTargetAtTime(isMuted ? 0.0001 : 0.14, now, 0.35);
      playWarmChime(audioCtxRef.current, masterGainRef.current, 392.0);
    }

    intervalRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => Math.min(prev + 1, TRACK_DURATION_SECONDS));
    }, 1000);

    chimeIntervalRef.current = window.setInterval(() => {
      if (audioCtxRef.current && masterGainRef.current) {
        playWarmChime(audioCtxRef.current, masterGainRef.current, 329.63);
      }
    }, 8000);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      stopAudioEngine();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      startAudioEngine().catch(() => {
        wantPlayingRef.current = false;
        setIsPlaying(false);
      });
    }
  };

  const handleReset = () => {
    stopAudioEngine();
    setIsPlaying(false);
    setElapsedSeconds(0);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const breathPhase =
    elapsedSeconds % 12 < 4
      ? "Breathe in slowly for 4 counts"
      : elapsedSeconds % 12 < 8
        ? "Pause comfortably for 4 counts"
        : "Let your breath fall out for 4 counts";

  return (
    <div className="rounded-xl border border-[#E5E0D8] bg-white p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#6D4C82]">
            Your Recording · Yours to Keep
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#0D162C]">
            Calm and Centered
          </h3>
          <p className="mt-1 text-sm text-[#5C606B]">
            Press play at home between sessions whenever you want to reinforce the calm momentum we built together.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={togglePlayback}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C82] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#583B6B] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4C82]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? "Pause Audio" : "Listen to Preview"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#0D162C] transition-colors hover:bg-[#F2EFE9] cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Restart preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#0D162C] transition-colors hover:bg-[#F2EFE9] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs text-[#5C606B]">
          <span>{isPlaying ? breathPhase : "Press Listen to Preview to try your audio space"}</span>
          <span className="font-mono tabular-nums">
            {formatTime(elapsedSeconds)} / {formatTime(TRACK_DURATION_SECONDS)}
          </span>
        </div>

        <div className="mt-2">
          <input
            type="range"
            min={0}
            max={TRACK_DURATION_SECONDS}
            value={elapsedSeconds}
            aria-label="Seek audio preview"
            onChange={(e) => setElapsedSeconds(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[#6D4C82]"
          />
        </div>
      </div>

      <p className="mt-5 border-t border-[#E5E0D8] pt-4 text-xs text-[#5C606B]">
        Safety note: Choose a quiet, comfortable spot to listen. Never listen while driving or operating machinery.
      </p>
    </div>
  );
}
