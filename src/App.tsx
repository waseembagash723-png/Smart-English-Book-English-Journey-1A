import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { BookOpen, Headphones, MessageSquare, Printer, ShieldCheck } from 'lucide-react';
import type {
  AppView,
  Lang,
  QuizResult,
  SpeakingLog,
  UnitProgress,
  UserProfile,
  VocabMastery,
} from './types';
import { JOURNEY_1A } from './data/journey1A';
import { getEffectiveAudioAsset } from './data/journey1AAudioRegistry';
import {
  auth,
  ensureUserDocs,
  fetchUserProgress,
  isAdminUser,
  logQrScan,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import { stopAllAudio } from './lib/audio';
import { ErrorBoundary } from './components/ErrorBoundary';
import TopHeader from './components/TopHeader';
import JourneyBookView from './components/JourneyBookView';
import AudioActivityPlayerView from './components/AudioActivityPlayerView';
import AudioRegistryView from './components/AudioRegistryView';
import KanariDashboardView from './components/KanariDashboardView';
import KanariAdminView from './components/KanariAdminView';
import AiTutorPanel from './components/AiTutorPanel';
import OfflineIndicator from './components/OfflineIndicator';

const LOCAL_KEY = 'english_journey_1a_state_v1';

interface LocalState {
  progressMap: Record<string, UnitProgress>;
  quizResults: QuizResult[];
  vocabMastery: Record<string, VocabMastery>;
  speakingLogs: SpeakingLog[];
}

function loadLocal(): LocalState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return { progressMap: {}, quizResults: [], vocabMastery: {}, speakingLogs: [] };
    return JSON.parse(raw) as LocalState;
  } catch {
    return { progressMap: {}, quizResults: [], vocabMastery: {}, speakingLogs: [] };
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  // Single-book mode: ONLY English Journey — Student Book 1A (A1)
  const [view, setView] = useState<AppView>('journey');
  const [journeyUnitNumber, setJourneyUnitNumber] = useState<number | undefined>(undefined);
  const [journeyAutoPrint, setJourneyAutoPrint] = useState<boolean>(false);
  const [activeAudioSlug, setActiveAudioSlug] = useState<string>('ej1a-u01-conv-01');

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const initialLocal = loadLocal();
  const [progressMap, setProgressMap] = useState<Record<string, UnitProgress>>(
    initialLocal.progressMap
  );
  const [quizResults, setQuizResults] = useState<QuizResult[]>(initialLocal.quizResults);
  const [vocabMastery, setVocabMastery] = useState<Record<string, VocabMastery>>(
    initialLocal.vocabMastery
  );
  const [speakingLogs, setSpeakingLogs] = useState<SpeakingLog[]>(initialLocal.speakingLogs);

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState({
    title: 'English Journey 1A — Unit 1: Hello!',
    topic: 'Greetings & Introductions (A1)',
    idioms: JOURNEY_1A.units[0].vocabulary.map((v) => v.word),
    summary: JOURNEY_1A.description,
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({ progressMap, quizResults, vocabMastery, speakingLogs })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [progressMap, quizResults, vocabMastery, speakingLogs]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setIsAdmin(false);
        return;
      }
      setIsAdmin(isAdminUser(fbUser));
      try {
        const profile = await ensureUserDocs(fbUser);
        setUser(profile);
        const cloud = await fetchUserProgress(fbUser.uid);
        setProgressMap((prev) => ({ ...prev, ...cloud.progressMap }));
        if (cloud.quizResults.length > 0) setQuizResults(cloud.quizResults);
        setVocabMastery((prev) => ({ ...prev, ...cloud.vocabMastery }));
        if (cloud.speakingLogs.length > 0) setSpeakingLogs(cloud.speakingLogs);
      } catch (err) {
        console.warn('Could not sync user data:', err);
      }
    });
    return () => unsub();
  }, []);

  const navigate = useCallback((next: AppView) => {
    stopAllAudio();
    if (next === 'home' || next === 'library' || next === 'everyday' || next === 'pdf') {
      setView('journey');
    } else if (next === 'qr') {
      setView('audio-registry');
    } else {
      setView(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAudioPlayer = useCallback(
    (slug: string) => {
      stopAllAudio();
      if (user) logQrScan(slug, slug, user.uid);
      setActiveAudioSlug(slug);
      setView('audio-player');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user]
  );

  const openUnitInBook = useCallback((unitNumber: number, autoPrint = false) => {
    stopAllAudio();
    setJourneyUnitNumber(unitNumber);
    setJourneyAutoPrint(autoPrint);
    setView('journey');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resolveQrSlug = useCallback(
    (rawSlug: string) => {
      let slug = rawSlug.trim();
      try {
        slug = decodeURIComponent(slug);
      } catch {
        // Keep raw trimmed slug if malformed percent-encoding is scanned
      }
      if (getEffectiveAudioAsset(slug)) {
        openAudioPlayer(slug);
        return;
      }
      // Support legacy unit-level slug ej-1a-u1..u12
      const unitMatch = slug.match(/^ej-1a-u(\d+)$/i);
      if (unitMatch) {
        openUnitInBook(Number(unitMatch[1]));
        return;
      }
      setView('audio-registry');
    },
    [openAudioPlayer, openUnitInBook]
  );

  useEffect(() => {
    const match = window.location.pathname.match(/^\/q\/([^/]+)/);
    if (match?.[1]) {
      resolveQrSlug(match[1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAr = lang === 'ar';

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#EAEEF5] text-[#071A38]">
        <TopHeader
          view={view}
          lang={lang}
          user={user}
          isAdmin={isAdmin}
          onNavigate={navigate}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
          onSignIn={() => signInWithGoogle().catch(() => {})}
          onSignOut={() => signOutUser().catch(() => {})}
        />

        <main className="flex-1">
          {view === 'journey' && (
            <JourneyBookView
              book={JOURNEY_1A}
              lang={lang}
              initialUnitNumber={journeyUnitNumber}
              autoPrint={journeyAutoPrint}
              singleBookMode
              onBackToLibrary={() => navigate('audio-registry')}
              onOpenAudioPlayer={openAudioPlayer}
              onOpenAudioRegistry={() => navigate('audio-registry')}
              onOpenTutor={(ctx) => {
                setTutorContext(ctx);
                setTutorOpen(true);
              }}
            />
          )}

          {view === 'audio-player' && (
            <AudioActivityPlayerView
              slug={activeAudioSlug}
              lang={lang}
              onOpenUnitInBook={(u) => openUnitInBook(u)}
              onSelectSlug={openAudioPlayer}
              onOpenRegistry={() => navigate('audio-registry')}
            />
          )}

          {view === 'audio-registry' && (
            <AudioRegistryView
              lang={lang}
              onOpenAudioPlayer={openAudioPlayer}
              onOpenUnitInBook={(u) => openUnitInBook(u)}
            />
          )}

          {view === 'dashboard' && (
            <KanariDashboardView
              lang={lang}
              user={user}
              progressMap={progressMap}
              quizResults={quizResults}
              vocabMastery={vocabMastery}
              speakingLogs={speakingLogs}
              onSignIn={() => signInWithGoogle().catch(() => {})}
              onOpenTopic={() => openUnitInBook(1)}
              onOpenQuiz={() => openUnitInBook(1)}
              onOpenExam={() => openUnitInBook(12)}
            />
          )}

          {view === 'admin' && (
            <KanariAdminView
              lang={lang}
              adminUid={user?.uid || ''}
              isAdmin={isAdmin}
              qrLinks={[]}
              onQrUpdated={() => {}}
            />
          )}
        </main>

        {/* Clean Single-Book Footer */}
        <footer className="no-print bg-[#071A38] text-white border-t border-[#C89B2B]/80 mt-auto">
          <div className="h-[3px] w-full grid grid-cols-4">
            <div className="bg-[#1D4ED8]" />
            <div className="bg-[#0F766E]" />
            <div className="bg-[#6D28D9]" />
            <div className="bg-[#9F1239]" />
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-[#ECD078] font-editorial font-bold text-base">
                <BookOpen className="w-4 h-4" />
                <span>English Journey — Student Book 1A (CEFR A1)</span>
              </div>
              <p className="text-xs text-slate-300">
                {isAr
                  ? '12 وحدة كاملة · 72 رمز QR صوتي فردي · نسخة PDF جاهزة للطباعة · © Kanari Design'
                  : '12 Complete Units · 72 Unique Audio QR Codes · Standalone Printable A4 PDF · © Kanari Design'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-200">
              <button
                type="button"
                onClick={() => openUnitInBook(1)}
                className="hover:text-[#ECD078] cursor-pointer"
              >
                {isAr ? 'كتاب 1A' : 'Book 1A'}
              </button>
              <button
                type="button"
                onClick={() => navigate('audio-registry')}
                className="inline-flex items-center gap-1.5 hover:text-[#ECD078] cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                {isAr ? 'قاعدة 72 باركود' : '72 QR Audio DB'}
              </button>
              <button
                type="button"
                onClick={() => openUnitInBook(1, true)}
                className="inline-flex items-center gap-1.5 hover:text-[#ECD078] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {isAr ? 'طباعة PDF' : 'Print PDF'}
              </button>
              <button
                type="button"
                onClick={() => setTutorOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#ECD078] cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {isAr ? 'المعلم الذكي' : 'AI Tutor'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex items-center gap-1.5 text-[#ECD078] font-semibold hover:underline cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </button>
              )}
            </div>
          </div>
        </footer>

        <AiTutorPanel
          open={tutorOpen}
          lang={lang}
          context={tutorContext}
          onClose={() => setTutorOpen(false)}
        />
        <OfflineIndicator lang={lang} />
      </div>
    </ErrorBoundary>
  );
}
