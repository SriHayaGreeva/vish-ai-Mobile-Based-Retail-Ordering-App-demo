import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Loader2, RefreshCw, ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';
import AamadmiLogo from '../components/AamadmiLogo';

const SCENES = [
  {
    id: 1,
    title: 'The Problem',
    subtitle: 'UAE Grocery Shopping Today',
    caption: '20+ minutes. Wrong items. No Arabic support.',
    voiceover: `Grocery shopping in the UAE is broken. Families spend over twenty minutes building baskets manually. Out-of-stock surprises arrive at the door. And with seventy percent of residents being non-native English speakers, the experience leaves millions behind. There is a better way.`,
    videoPrompt: `Cinematic drone shot of a busy modern UAE supermarket in Dubai, wide aisles packed with shoppers, a frustrated woman staring at her phone trying to navigate a grocery app, time-lapse of crowded checkout lines, warm golden hour lighting, photorealistic 4K quality`,
    color: 'from-rose-900 to-rose-950',
    accent: 'text-rose-400',
  },
  {
    id: 2,
    title: 'Introducing VISH',
    subtitle: 'Your Agentic AI Shopping Assistant',
    caption: 'One sentence. A perfect basket. Every time.',
    voiceover: `Introducing VISH — the agentic AI personal shopping assistant built for Example Retail. Just tell VISH what you need in your own words, in your own language. VISH plans your basket, checks live stock, handles substitutions with your consent, and places the order — all in seconds.`,
    videoPrompt: `Sleek smartphone screen displaying a modern AI chat interface with Arabic and English text, glowing orange accent colors, a digital assistant icon pulsing with light, futuristic UAE cityscape in the background, ultra-modern tech aesthetic, cinematic lighting`,
    color: 'from-amber-900 to-orange-950',
    accent: 'text-amber-400',
  },
  {
    id: 3,
    title: 'Who We Serve',
    subtitle: 'Three Personas. One Assistant.',
    caption: '5 languages. Every community. One platform.',
    voiceover: `VISH serves the real UAE. Reema, a time-poor mum who needs a weekly halal family basket in Arabic. Arjun, an expat bachelor who wants recipe ingredients in Hindi. And Fatima, a caregiver managing grocery orders for elderly parents. One assistant, five languages, every community.`,
    videoPrompt: `Split screen showing three diverse UAE residents using smartphones: an Emirati woman in abaya smiling at her phone, an Indian professional man grocery shopping, an Arabic woman helping an elderly parent, warm lifestyle photography style, golden afternoon light, authentic UAE setting`,
    color: 'from-violet-900 to-purple-950',
    accent: 'text-violet-400',
  },
  {
    id: 4,
    title: 'Business Impact',
    subtitle: 'Measurable ROI from Day One',
    caption: '+12% basket value. −35% support costs. −18% churn.',
    voiceover: `The business case is clear. VISH delivers a twelve percent uplift in average basket value, a thirty-five percent reduction in customer support costs through in-chat resolution, and an eighteen percent drop in churn by eliminating substitution surprises. Plus a recurring revenue stream through VISH Plus subscriptions at nineteen dirhams per month.`,
    videoPrompt: `Modern business analytics dashboard on large screens in a sleek UAE office, rising graph lines glowing in orange and gold, executives in professional attire reviewing data, Dubai skyline visible through floor-to-ceiling windows, corporate premium aesthetic`,
    color: 'from-emerald-900 to-teal-950',
    accent: 'text-emerald-400',
  },
  {
    id: 5,
    title: 'The Ask',
    subtitle: 'Let\'s Launch Together',
    caption: '8 weeks to Ramadan launch. 5,000 beta users. Ready.',
    voiceover: `We are ready to move. We need your approval on the MVP scope, access to the SAP inventory API, five thousand loyalty members for our Dubai beta, and a Ramadan launch window — just eight weeks from your go-ahead. VISH is not just a feature. It is the future of grocery in the UAE. Let's build it together.`,
    videoPrompt: `Inspiring aerial shot of Dubai skyline at sunset with golden hour light, a modern Example Retail store exterior with customers walking in, overlay of glowing digital connections and data flows, optimistic forward-looking cinematic composition, premium brand commercial style`,
    color: 'from-blue-900 to-indigo-950',
    accent: 'text-blue-400',
  },
];

export default function ProductVideo() {
  const [scenes, setScenes] = useState(SCENES.map(s => ({ ...s, videoUrl: null, audioUrl: null, status: 'idle' })));
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const progressInterval = useRef(null);

  const scene = scenes[currentScene];

  const generateAll = async () => {
    setGenerating(true);
    setGenerated(false);

    // Generate all scenes in parallel
    const updated = [...scenes];
    await Promise.all(
      SCENES.map(async (s, i) => {
        updated[i] = { ...updated[i], status: 'generating' };
        setScenes([...updated]);
        try {
          const [videoResult, audioResult] = await Promise.all([
            base44.integrations.Core.GenerateVideo({ prompt: s.videoPrompt, duration: 6, aspect_ratio: '16:9' }),
            base44.integrations.Core.GenerateSpeech({ text: s.voiceover, voice: 'storm', language_code: 'en' }),
          ]);
          updated[i] = { ...updated[i], videoUrl: videoResult.url, audioUrl: audioResult.url, status: 'ready' };
        } catch (e) {
          updated[i] = { ...updated[i], status: 'error' };
        }
        setScenes([...updated]);
      })
    );

    setGenerating(false);
    setGenerated(true);
  };

  const playScene = async (index) => {
    setCurrentScene(index);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) {
      clearInterval(progressInterval.current);
      videoRef.current?.pause();
      audioRef.current?.pause();
      return;
    }
    const vid = videoRef.current;
    const aud = audioRef.current;
    if (vid && scenes[currentScene].videoUrl) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }
    if (aud && scenes[currentScene].audioUrl) {
      aud.currentTime = 0;
      aud.volume = isMuted ? 0 : 1;
      aud.play().catch(() => {});
    }
    setProgress(0);
    progressInterval.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(progressInterval.current);
          handleNext();
          return 0;
        }
        return p + (100 / (scenes[currentScene].audioUrl ? 30 : 10)); // ~30s voiceover avg
      });
    }, 1000);
    return () => clearInterval(progressInterval.current);
  }, [isPlaying, currentScene]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = isMuted ? 0 : 1;
  }, [isMuted]);

  const handleNext = () => {
    if (currentScene < SCENES.length - 1) {
      setCurrentScene(c => c + 1);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrev = () => {
    if (currentScene > 0) {
      setCurrentScene(c => c - 1);
      setIsPlaying(true);
    }
  };

  const readyCount = scenes.filter(s => s.status === 'ready').length;
  const generatingCount = scenes.filter(s => s.status === 'generating').length;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon" className="text-white/50 hover:text-white hover:bg-white/10 rounded-xl">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <AamadmiLogo className="h-8 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-white text-sm">VISH · Investor Video</p>
            <p className="text-white/40 text-xs">AI-Generated Business Case · 2026</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {generated && (
            <span className="text-xs text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full">
              ✓ {readyCount}/{SCENES.length} scenes ready
            </span>
          )}
          {generating && (
            <span className="text-xs text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full">
              Generating {generatingCount} scenes…
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Main player */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-10">
          {/* Video canvas */}
          <div className="w-full max-w-4xl aspect-video rounded-2xl overflow-hidden relative bg-zinc-900 shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                {scene.videoUrl ? (
                  <video
                    ref={videoRef}
                    src={scene.videoUrl}
                    className="w-full h-full object-cover"
                    loop
                    muted
                    playsInline
                  />
                ) : (
                  <div className={cn("w-full h-full bg-gradient-to-br flex items-center justify-center", scene.color)}>
                    <div className="text-center px-8">
                      {scene.status === 'generating' ? (
                        <div className="flex flex-col items-center gap-4">
                          <Loader2 className="w-10 h-10 animate-spin text-white/60" />
                          <p className="text-white/60 text-sm">Generating scene {scene.id}…</p>
                        </div>
                      ) : (
                        <>
                          <p className={cn("text-6xl font-display font-bold mb-3", scene.accent)}>{String(scene.id).padStart(2, '0')}</p>
                          <h2 className="text-3xl font-display font-bold text-white mb-2">{scene.title}</h2>
                          <p className="text-white/60 text-lg">{scene.subtitle}</p>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Caption overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6">
                  <p className={cn("text-xs font-bold uppercase tracking-widest mb-1", scene.accent)}>{scene.title}</p>
                  <p className="text-white font-heading font-semibold text-lg leading-tight">{scene.caption}</p>
                </div>

                {/* Scene badge */}
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur rounded-full px-3 py-1 text-xs text-white/60">
                  {scene.id} / {SCENES.length}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Audio element */}
            {scene.audioUrl && (
              <audio ref={audioRef} src={scene.audioUrl} onEnded={handleNext} />
            )}

            {/* Play overlay when not playing and generated */}
            {!isPlaying && generated && scene.status === 'ready' && (
              <div
                className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/30 backdrop-blur-sm"
                onClick={() => setIsPlaying(true)}
              >
                <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-2xl shadow-primary/40">
                  <Play className="w-8 h-8 text-white ml-1" />
                </div>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full max-w-4xl mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          {/* Download current scene */}
          {scene.videoUrl && (
            <div className="w-full max-w-4xl mt-3 flex gap-3">
              <a
                href={scene.videoUrl}
                download={`VISH-Scene-${scene.id}-${scene.title.replace(/\s+/g, '-')}.mp4`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs bg-white/10 hover:bg-white/20 text-white/70 hover:text-white px-4 py-2 rounded-xl border border-white/10 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                Download Scene {scene.id} Video
              </a>
              {scene.audioUrl && (
                <a
                  href={scene.audioUrl}
                  download={`VISH-Scene-${scene.id}-Voiceover.mp3`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs bg-white/10 hover:bg-white/20 text-white/70 hover:text-white px-4 py-2 rounded-xl border border-white/10 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Voiceover
                </a>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-4 mt-4">
            <Button
              variant="ghost" size="icon"
              onClick={handlePrev} disabled={currentScene === 0}
              className="text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20"
            >
              <SkipBack className="w-5 h-5" />
            </Button>
            <Button
              onClick={() => setIsPlaying(p => !p)}
              disabled={!generated}
              className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </Button>
            <Button
              variant="ghost" size="icon"
              onClick={handleNext} disabled={currentScene === SCENES.length - 1}
              className="text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20"
            >
              <SkipForward className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost" size="icon"
              onClick={() => setIsMuted(m => !m)}
              className="text-white/50 hover:text-white hover:bg-white/10 ml-2"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
          </div>

          {/* Voiceover script */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScene}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-4xl mt-6 bg-white/5 rounded-2xl p-5 border border-white/10"
            >
              <p className="text-xs text-white/40 uppercase tracking-wider mb-2 font-bold">Voiceover Script</p>
              <p className="text-white/70 text-sm leading-relaxed italic">"{scene.voiceover}"</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scene list sidebar */}
        <div className="lg:w-72 border-t lg:border-t-0 lg:border-l border-white/10 p-4 flex flex-col gap-3">
          <p className="text-xs text-white/40 uppercase tracking-wider font-bold px-2 mb-1">Scenes</p>
          {scenes.map((s, i) => (
            <button
              key={s.id}
              onClick={() => { setCurrentScene(i); if (generated) setIsPlaying(true); }}
              className={cn(
                "w-full text-left rounded-xl p-3 border transition-all",
                currentScene === i
                  ? "bg-primary/20 border-primary/50"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0",
                  s.status === 'ready' ? "bg-emerald-500/20 text-emerald-400" :
                  s.status === 'generating' ? "bg-amber-500/20 text-amber-400" :
                  s.status === 'error' ? "bg-red-500/20 text-red-400" :
                  "bg-white/10 text-white/40"
                )}>
                  {s.status === 'generating' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : s.id}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-xs font-semibold truncate">{s.title}</p>
                  <p className="text-white/40 text-xs truncate">{s.subtitle}</p>
                </div>
                {currentScene === i && isPlaying && (
                  <div className="ml-auto flex gap-0.5">
                    {[1,2,3].map(b => (
                      <div key={b} className="w-0.5 h-3 bg-primary rounded-full animate-pulse" style={{ animationDelay: `${b * 0.15}s` }} />
                    ))}
                  </div>
                )}
              </div>
            </button>
          ))}

          <div className="mt-auto pt-4 border-t border-white/10">
            {!generated ? (
              <Button
                onClick={generateAll}
                disabled={generating}
                className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
              >
                {generating ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Generating…</>
                ) : (
                  <><Play className="w-4 h-4 mr-2" /> Generate Video</>
                )}
              </Button>
            ) : (
              <Button
                onClick={generateAll}
                variant="outline"
                className="w-full rounded-xl border-white/20 text-white hover:bg-white/10"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Regenerate All
              </Button>
            )}
            <p className="text-white/30 text-xs text-center mt-3 leading-relaxed">
              5 scenes · AI video + voiceover<br />
              ~60s generation time
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}