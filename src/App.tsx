import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  Send, 
  ChevronRight, 
  ShieldCheck, 
  Cat, 
  ArrowLeft, 
  Download, 
  Share2, 
  Info,
  Activity,
  Brain,
  MessageSquare,
  Lock,
  Heart,
  Sparkles,
  Menu,
  X,
  CheckCircle2,
  User,
  Home,
  Plus,
  ArrowRight,
  AlertCircle,
  Zap,
  Book
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { cn } from './lib/utils';
import { Message, AssessmentResult, ViewState, UserProfile, GrowthLog, Counselor } from './types';
import { getPsychologicalResponse, generateFinalReport } from './services/geminiService';

// --- Constants & Mock Data ---

const MOCK_COUNSELORS: Counselor[] = [
  {
    id: 'c1',
    name: '林悦',
    title: '资深心理咨询师',
    specialty: ['情绪管理', '亲密关系', 'ISTDP'],
    avatar: 'https://picsum.photos/seed/counselor1/200/200',
    bio: '拥有10年临床经验，擅长通过动力学视角探索潜意识冲突。'
  },
  {
    id: 'c2',
    name: '张明',
    title: '临床心理学博士',
    specialty: ['抑郁焦虑', '职场压力', 'CBT'],
    avatar: 'https://picsum.photos/seed/counselor2/200/200',
    bio: '专注于认知行为疗法，帮助来访者重构思维模式，提升心理韧性。'
  }
];

const MOCK_HISTORY: AssessmentResult[] = [
  {
    phq8Score: 12,
    phq8Dimensions: [],
    defenses: [],
    defenseSummary: '',
    anxietyFluctuation: [],
    suggestions: [],
    timestamp: Date.now() - 86400000 * 30, // 30 days ago
  },
  {
    phq8Score: 15,
    phq8Dimensions: [],
    defenses: [],
    defenseSummary: '',
    anxietyFluctuation: [],
    suggestions: [],
    timestamp: Date.now() - 86400000 * 20,
  },
  {
    phq8Score: 10,
    phq8Dimensions: [],
    defenses: [],
    defenseSummary: '',
    anxietyFluctuation: [],
    suggestions: [],
    timestamp: Date.now() - 86400000 * 10,
  },
  {
    phq8Score: 8,
    phq8Dimensions: [],
    defenses: [],
    defenseSummary: '',
    anxietyFluctuation: [],
    suggestions: [],
    timestamp: Date.now() - 86400000 * 2,
  }
];

// --- Sub-components ---

interface FeatureCardProps {
  icon: any;
  title: string;
  desc: string;
  color: string;
  large?: boolean;
}

const FeatureCard = ({ icon: Icon, title, desc, color, large }: FeatureCardProps) => (
  <motion.div 
    whileHover={{ y: -12, scale: 1.02 }}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className={cn(
      "glass-card p-10 rounded-[3rem] glass-card-hover group relative overflow-hidden flex flex-col intelligent-glow",
      large ? "min-h-[380px]" : "min-h-[340px]"
    )}
  >
    <div className={cn(
      "absolute top-0 right-0 w-48 h-48 opacity-[0.06] rounded-bl-[6rem] transition-all duration-1000 group-hover:scale-125 group-hover:rotate-12",
      color
    )} />
    
    <div className={cn(
      "w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl transition-all duration-700 group-hover:rotate-12 group-hover:scale-110",
      color
    )}>
      <Icon size={28} />
    </div>
    
    <div className="space-y-4 flex-1 relative z-10">
      <h3 className="text-2xl font-display font-bold text-slate-800 tracking-tight leading-tight group-hover:text-ocean-blue transition-colors">{title}</h3>
      <p className="text-slate-500 font-medium leading-relaxed text-base text-balance group-hover:text-slate-600 transition-colors">{desc}</p>
    </div>
    
    <div className="pt-8 flex items-center text-[9px] font-black text-ocean-blue/60 uppercase tracking-[0.4em] group-hover:text-ocean-blue transition-all">
      Explore Technology <ArrowRight size={12} className="ml-3 group-hover:translate-x-3 transition-transform duration-500" />
    </div>
  </motion.div>
);

const PHQProgress = ({ progress }: { progress: number }) => (
  <div className="flex flex-col items-center space-y-3">
    <div className="text-[10px] font-bold text-ocean-blue/30 uppercase tracking-[0.3em]">Assessment Depth</div>
    <div className="flex space-x-1.5">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div 
          key={i} 
          initial={false}
          animate={{ 
            height: i < progress ? 32 : 8,
            backgroundColor: i < progress ? "#7B92FF" : "rgba(123, 146, 255, 0.08)"
          }}
          className={cn(
            "w-2 rounded-full transition-all duration-500",
            i < progress && "shadow-[0_0_15px_rgba(123,146,255,0.5)]"
          )} 
        />
      ))}
    </div>
  </div>
);

const Waveform = ({ isRecording }: { isRecording: boolean }) => (
  <div className="flex items-center justify-center space-x-1.5 h-12">
    {Array.from({ length: 16 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ 
            height: isRecording ? [10, 40, 15, 48, 10] : 10,
            opacity: isRecording ? [0.4, 1, 0.6, 1, 0.4] : 0.2
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 0.8, 
            delay: i * 0.04,
            ease: "easeInOut"
          }}
          className="w-1.5 bg-ocean-blue rounded-full"
        />
    ))}
  </div>
);

const ReferralSection = ({ score, onBook }: { score: number, onBook: (c: Counselor) => void }) => {
  const getLevel = () => {
    if (score <= 9) return { label: '低风险', color: 'bg-ocean-blue', advice: '建议使用自助工具进行日常维护。', type: 'self', icon: ShieldCheck };
    if (score <= 14) return { label: '中度风险', color: 'bg-ocean-light', advice: '建议预约在线心理咨询，进行深度探索。', type: 'online', icon: MessageSquare };
    return { label: '高风险', color: 'bg-coral-pink', advice: '建议前往专业医疗机构进行临床诊断。', type: 'clinical', icon: AlertCircle };
  };

  const level = getLevel();

  return (
    <div className="md:col-span-12 glass-card rounded-[4rem] p-12 space-y-10 overflow-hidden relative shadow-2xl">
      <div className={cn("absolute top-0 left-0 w-full h-3", level.color)} />
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
        <div className="space-y-6 max-w-2xl">
          <div className="flex items-center space-x-5">
            <div className={cn("w-14 h-14 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl", level.color)}>
              <level.icon size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-display font-bold text-slate-800 tracking-tight">分级诊疗建议</h3>
              <p className="text-[10px] text-ocean-blue/60 uppercase tracking-[0.4em] font-black">Graded Treatment Bridge</p>
            </div>
          </div>
          <p className="text-lg text-slate-600 leading-relaxed font-medium">
            根据您的评估结果（<span className="font-black text-ocean-blue">{score}分</span>），系统判定为 
            <span className={cn("font-black px-3 py-1 rounded-xl text-white mx-2 shadow-lg inline-block", level.color)}>{level.label}</span>。
            <span className="block mt-2 opacity-80">{level.advice}</span>
          </p>
        </div>

        {level.type === 'clinical' ? (
          <div className="flex-1 max-w-md bg-coral-pink/5 p-8 rounded-[3rem] border border-coral-pink/10 space-y-6 shadow-inner">
            <div className="flex items-center text-coral-pink font-black text-xs uppercase tracking-widest">
              <Activity size={18} className="mr-3" /> 附近专业医疗机构
            </div>
            <div className="space-y-4">
              {[
                { name: '市中心心理卫生中心', dist: '2.4km' },
                { name: '大学附属精神科医院', dist: '5.1km' }
              ].map((h, i) => (
                <div key={i} className="flex items-center justify-between p-5 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 group hover:scale-105 transition-all duration-500">
                  <div className="text-sm font-bold text-slate-800">{h.name}</div>
                  <div className="text-[10px] font-black text-ocean-blue/30 uppercase tracking-widest">{h.dist}</div>
                </div>
              ))}
            </div>
            <button className="w-full py-5 bg-coral-pink text-white rounded-[1.5rem] text-sm font-black uppercase tracking-widest shadow-xl shadow-coral-pink/20 hover:scale-105 transition-all duration-500">
              查看地图导航
            </button>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {MOCK_COUNSELORS.map((c, i) => (
              <motion.div 
                key={c.id} 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
                className="p-6 bg-white/50 backdrop-blur-sm rounded-[2.5rem] border border-ocean-blue/5 flex items-center space-x-5 group hover:bg-white hover:shadow-2xl transition-all duration-700 cursor-pointer"
                onClick={() => onBook(c)}
              >
                <div className="relative">
                  <img src={c.avatar} alt={c.name} className="w-16 h-16 rounded-2xl object-cover shadow-lg group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-ocean-blue border-2 border-white rounded-full shadow-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-black text-slate-800 tracking-tight">{c.name}</div>
                  <div className="text-[10px] font-bold text-ocean-blue/40 truncate uppercase tracking-widest">{c.title}</div>
                  <div className="mt-2 flex items-center text-[10px] font-black text-ocean-blue uppercase tracking-widest">
                    立即预约 <ArrowRight size={10} className="ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<ViewState>('entry');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [phqProgress, setPhqProgress] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [report, setReport] = useState<AssessmentResult | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCrisis, setIsCrisis] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePos({ x, y });
      document.documentElement.style.setProperty('--mouse-x', `${x}%`);
      document.documentElement.style.setProperty('--mouse-y', `${y}%`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [userProfile, setUserProfile] = useState<UserProfile>({
    history: MOCK_HISTORY,
    logs: [
      { id: 'l1', date: '2026-03-20', mood: '焦虑', note: '最近工作压力很大，总是担心任务完不成。' },
      { id: 'l2', date: '2026-03-25', mood: '平静', note: '今天去公园散了步，感觉心情舒畅了很多。' }
    ],
    multiDimScores: {
      depression: 8,
      anxiety: 12,
      stress: 15
    }
  });

  const [newLog, setNewLog] = useState({ mood: '平静', note: '' });
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);
  const [logFilter, setLogFilter] = useState<string>('全部');
  const [showBookingModal, setShowBookingModal] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleStart = () => {
    setShowConsent(true);
  };

  const confirmConsent = () => {
    setShowConsent(false);
    setView('room');
    const initialMsg: Message = {
      id: '1',
      role: 'ai',
      content: '你好。我是你的心灵向导。在这里，你可以安全地表达任何感受。我们今天聊聊你的近况好吗？',
      timestamp: Date.now(),
    };
    setMessages([initialMsg]);
  };

  const checkCrisis = (text: string) => {
    const crisisKeywords = ['自杀', '不想活', '伤害自己', '死', '结束生命', '跳楼', '割腕'];
    return crisisKeywords.some(k => text.includes(k));
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    if (checkCrisis(text)) {
      setIsCrisis(true);
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    if (phqProgress < 8) setPhqProgress(prev => prev + 1);

    try {
      const history = messages.concat(userMsg).map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const aiResponse = await getPsychologicalResponse(history);
      const isISTDP = aiResponse.includes('[ISTDP]');
      const cleanContent = aiResponse.replace('[ISTDP]', '').trim();

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: cleanContent,
        isISTDP,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const startRecording = () => setIsRecording(true);
  const stopRecording = () => {
    setIsRecording(false);
    handleSend("我最近感觉压力很大，总是失眠。");
  };

  const handleFinish = async () => {
    setIsTyping(true);
    const historyText = messages.map(m => `${m.role}: ${m.content}`).join('\n');
    const reportData = await generateFinalReport(historyText);
    
    const fluctuation = Array.from({ length: 12 }, (_, i) => ({
      time: `${i}:00`,
      value: Math.floor(Math.random() * 40) + 20,
    }));

    const finalReport: AssessmentResult = {
      ...reportData,
      anxietyFluctuation: fluctuation,
      timestamp: Date.now()
    };

    setReport(finalReport);
    setUserProfile(prev => ({
      ...prev,
      history: [...prev.history, finalReport]
    }));
    setView('report');
    setIsTyping(false);
  };

  const handleAddLog = () => {
    if (!newLog.note.trim()) return;
    const log: GrowthLog = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      mood: newLog.mood,
      note: newLog.note
    };
    setUserProfile(prev => ({
      ...prev,
      logs: [log, ...prev.logs]
    }));
    setNewLog({ mood: '平静', note: '' });
    setShowLogModal(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setShowLogin(false);
  };

  // --- Views ---

  if (view === 'entry') {
    return (
      <div className="min-h-screen flex flex-col atmosphere-bg overflow-x-hidden">
        {/* Navigation */}
        <nav className="h-20 flex items-center justify-between px-8 md:px-16 z-50 fixed top-0 left-0 right-0 bg-white/5 backdrop-blur-xl border-b border-white/10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-ocean-blue to-ocean-light rounded-xl flex items-center justify-center text-white shadow-2xl shadow-ocean-blue/30 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
              <Cat size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-display font-black tracking-tighter text-slate-800 leading-none">SoulEcho</span>
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-ocean-blue/60 mt-1">Acoustic Sanctuary</span>
            </div>
          </motion.div>
          
          <div className="hidden md:flex items-center space-x-10 text-[10px] font-black uppercase tracking-[0.2em] text-ocean-blue/40">
            <button onClick={() => setView('archive')} className="hover:text-ocean-blue transition-all relative group py-2">
              健康档案
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1 bg-sunset-orange rounded-full transition-all group-hover:w-full" />
            </button>
            <button onClick={() => setShowPrinciples(true)} className="hover:text-ocean-blue transition-all relative group py-2">
              科学原理
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1 bg-sunset-orange rounded-full transition-all group-hover:w-full" />
            </button>
            <button onClick={() => setShowPrivacy(true)} className="hover:text-ocean-blue transition-all relative group py-2">
              隐私安全
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1 bg-sunset-orange rounded-full transition-all group-hover:w-full" />
            </button>
            
            {isLoggedIn ? (
              <div className="flex items-center space-x-8">
                <div className="flex items-center space-x-4 bg-white/40 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/60 shadow-sm group hover:bg-white/60 transition-all cursor-pointer">
                  <div className="w-8 h-8 bg-gradient-to-tr from-ocean-blue to-ocean-light rounded-xl flex items-center justify-center text-xs text-white shadow-lg group-hover:rotate-12 transition-transform">
                    <User size={16} />
                  </div>
                  <span className="text-ocean-blue font-black tracking-tight normal-case text-sm">SoulEcho 用户</span>
                </div>
                <button onClick={() => setIsLoggedIn(false)} className="text-[10px] text-red-400 hover:text-red-600 font-black transition-colors">LOGOUT</button>
              </div>
            ) : (
              <button 
                onClick={() => setShowLogin(true)} 
                className="px-10 py-3.5 bg-ocean-blue text-white rounded-2xl font-black text-[10px] tracking-[0.3em] hover:shadow-2xl hover:shadow-ocean-blue/30 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                SIGN IN
              </button>
            )}
          </div>
          
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-4 bg-white/50 backdrop-blur-md rounded-[1.5rem] text-ocean-blue shadow-lg border border-white/80">
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center pt-32 pb-32 px-6 relative">
          {/* Advanced Decorative Elements */}
          <div className="absolute top-20 left-[-10%] w-[30rem] h-[30rem] bg-ocean-blue/10 rounded-full blur-[140px] animate-pulse" />
          <div className="absolute bottom-40 right-[-10%] w-[40rem] h-[40rem] bg-ocean-light/10 rounded-full blur-[160px] animate-pulse" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-amber-warm/10 rounded-full blur-[180px]" />

          <div className="max-w-5xl w-full text-center space-y-12 relative z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative inline-block"
            >
              <div className="w-40 h-40 md:w-52 md:h-52 bg-white/40 backdrop-blur-3xl rounded-[3.5rem] flex items-center justify-center shadow-[0_60px_120px_-30px_rgba(123,146,255,0.2)] border border-white/60 animate-float relative overflow-hidden group intelligent-glow">
                <div className="absolute inset-0 bg-gradient-to-tr from-ocean-blue/10 via-transparent to-amber-warm/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <Cat size={100} className="text-ocean-blue opacity-90 relative z-10 drop-shadow-xl group-hover:scale-110 transition-transform duration-700" />
                
                {/* Intelligent Scanning Effect */}
                <motion.div 
                  animate={{ y: [-100, 300] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-ocean-blue/40 to-transparent z-20"
                />
                
                {/* Floating Particles */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      y: [0, -100, 0],
                      x: [0, Math.random() * 40 - 20, 0],
                      opacity: [0, 0.5, 0]
                    }}
                    transition={{ 
                      duration: 5 + Math.random() * 5, 
                      repeat: Infinity,
                      delay: i * 0.8
                    }}
                    className="absolute w-1 h-1 bg-ocean-blue/20 rounded-full"
                    style={{ 
                      left: `${20 + Math.random() * 60}%`,
                      top: `${20 + Math.random() * 60}%`
                    }}
                  />
                ))}
              </div>
              <motion.div 
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 10, -10, 0],
                  y: [0, -5, 0]
                }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                className="absolute -top-6 -right-6 bg-white p-6 rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(123,146,255,0.2)] border border-white/80"
              >
                <Heart size={32} className="text-coral-pink fill-coral-pink" />
              </motion.div>
            </motion.div>

            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="inline-flex items-center space-x-3 px-6 py-2.5 bg-white/40 backdrop-blur-md rounded-full border border-white/60 shadow-sm"
              >
                <div className="w-2 h-2 bg-ocean-blue rounded-full animate-pulse shadow-[0_0_10px_rgba(123,146,255,0.5)]" />
                <span className="text-[10px] font-black text-ocean-blue/60 uppercase tracking-[0.4em]">Next-Gen Psychological AI Sanctuary</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-5xl md:text-7xl font-display font-bold tracking-tighter leading-[0.9] text-slate-800 text-balance"
              >
                听见内心的<br />
                <span className="italic warm-gradient-text font-serif font-normal px-4">深处回响</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed text-balance"
              >
                SoulEcho 不仅仅是对话，它是您的数字避风港。结合 <span className="text-ocean-blue font-black underline decoration-ocean-blue/30 underline-offset-8">ISTDP</span> 深度动力学引导与 <span className="text-ocean-blue font-black underline decoration-ocean-light/30 underline-offset-8">PHQ-8</span> 临床标准，为您构建全方位的沉浸式评估体验。
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center gap-8"
            >
              <motion.button 
                onClick={handleStart} 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left - rect.width / 2;
                  const y = e.clientY - rect.top - rect.height / 2;
                  e.currentTarget.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px) scale(1.05)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = `translate(0px, 0px) scale(1)`;
                }}
                className="btn-primary flex items-center group text-lg px-12 py-6 shadow-2xl shadow-ocean-blue/30 intelligent-glow transition-transform duration-200 ease-out"
              >
                开启心灵之旅
                <div className="ml-4 p-2 bg-white/20 rounded-xl group-hover:rotate-12 transition-transform duration-500">
                  <Sparkles size={20} />
                </div>
              </motion.button>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setView('archive')}
                  className="group flex flex-col items-center space-y-2"
                >
                  <div className="w-14 h-14 rounded-[1.2rem] bg-white/50 backdrop-blur-md border border-white/80 flex items-center justify-center text-ocean-blue group-hover:bg-ocean-blue group-hover:text-white transition-all duration-700 shadow-lg group-hover:shadow-ocean-blue/10">
                    <Activity size={20} />
                  </div>
                  <span className="text-[9px] font-black text-ocean-blue/60 uppercase tracking-[0.3em]">健康档案</span>
                </button>
                
                <button 
                  onClick={() => setShowConsent(true)}
                  className="group flex flex-col items-center space-y-2"
                >
                  <div className="w-14 h-14 rounded-[1.2rem] bg-white/50 backdrop-blur-md border border-white/80 flex items-center justify-center text-ocean-blue group-hover:bg-ocean-blue group-hover:text-white transition-all duration-700 shadow-lg group-hover:shadow-ocean-blue/10">
                    <ShieldCheck size={20} />
                  </div>
                  <span className="text-[9px] font-black text-ocean-blue/60 uppercase tracking-[0.3em]">隐私承诺</span>
                </button>
              </div>
            </motion.div>
          </div>

          {/* Bento Feature Grid */}
          <div className="max-w-5xl w-full mt-32 modern-grid">
            <div className="col-span-12 md:col-span-8">
              <FeatureCard 
                icon={Activity} 
                title="多模态情感计算" 
                desc="实时捕捉语音中的微小波动、语速变化与文本深层语义，为您构建动态、立体的心理画像。" 
                color="bg-ocean-blue"
                large
              />
            </div>
            <div className="col-span-12 md:col-span-4">
              <FeatureCard 
                icon={Brain} 
                title="ISTDP 深度引导" 
                desc="识别潜意识防御，引导您直面核心情感。" 
                color="bg-sunset-orange"
              />
            </div>
            <div className="col-span-12 md:col-span-4">
              <FeatureCard 
                icon={Lock} 
                title="端到端隐私" 
                desc="您的隐私是我们的底线。所有对话均经过高强度加密处理。" 
                color="bg-coral-pink"
              />
            </div>
            <div className="col-span-12 md:col-span-8">
              <FeatureCard 
                icon={Sparkles} 
                title="沉浸式疗愈体验" 
                desc="结合环境音效与动态视觉，营造一个绝对安全、宁静的对话空间，让您的心灵得到真正的放松与释放。" 
                color="bg-ocean-light"
                large
              />
            </div>
          </div>

          {/* Process Section */}
          <div className="max-w-5xl w-full mt-32 space-y-20">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center space-x-3 text-[10px] font-black text-ocean-blue uppercase tracking-[0.4em]">
                <div className="w-6 h-px bg-ocean-blue/30" />
                <span>How it Works</span>
                <div className="w-6 h-px bg-ocean-blue/30" />
              </div>
              <h2 className="text-4xl md:text-6xl font-display font-bold tracking-tighter text-slate-800">
                四步开启<span className="italic font-serif font-normal warm-gradient-text">重塑之旅</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: '01', title: '建立连接', desc: '进入沉浸式对话空间，建立初步信任。', icon: MessageSquare },
                { step: '02', title: '情感探索', desc: '在 ISTDP 引导下识别防御，触碰核心。', icon: Brain },
                { step: '03', title: '多维评估', desc: '系统实时分析多模态数据，生成画像。', icon: Activity },
                { step: '04', title: '成长建议', desc: '获取专业分级建议，开启后续支持。', icon: Zap }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="space-y-5 group"
                >
                  <div className="relative">
                    <div className="text-6xl font-display font-black text-ocean-blue/5 absolute -top-8 -left-3 group-hover:text-ocean-blue/10 transition-colors duration-700">{item.step}</div>
                    <div className="w-14 h-14 rounded-2xl bg-white shadow-lg flex items-center justify-center text-ocean-blue group-hover:bg-ocean-blue group-hover:text-white transition-all duration-700 relative z-10">
                      <item.icon size={24} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-lg font-display font-bold text-ocean-blue">{item.title}</h4>
                    <p className="text-ocean-blue/50 font-medium leading-relaxed text-xs">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Trust Section */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-32 text-center space-y-10"
          >
            <div className="flex items-center justify-center space-x-6 opacity-20">
              <div className="h-px w-20 bg-ocean-blue" />
              <span className="text-[9px] font-black uppercase tracking-[0.5em]">Scientific Foundation</span>
              <div className="h-px w-20 bg-ocean-blue" />
            </div>
            
            <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-30 grayscale hover:grayscale-0 transition-all duration-1000">
              <div className="flex items-center space-x-3">
                <Brain size={28} />
                <span className="text-lg font-display font-bold">ISTDP Protocol</span>
              </div>
              <div className="flex items-center space-x-3">
                <Activity size={28} />
                <span className="text-lg font-display font-bold">PHQ-8 Standard</span>
              </div>
              <div className="flex items-center space-x-3">
                <ShieldCheck size={28} />
                <span className="text-lg font-display font-bold">HIPAA Compliant</span>
              </div>
            </div>
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="py-12 px-8 border-t border-ocean-blue/5 text-center space-y-4">
          <div className="flex items-center justify-center space-x-6 text-sm text-ocean-blue/40">
            <button onClick={() => setShowPrivacy(true)} className="hover:text-ocean-blue">服务条款</button>
            <button onClick={() => setShowPrivacy(true)} className="hover:text-ocean-blue">隐私政策</button>
            <a href="mailto:support@soulecho.ai" className="hover:text-ocean-blue">联系我们</a>
          </div>
          <p className="text-xs text-ocean-blue/20">© 2026 SoulEcho Psychological Assessment System. All rights reserved.</p>
        </footer>

        {/* Scientific Principles Modal */}
        <AnimatePresence>
          {showPrinciples && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPrinciples(false)}
                className="absolute inset-0 bg-ocean-blue/20 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden relative z-10"
              >
                <div className="p-8 md:p-12 space-y-8 max-h-[80vh] overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-serif font-light">科学原理与评估模型</h2>
                      <p className="text-[10px] text-ocean-blue/30 uppercase tracking-widest font-bold mt-1">Scientific Principles & Models</p>
                    </div>
                    <button onClick={() => setShowPrinciples(false)} className="p-2 hover:bg-ocean-blue/5 rounded-full transition-colors">
                      <X size={24} className="text-ocean-blue/40" />
                    </button>
                  </div>

                  <div className="space-y-8 text-ocean-blue/70 leading-relaxed">
                    <section className="space-y-4">
                      <div className="flex items-center space-x-3 text-ocean-blue">
                        <Brain size={20} className="text-sunset-orange" />
                        <h3 className="font-bold">ISTDP 心理动力学模型</h3>
                      </div>
                      <p className="text-sm">
                        SoulEcho 采用<b>初始短期动力心理治疗 (ISTDP)</b> 的核心理念。该模型专注于识别个体的“防御机制”，这些机制通常是为了逃避痛苦的情感而自动产生的。通过温和的引导，系统帮助用户识别并穿透这些防御，直面核心情感，从而实现深层的心理洞察。
                      </p>
                    </section>

                    <section className="space-y-4">
                      <div className="flex items-center space-x-3 text-ocean-blue">
                        <Activity size={20} className="text-ocean-blue" />
                        <h3 className="font-bold">PHQ-8 临床评估量表</h3>
                      </div>
                      <p className="text-sm">
                        我们的量表评估基于 <b>PHQ-8 (Patient Health Questionnaire-8)</b>。这是临床上广泛使用的抑郁筛查工具，具有极高的信效度。系统通过对话内容自动提取相关维度，包括：心境状态、睡眠质量、精力水平、食欲变化、自我评价、专注力、行动迟缓及兴趣缺失。
                      </p>
                    </section>

                    <section className="space-y-4">
                      <div className="flex items-center space-x-3 text-ocean-blue">
                        <Cat size={20} className="text-coral-pink" />
                        <h3 className="font-bold">多模态情感计算</h3>
                      </div>
                      <p className="text-sm">
                        系统不仅分析文本，还通过语音特征提取（语速、音调、能量波动）来捕捉用户潜意识中的情绪信号。这种多维度的分析能够更准确地识别出用户在言语表达与真实情感之间的“不一致性”，从而提供更精准的评估。
                      </p>
                    </section>
                  </div>

                  <button 
                    onClick={() => setShowPrinciples(false)}
                    className="w-full py-4 bg-ocean-blue text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-ocean-blue/20 transition-all"
                  >
                    我了解了
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Privacy & Security Modal */}
        <AnimatePresence>
          {showPrivacy && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPrivacy(false)}
                className="absolute inset-0 bg-ocean-blue/20 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden relative z-10"
              >
                <div className="p-8 md:p-12 space-y-8 max-h-[80vh] overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-serif font-light">隐私安全与数据保护</h2>
                      <p className="text-[10px] text-ocean-blue/30 uppercase tracking-widest font-bold mt-1">Privacy & Data Protection</p>
                    </div>
                    <button onClick={() => setShowPrivacy(false)} className="p-2 hover:bg-ocean-blue/5 rounded-full transition-colors">
                      <X size={24} className="text-ocean-blue/40" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-ocean-blue/5 rounded-3xl space-y-3">
                      <Lock className="text-ocean-blue" size={24} />
                      <h4 className="font-bold text-ocean-blue">端到端加密</h4>
                      <p className="text-xs text-ocean-blue/60 leading-relaxed">您的所有对话数据在传输和存储过程中均经过高级加密标准 (AES-256) 处理，确保只有您本人可以访问。</p>
                    </div>
                    <div className="p-6 bg-coral-pink/5 rounded-3xl space-y-3">
                      <ShieldCheck className="text-coral-pink" size={24} />
                      <h4 className="font-bold text-coral-pink">匿名化处理</h4>
                      <p className="text-xs text-coral-pink/60 leading-relaxed">评估过程中产生的所有数据均与您的真实身份脱钩，我们使用随机生成的标识符来保护您的个人信息。</p>
                    </div>
                    <div className="p-6 bg-sunset-orange/5 rounded-3xl space-y-3">
                      <Activity className="text-sunset-orange" size={24} />
                      <h4 className="font-bold text-sunset-orange">数据用途限制</h4>
                      <p className="text-xs text-sunset-orange/60 leading-relaxed">您的数据仅用于生成心理评估报告和提供个性化建议，绝不会用于任何商业广告或第三方共享。</p>
                    </div>
                    <div className="p-6 bg-green-50 rounded-3xl space-y-3">
                      <Cat className="text-green-600" size={24} />
                      <h4 className="font-bold text-green-600">随时删除权</h4>
                      <p className="text-xs text-green-600/60 leading-relaxed">您拥有对个人数据的绝对控制权，可以随时在“个人档案”中申请永久删除所有历史记录。</p>
                    </div>
                  </div>

                  <div className="p-6 border border-ocean-blue/10 rounded-3xl bg-white">
                    <p className="text-sm text-ocean-blue/70 italic">
                      "我们深知心理健康数据的敏感性。SoulEcho 的核心价值观之一就是建立一个绝对安全的避风港，让每一位用户都能毫无顾虑地表达自我。"
                    </p>
                  </div>

                  <button 
                    onClick={() => setShowPrivacy(false)}
                    className="w-full py-4 bg-ocean-blue text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-ocean-blue/20 transition-all"
                  >
                    我信任并继续
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Login Modal */}
        <AnimatePresence>
          {showLogin && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLogin(false)}
                className="absolute inset-0 bg-ocean-blue/20 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden relative z-10"
              >
                <div className="p-8 md:p-12 space-y-8">
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-ocean-blue rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-ocean-blue/20 mb-4">
                      <Cat size={32} />
                    </div>
                    <h2 className="text-3xl font-serif font-light">欢迎回来</h2>
                    <p className="text-sm text-ocean-blue/40">登录以同步您的健康档案与成长日志</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-ocean-blue/40 ml-1">电子邮箱</label>
                      <input 
                        type="email" 
                        required
                        placeholder="your@email.com"
                        className="w-full px-5 py-4 bg-ocean-blue/5 border border-transparent rounded-2xl focus:bg-white focus:border-ocean-blue/20 outline-none transition-all text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-ocean-blue/40 ml-1">密码</label>
                      <input 
                        type="password" 
                        required
                        placeholder="••••••••"
                        className="w-full px-5 py-4 bg-ocean-blue/5 border border-transparent rounded-2xl focus:bg-white focus:border-ocean-blue/20 outline-none transition-all text-sm"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs px-1">
                      <label className="flex items-center space-x-2 text-ocean-blue/60 cursor-pointer">
                        <input type="checkbox" className="rounded border-ocean-blue/20 text-ocean-blue focus:ring-ocean-blue" />
                        <span>记住我</span>
                      </label>
                      <button type="button" className="text-ocean-blue hover:underline">忘记密码？</button>
                    </div>
                    <button 
                      type="submit"
                      className="w-full py-4 bg-ocean-blue text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-ocean-blue/20 transition-all mt-4"
                    >
                      立即登录
                    </button>
                  </form>

                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-ocean-blue/5"></div>
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold">
                      <span className="bg-white px-4 text-ocean-blue/20">或者使用</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button className="flex items-center justify-center space-x-2 py-3 border border-ocean-blue/10 rounded-2xl hover:bg-ocean-blue/5 transition-colors text-xs font-medium">
                      <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                      <span>Google</span>
                    </button>
                    <button className="flex items-center justify-center space-x-2 py-3 border border-ocean-blue/10 rounded-2xl hover:bg-ocean-blue/5 transition-colors text-xs font-medium">
                      <img src="https://github.com/favicon.ico" className="w-4 h-4" alt="GitHub" />
                      <span>GitHub</span>
                    </button>
                  </div>

                  <p className="text-center text-xs text-ocean-blue/40">
                    还没有账号？ <button className="text-ocean-blue font-bold hover:underline">立即注册</button>
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showConsent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-ocean-blue/40 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-xl w-full shadow-2xl space-y-8"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-ocean-blue/5 rounded-2xl flex items-center justify-center text-ocean-blue">
                    <ShieldCheck size={28} />
                  </div>
                  <h2 className="text-2xl font-serif font-semibold">隐私保护与知情同意</h2>
                </div>
                <div className="text-sm text-ocean-blue/60 space-y-5 max-h-80 overflow-y-auto pr-4 leading-relaxed font-light">
                  <p className="flex items-start"><CheckCircle2 size={16} className="mr-2 mt-0.5 text-ocean-light flex-shrink-0" /> <span>本系统通过 AI 技术进行初步心理评估，结果仅供参考，不作为医疗诊断依据。</span></p>
                  <p className="flex items-start"><CheckCircle2 size={16} className="mr-2 mt-0.5 text-ocean-light flex-shrink-0" /> <span>您的语音与文本数据将经过加密处理，仅用于生成评估报告，不会被用于训练公共模型。</span></p>
                  <p className="flex items-start"><CheckCircle2 size={16} className="mr-2 mt-0.5 text-ocean-light flex-shrink-0" /> <span>如果您感到严重的心理不适或有自残倾向，请立即联系专业医疗机构或危机干预热线。</span></p>
                  <p className="flex items-start"><CheckCircle2 size={16} className="mr-2 mt-0.5 text-ocean-light flex-shrink-0" /> <span>您可以随时结束对话并要求删除本次会话记录。</span></p>
                </div>
                <button
                  onClick={confirmConsent}
                  className="btn-primary w-full shadow-xl shadow-amber-warm/20"
                >
                  我已阅读并同意，开始对话
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (view === 'room') {
    return (
      <div className={cn(
        "h-screen flex transition-colors duration-1000 overflow-hidden font-sans",
        isCrisis ? "bg-red-50" : "atmosphere-bg"
      )}>
        {/* Navigation Rail */}
        <div className={cn(
          "w-28 flex flex-col items-center py-12 border-r transition-all duration-1000 relative z-50",
          isCrisis ? "border-red-200 bg-red-100/40" : "border-white/10 bg-white/5 backdrop-blur-3xl shadow-2xl"
        )}>
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-20 transition-all duration-500 shadow-2xl cursor-pointer",
              isCrisis ? "bg-red-600 shadow-red-200" : "bg-gradient-to-br from-ocean-blue to-ocean-light shadow-ocean-blue/20"
            )}
            onClick={() => setView('entry')}
          >
            <Cat size={32} />
          </motion.div>
          
          <div className="flex-1 flex flex-col items-center space-y-16">
            <PHQProgress progress={phqProgress} />
            
            <div className="flex flex-col items-center space-y-8">
              <div className="w-px h-16 bg-ocean-blue/5" />
              <motion.button 
                whileHover={{ scale: 1.1, y: -2 }} 
                className="p-4 text-ocean-blue/30 hover:text-ocean-blue hover:bg-white/50 rounded-[1.5rem] transition-all shadow-lg border border-transparent hover:border-white/80"
              >
                <Info size={24} />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1, y: -2 }} 
                className="p-4 text-ocean-blue/30 hover:text-ocean-blue hover:bg-white/50 rounded-[1.5rem] transition-all shadow-lg border border-transparent hover:border-white/80"
              >
                <ShieldCheck size={24} />
              </motion.button>
            </div>
          </div>

          <div className="mt-auto pb-8">
            <motion.button 
              whileHover={{ scale: 1.1, x: -5 }}
              onClick={() => setView('entry')} 
              className="p-5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-[2rem] transition-all flex flex-col items-center space-y-3 group"
            >
              <div className="p-3 bg-red-50 group-hover:bg-red-100 rounded-xl transition-colors">
                <ArrowLeft size={24} />
              </div>
              <span className="text-[9px] font-black uppercase tracking-[0.3em]">Exit</span>
            </motion.button>
          </div>
        </div>

        {/* Chat Interface */}
        <main className="flex-1 flex flex-col relative">
          {/* Crisis Banner */}
          <AnimatePresence>
            {isCrisis && (
              <motion.div 
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                className="absolute top-0 left-0 right-0 z-40 bg-gradient-to-r from-red-600 to-red-500 text-white py-6 px-12 flex items-center justify-between shadow-2xl"
              >
                <div className="flex items-center space-x-6">
                  <div className="p-3 bg-white/20 rounded-2xl animate-pulse">
                    <Activity size={28} />
                  </div>
                  <div>
                    <div className="text-base font-black tracking-[0.2em] uppercase">Crisis Intervention Mode</div>
                    <p className="text-xs opacity-80 font-medium">检测到危机信号：我们非常关心您的安全，系统已进入紧急干预模式</p>
                  </div>
                </div>
                <div className="flex items-center space-x-10">
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] font-black opacity-60 uppercase tracking-widest">24h Hotline</div>
                    <div className="text-lg font-black tracking-tighter">400-161-9995</div>
                  </div>
                  <button className="px-10 py-4 bg-white text-red-600 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:shadow-2xl hover:scale-105 transition-all">立即求助</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <header className={cn(
            "h-28 flex items-center justify-between px-16 border-b transition-all duration-1000 relative z-40",
            isCrisis ? "border-red-200 bg-red-50/80" : "border-white/10 bg-white/5 backdrop-blur-3xl shadow-sm"
          )}>
            <div className="flex items-center space-x-6">
              <div className="relative group cursor-pointer">
                <div className="w-16 h-16 bg-white rounded-[2rem] flex items-center justify-center shadow-2xl border border-white/50 group-hover:scale-105 group-hover:rotate-3 transition-all duration-500">
                  <Cat size={36} className={isCrisis ? "text-red-600" : "text-ocean-blue"} />
                </div>
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className={cn(
                    "absolute -bottom-1 -right-1 w-5 h-5 border-4 border-white rounded-full shadow-lg",
                    isCrisis ? "bg-red-500" : "bg-green-500"
                  )} 
                />
              </div>
              <div>
                <h2 className={cn("text-2xl font-display font-black tracking-tighter", isCrisis ? "text-red-900" : "text-ocean-blue")}>
                  {isCrisis ? "危机干预模式" : "心灵向导 SoulEcho"}
                </h2>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[10px] text-ocean-blue/40 uppercase tracking-[0.4em] font-black">AI Intelligence Active</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-10">
              <div className="hidden lg:flex items-center space-x-4 text-[10px] font-black text-ocean-blue/30 uppercase tracking-[0.4em] bg-white/40 px-6 py-3 rounded-2xl border border-white/60 shadow-sm">
                <Sparkles size={16} className="text-sunset-orange" />
                <span>ISTDP Titration Mode</span>
              </div>
              <button 
                onClick={handleFinish}
                className={cn(
                  "px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl transition-all hover:-translate-y-0.5 active:scale-95",
                  isCrisis 
                    ? "bg-red-600 text-white shadow-red-200 hover:bg-red-700" 
                    : "bg-ocean-blue text-white shadow-ocean-blue/20 hover:bg-ocean-deep"
                )}
              >
                生成报告
              </button>
            </div>
          </header>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-8 md:px-32 py-20 space-y-20 mask-fade-bottom">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center space-y-16 opacity-40">
                <div className="relative">
                  <div className="w-48 h-48 bg-white/40 backdrop-blur-3xl rounded-[5rem] flex items-center justify-center text-ocean-blue animate-float shadow-[0_60px_120px_-30px_rgba(0,45,61,0.2)] border border-white/60">
                    <Cat size={100} />
                  </div>
                  <motion.div 
                    animate={{ scale: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }}
                    transition={{ repeat: Infinity, duration: 5 }}
                    className="absolute inset-0 bg-ocean-blue/20 rounded-full blur-[80px]"
                  />
                </div>
                <div className="text-center space-y-6">
                  <h3 className="text-4xl font-display font-bold text-ocean-blue tracking-tighter">准备好开始对话了吗？</h3>
                  <p className="text-lg font-medium text-ocean-blue/40 max-w-lg mx-auto leading-relaxed">
                    您可以尝试说：“我最近感觉压力很大” 或 “我总是在逃避一些情绪”。
                  </p>
                </div>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "flex w-full",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div className={cn(
                  "max-w-[90%] md:max-w-[75%] p-12 leading-[1.9] text-xl font-medium tracking-tight",
                  msg.role === 'user' ? "chat-bubble-user" : "chat-bubble-ai",
                  msg.isISTDP && "ring-8 ring-sunset-orange/5 bg-gradient-to-br from-white via-white to-sunset-orange/[0.05]"
                )}>
                  {msg.content}
                  {msg.isISTDP && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 }}
                      className="mt-10 pt-8 border-t border-sunset-orange/10 flex items-center justify-between"
                    >
                      <div className="flex items-center text-[10px] font-black text-sunset-orange uppercase tracking-[0.4em]">
                        <Sparkles size={16} className="mr-4" />
                        ISTDP Dynamic Insight
                      </div>
                      <div className="text-[10px] text-ocean-blue/20 font-bold italic">识别防御机制中...</div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex justify-start"
              >
                <div className="chat-bubble-ai p-12 flex items-center space-x-6">
                  <div className="flex space-x-3">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        animate={{ 
                          y: [0, -15, 0], 
                          scale: [1, 1.3, 1],
                          opacity: [0.3, 1, 0.3] 
                        }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 1.2, 
                          delay: i * 0.2,
                          ease: "easeInOut"
                        }}
                        className="w-4 h-4 bg-ocean-blue/20 rounded-full shadow-sm"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-black text-ocean-blue/30 uppercase tracking-[0.5em] ml-4">Analyzing Patterns</span>
                </div>
              </motion.div>
            )}
            <div ref={chatEndRef} className="h-48" />
          </div>

          {/* Input Area */}
          <div className="px-8 md:px-20 pb-10 pt-0 relative z-40">
            <div className={cn(
              "max-w-5xl mx-auto glass-card rounded-[3rem] p-4 md:p-6 flex flex-col space-y-6 transition-all duration-1000 relative",
              isRecording ? "glow-sunset border-sunset-orange/40 scale-[1.02] bg-white/80" : "glow-ocean border-white/90"
            )}>
              {isRecording && (
                <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-lg">
                  <Waveform isRecording={isRecording} />
                </div>
              )}
              
              <div className="flex items-center space-x-6">
                <motion.button 
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onMouseLeave={stopRecording}
                  onTouchStart={startRecording}
                  onTouchEnd={stopRecording}
                  className={cn(
                    "w-16 h-16 md:w-20 md:h-20 rounded-[2rem] flex items-center justify-center transition-all duration-700 shadow-2xl relative group overflow-hidden",
                    isRecording ? "bg-sunset-orange text-white shadow-sunset-orange/40" : "bg-ocean-blue/5 text-ocean-blue hover:bg-ocean-blue/10"
                  )}
                >
                  <div className={cn(
                    "absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-700",
                    isRecording && "hidden"
                  )} />
                  <Mic size={28} className={cn("relative z-10", isRecording ? "animate-pulse" : "")} />
                </motion.button>
                
                <div className="flex-1 relative">
                  <input 
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend(inputText)}
                    placeholder={isRecording ? "正在倾听您的声音..." : "在这里倾诉您的真实感受..."}
                    className="w-full bg-transparent border-none outline-none text-xl md:text-2xl text-ocean-blue placeholder:text-ocean-blue/10 px-4 font-medium tracking-tighter"
                  />
                  {!inputText && !isRecording && (
                    <motion.div 
                      animate={{ opacity: [0.1, 0.4, 0.1], scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    >
                      <Sparkles size={20} className="text-ocean-blue/10" />
                    </motion.div>
                  )}
                </div>

                <motion.button 
                  whileHover={inputText.trim() ? { scale: 1.05, rotate: -5 } : {}}
                  whileTap={inputText.trim() ? { scale: 0.95 } : {}}
                  onClick={() => handleSend(inputText)}
                  disabled={!inputText.trim() || isTyping}
                  className={cn(
                    "w-16 h-16 md:w-20 md:h-20 rounded-[2rem] flex items-center justify-center transition-all duration-700 shadow-2xl relative group overflow-hidden",
                    inputText.trim() ? "bg-ocean-blue text-white shadow-ocean-blue/30" : "bg-ocean-blue/5 text-ocean-blue/10"
                  )}
                >
                  <div className="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
                  <Send size={28} className="relative z-10" />
                </motion.button>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-10 mt-8">
              <div className="flex items-center space-x-4 text-[11px] font-black text-ocean-blue/15 uppercase tracking-[0.5em]">
                <Activity size={16} />
                <span>Real-time Acoustic Analysis</span>
              </div>
              <div className="w-2 h-2 bg-ocean-blue/10 rounded-full" />
              <div className="flex items-center space-x-4 text-[11px] font-black text-ocean-blue/15 uppercase tracking-[0.5em]">
                <Lock size={16} />
                <span>Encrypted Sanctuary</span>
              </div>
            </div>
          </div>
        </main>
        
        {/* Footer */}
        <footer className="py-20 border-t border-white/20 bg-white/5 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-8 flex flex-col items-center space-y-8">
            <div className="flex items-center space-x-4 opacity-20">
              <div className="h-px w-20 bg-ocean-blue" />
              <Cat size={32} className="text-ocean-blue" />
              <div className="h-px w-20 bg-ocean-blue" />
            </div>
            <p className="text-[10px] text-ocean-blue/30 uppercase tracking-[0.5em] font-black">SoulEcho AI v2.4.0</p>
          </div>
        </footer>
      </div>
    );
  }

  if (view === 'report' && report) {
    return (
      <div className="min-h-screen atmosphere-bg p-6 md:p-16">
        <div className="max-w-5xl mx-auto space-y-16">
          {/* Header */}
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setView('room')}
              className="btn-outline py-2 px-6 flex items-center"
            >
              <ArrowLeft size={16} className="mr-2" />
              返回心灵对话
            </button>
            <div className="flex space-x-4">
              <button className="w-12 h-12 glass-card rounded-2xl flex items-center justify-center text-ocean-blue hover:bg-ocean-blue hover:text-white transition-all">
                <Download size={20} />
              </button>
              <button className="w-12 h-12 glass-card rounded-2xl flex items-center justify-center text-ocean-blue hover:bg-ocean-blue hover:text-white transition-all">
                <Share2 size={20} />
              </button>
            </div>
          </div>

          <div className="space-y-4 text-center md:text-left">
            <h1 className="text-4xl md:text-6xl font-serif font-light text-ocean-blue">多模态评估报告</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-ocean-blue/40 font-light">
              <span className="flex items-center"><Activity size={14} className="mr-1.5" /> 评估编号: #SE-2026-0327</span>
              <span className="flex items-center"><ShieldCheck size={14} className="mr-1.5" /> 隐私加密已启用</span>
            </div>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* PHQ-8 Score Card */}
            <div className="md:col-span-4 glass-card rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-sunset-orange to-coral-pink" />
              <div className="text-[10px] font-bold text-ocean-blue/30 uppercase tracking-[0.2em]">PHQ-8 综合分值</div>
              <div className="relative">
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className="text-9xl font-serif font-light text-ocean-blue"
                >
                  {report.phq8Score}
                </motion.div>
                <div className="absolute -top-2 -right-8 text-2xl text-ocean-blue/20 font-serif">/24</div>
              </div>
              <div className={cn(
                "px-8 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg transition-all duration-500",
                report.phq8Score > 15 
                  ? "bg-red-600 text-white shadow-red-200" 
                  : "bg-sunset-orange text-white shadow-sunset-orange/20"
              )}>
                {report.phq8Score > 15 ? "重度风险预警" : "心理状态平稳"}
              </div>
              <div className="pt-4 space-y-2">
                <p className="text-xs text-ocean-blue/60 leading-relaxed font-light">
                  您的得分处于 <span className="font-bold text-ocean-blue">{report.phq8Score > 15 ? "高风险" : "中低风险"}</span> 区间。
                </p>
                <p className="text-[10px] text-ocean-blue/30 leading-relaxed font-light italic">
                  * 该结果由 AI 基于对话内容推断，非临床诊断。
                </p>
              </div>
            </div>

            {/* PHQ-8 Dimensions Radar */}
            <div className="md:col-span-8 glass-card rounded-[2.5rem] p-10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-sunset-orange/10 rounded-xl flex items-center justify-center text-sunset-orange">
                    <Brain size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">多维度覆盖分析</h3>
                    <p className="text-[10px] text-ocean-blue/30 uppercase tracking-widest font-bold">PHQ-8 Dimension Coverage</p>
                  </div>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={report.phq8Dimensions}>
                    <PolarGrid stroke="#004B6310" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: '#004B63', fontSize: 10, fontWeight: 500 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 3]} tick={false} axisLine={false} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#FF9F1C"
                      fill="#FF9F1C"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Anxiety Visualization */}
            <div className="md:col-span-12 glass-card rounded-[2.5rem] p-10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-ocean-blue/5 rounded-xl flex items-center justify-center text-ocean-light">
                    <Activity size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">情绪滴定曲线</h3>
                    <p className="text-[10px] text-ocean-blue/30 uppercase tracking-widest font-bold">Anxiety Titration Over Conversation</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-[10px] font-bold text-ocean-blue/30 uppercase tracking-widest">
                  <div className="flex items-center"><div className="w-2 h-2 bg-sunset-orange rounded-full mr-2" /> 焦虑水平</div>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.anxietyFluctuation}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF9F1C" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#FF9F1C" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#004B6308" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '20px', 
                        border: 'none', 
                        boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                        padding: '12px 20px',
                        fontSize: '12px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#FF9F1C" 
                      fillOpacity={1} 
                      fill="url(#colorVal)" 
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ISTDP Defense Analysis */}
            <div className="md:col-span-7 glass-card rounded-[2.5rem] p-10 space-y-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-coral-pink/10 rounded-xl flex items-center justify-center text-coral-pink">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-medium">防御机制识别总结</h3>
                  <p className="text-[10px] text-ocean-blue/30 uppercase tracking-widest font-bold">Defense Mechanism Identification</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <p className="text-sm text-ocean-blue/70 leading-relaxed font-light bg-ocean-blue/5 p-6 rounded-3xl border border-ocean-blue/5">
                  {report.defenseSummary}
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {report.defenses.map((defense, i) => (
                    <div key={i} className="p-4 bg-white/50 rounded-2xl border border-ocean-blue/5 flex flex-col items-center text-center space-y-2">
                      <div className="w-8 h-8 bg-coral-pink/10 rounded-lg flex items-center justify-center text-coral-pink">
                        <CheckCircle2 size={16} />
                      </div>
                      <div className="text-xs font-medium text-ocean-blue">{defense}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Professional Suggestions */}
            <div className="md:col-span-5 glass-card rounded-[2.5rem] p-10 space-y-8 bg-ocean-blue text-white shadow-2xl shadow-ocean-blue/20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-medium">专业治疗师建议</h3>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Clinical Recommendations</p>
                </div>
              </div>
              <ul className="space-y-6">
                {report.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start space-x-4 text-sm font-light leading-relaxed">
                    <div className="mt-1.5 w-2 h-2 bg-coral-pink rounded-full flex-shrink-0 shadow-[0_0_8px_rgba(242,132,130,0.8)]" />
                    <span className="opacity-90">{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Referral Section */}
            <div className="md:col-span-12">
              <ReferralSection 
                score={report.phq8Score} 
                onBook={(c) => {
                  setSelectedCounselor(c);
                  setShowBookingModal(true);
                }} 
              />
            </div>
          </div>

          {/* Footer Disclaimer */}
          <div className="pt-20 text-center space-y-6">
            <div className="flex items-center justify-center space-x-3">
              <div className="h-px w-12 bg-ocean-blue/10" />
              <Cat size={24} className="text-ocean-blue/20" />
              <div className="h-px w-12 bg-ocean-blue/10" />
            </div>
            <p className="text-xs text-ocean-blue/30 max-w-2xl mx-auto leading-relaxed font-light italic">
              "每一个声音都值得被听见，每一个灵魂都值得被温柔以待。"
            </p>
            <p className="text-[10px] text-ocean-blue/20 uppercase tracking-[0.3em] font-bold">
              SoulEcho Clinical Assessment Module v2.4.0
            </p>
          </div>
        </div>

        {/* Booking Modal */}
        <AnimatePresence>
          {showBookingModal && selectedCounselor && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-ocean-blue/40 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full shadow-2xl space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-serif font-semibold">预约咨询</h2>
                  <button onClick={() => setShowBookingModal(false)} className="p-2 text-ocean-blue/20 hover:text-ocean-blue transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="flex items-center space-x-6">
                  <img src={selectedCounselor.avatar} alt={selectedCounselor.name} className="w-20 h-20 rounded-3xl object-cover shadow-lg" />
                  <div>
                    <div className="text-xl font-bold text-ocean-blue">{selectedCounselor.name}</div>
                    <div className="text-sm text-ocean-blue/40">{selectedCounselor.title}</div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedCounselor.specialty.map(s => (
                        <span key={s} className="px-2 py-0.5 bg-ocean-blue/5 text-ocean-blue/60 text-[10px] rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm text-ocean-blue/70 leading-relaxed italic">
                    "{selectedCounselor.bio}"
                  </p>
                  <div className="h-px w-full bg-ocean-blue/5" />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-ocean-blue/5 rounded-2xl">
                      <div className="text-[10px] font-bold text-ocean-blue/30 uppercase tracking-widest mb-1">咨询费用</div>
                      <div className="text-lg font-bold text-ocean-blue">¥600 / 小时</div>
                    </div>
                    <div className="p-4 bg-ocean-blue/5 rounded-2xl">
                      <div className="text-[10px] font-bold text-ocean-blue/30 uppercase tracking-widest mb-1">最近可约</div>
                      <div className="text-lg font-bold text-ocean-blue">明天 14:00</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    alert('预约申请已提交，咨询师将尽快与您联系。');
                    setShowBookingModal(false);
                  }}
                  className="btn-primary w-full shadow-xl shadow-sunset-orange/20"
                >
                  确认预约
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (view === 'archive') {
    return (
      <div className="min-h-screen atmosphere-bg flex flex-col font-sans">
        {/* Navigation */}
        <nav className="h-28 flex items-center justify-between px-8 md:px-20 border-b border-white/10 bg-white/5 backdrop-blur-3xl sticky top-0 z-50 shadow-sm">
          <div className="flex items-center space-x-8">
            <motion.button 
              whileHover={{ scale: 1.1, x: -5 }}
              onClick={() => setView('entry')} 
              className="p-4 bg-white/50 backdrop-blur-xl border border-white/80 rounded-[1.5rem] transition-all text-ocean-blue shadow-lg hover:bg-white"
            >
              <ArrowLeft size={28} />
            </motion.button>
            <div>
              <h2 className="text-3xl font-display font-black text-ocean-blue tracking-tighter">个人心理健康档案</h2>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-ocean-light rounded-full animate-pulse" />
                <p className="text-[10px] text-ocean-blue/30 uppercase tracking-[0.4em] font-black">Personal Health Archive & Growth Logs</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-8">
            <div className="hidden md:flex items-center space-x-4 px-6 py-3 bg-ocean-blue/5 rounded-2xl border border-ocean-blue/5">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <span className="text-[11px] font-black text-ocean-blue/40 uppercase tracking-widest">Data Synchronized</span>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLogModal(true)} 
              className="btn-primary py-4 px-10 text-sm flex items-center shadow-2xl shadow-sunset-orange/30"
            >
              <Plus size={22} className="mr-3" /> 记录心情
            </motion.button>
          </div>
        </nav>

        <main className="flex-1 max-w-7xl w-full mx-auto p-8 md:p-20 space-y-24">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {[
              { label: '评估次数', value: userProfile.history.length, icon: Activity, color: 'text-ocean-blue', bg: 'bg-ocean-blue/5', shadow: 'shadow-ocean-blue/10' },
              { label: '心情日志', value: userProfile.logs.length, icon: Book, color: 'text-sunset-orange', bg: 'bg-sunset-orange/5', shadow: 'shadow-sunset-orange/10' },
              { label: '平均情绪', value: '平静', icon: Heart, color: 'text-coral-pink', bg: 'bg-coral-pink/5', shadow: 'shadow-coral-pink/10' },
              { label: '成长天数', value: '12', icon: Zap, color: 'text-amber-warm', bg: 'bg-amber-warm/5', shadow: 'shadow-amber-warm/10' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "glass-card p-10 rounded-[3.5rem] flex items-center space-x-8 group hover:scale-105 transition-all duration-700 cursor-default shadow-xl",
                  stat.shadow
                )}
              >
                <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-2xl transition-all duration-700 group-hover:rotate-12 group-hover:scale-110", stat.bg)}>
                  <stat.icon size={36} className={stat.color} />
                </div>
                <div>
                  <div className="text-[11px] font-black text-ocean-blue/30 uppercase tracking-[0.3em] mb-2">{stat.label}</div>
                  <div className="text-4xl font-display font-black text-ocean-blue tracking-tighter">{stat.value}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Trend Chart */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8 glass-card p-12 rounded-[4rem] space-y-12 relative overflow-hidden group shadow-2xl"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-ocean-blue via-ocean-light to-transparent opacity-20" />
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <div className="flex items-center space-x-5">
                    <div className="w-14 h-14 bg-ocean-blue/5 rounded-[1.5rem] flex items-center justify-center text-ocean-blue shadow-inner">
                      <Activity size={28} />
                    </div>
                    <h3 className="text-3xl font-display font-bold text-ocean-blue tracking-tight">心理健康变化图</h3>
                  </div>
                  <p className="text-sm text-ocean-blue/40 font-medium ml-19">过去 30 天 PHQ-8 评分趋势追踪</p>
                </div>
                <div className="flex bg-ocean-blue/5 p-2 rounded-[1.5rem] border border-ocean-blue/5">
                  <button className="px-8 py-3 text-[11px] font-black uppercase tracking-widest bg-white text-ocean-blue rounded-xl shadow-xl">月度</button>
                  <button className="px-8 py-3 text-[11px] font-black uppercase tracking-widest text-ocean-blue/30 hover:text-ocean-blue transition-colors">季度</button>
                </div>
              </div>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart 
                    data={userProfile.history.map(h => ({
                      date: new Date(h.timestamp).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
                      score: h.phq8Score,
                      fullDate: new Date(h.timestamp).toLocaleString()
                    }))}
                    margin={{ top: 20, right: 40, left: 0, bottom: 20 }}
                  >
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#007791" />
                        <stop offset="100%" stopColor="#00B4D8" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,75,99,0.05)" strokeWidth={2} />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'rgba(0,75,99,0.3)', fontSize: 12, fontWeight: 800, letterSpacing: '0.05em' }}
                      dy={20}
                    />
                    <YAxis 
                      domain={[0, 24]} 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'rgba(0,75,99,0.3)', fontSize: 12, fontWeight: 800 }}
                      dx={-15}
                    />
                    <Tooltip 
                      cursor={{ stroke: 'rgba(0,75,99,0.1)', strokeWidth: 3 }}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255,255,255,0.98)', 
                        borderRadius: '32px', 
                        border: 'none', 
                        boxShadow: '0 40px 80px -12px rgba(0,0,0,0.15)',
                        backdropFilter: 'blur(15px)',
                        padding: '20px 30px'
                      }}
                      itemStyle={{ color: '#007791', fontWeight: 900, fontSize: '16px' }}
                      labelStyle={{ color: 'rgba(0,75,99,0.4)', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.1em' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="url(#lineGradient)" 
                      strokeWidth={6} 
                      dot={{ r: 8, fill: '#fff', strokeWidth: 5, stroke: '#007791', shadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                      activeDot={{ r: 12, fill: '#FF9F1C', strokeWidth: 0, shadow: '0 0 30px rgba(255,159,28,0.6)' }}
                      animationDuration={3000}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Multi-dim Profile */}
            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 glass-card p-12 rounded-[4rem] space-y-12 relative overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-sunset-orange/5 rounded-full blur-3xl -mr-24 -mt-24" />
              <div className="space-y-3">
                <div className="flex items-center space-x-5">
                  <div className="w-14 h-14 bg-sunset-orange/5 rounded-[1.5rem] flex items-center justify-center text-sunset-orange shadow-inner">
                    <Brain size={28} />
                  </div>
                  <h3 className="text-3xl font-display font-bold text-ocean-blue tracking-tight">多维度心理画像</h3>
                </div>
                <p className="text-sm text-ocean-blue/40 font-medium ml-19">综合评估数据分布</p>
              </div>
              
              <div className="space-y-10">
                {[
                  { label: '抑郁 (PHQ-8)', score: userProfile.multiDimScores.depression, max: 24, color: 'bg-ocean-blue', shadow: 'shadow-ocean-blue/20' },
                  { label: '焦虑 (GAD-7)', score: userProfile.multiDimScores.anxiety, max: 21, color: 'bg-sunset-orange', shadow: 'shadow-sunset-orange/20' },
                  { label: '压力 (PSS)', score: userProfile.multiDimScores.stress, max: 40, color: 'bg-coral-pink', shadow: 'shadow-coral-pink/20' }
                ].map((dim, i) => (
                  <div key={i} className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-base font-black text-ocean-blue/60 tracking-tight">{dim.label}</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl font-display font-black text-ocean-blue tracking-tighter">{dim.score}</span>
                        <span className="text-xs font-black text-ocean-blue/20">/ {dim.max}</span>
                      </div>
                    </div>
                    <div className="h-4 bg-ocean-blue/5 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(dim.score / dim.max) * 100}%` }}
                        transition={{ duration: 2, delay: 0.8 + i * 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className={cn("h-full rounded-full shadow-lg", dim.color, dim.shadow)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-10 border-t border-ocean-blue/5">
                <div className="p-8 bg-ocean-blue/5 rounded-[2.5rem] space-y-4 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-ocean-light/20" />
                  <div className="flex items-center space-x-3 text-[11px] font-black text-ocean-blue/40 uppercase tracking-[0.4em]">
                    <Sparkles size={16} className="text-sunset-orange" />
                    <span>AI Dynamic Insight</span>
                  </div>
                  <p className="text-sm text-ocean-blue/60 leading-relaxed font-medium italic">
                    "您的焦虑水平在过去一周有所下降，这可能与您开始记录成长日志有关。继续保持这种自我观察的习惯。"
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Growth Logs Section */}
            <div className="lg:col-span-12 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-coral-pink/10 rounded-2xl flex items-center justify-center text-coral-pink shadow-inner">
                    <MessageSquare size={26} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-display font-bold text-ocean-blue tracking-tight">成长日志</h3>
                    <p className="text-[10px] text-ocean-blue/30 uppercase tracking-[0.3em] font-black">Emotional Journey & Self-Reflection</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 bg-white/60 backdrop-blur-xl p-1.5 rounded-2xl border border-white/40 shadow-sm">
                  {['全部', '平静', '焦虑', '低落', '愉悦', '压力', '愤怒'].map(f => (
                    <button
                      key={f}
                      onClick={() => setLogFilter(f)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        logFilter === f 
                          ? "bg-ocean-blue text-white shadow-lg shadow-ocean-blue/20" 
                          : "text-ocean-blue/40 hover:text-ocean-blue hover:bg-ocean-blue/5"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {userProfile.logs.filter(log => logFilter === '全部' || log.mood === logFilter).length > 0 ? (
                  userProfile.logs
                    .filter(log => logFilter === '全部' || log.mood === logFilter)
                    .map((log, idx) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: idx * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="glass-card p-12 rounded-[4rem] group relative overflow-hidden shadow-xl hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] transition-all duration-700"
                      >
                        <div className={cn(
                          "absolute top-0 right-0 w-32 h-32 opacity-5 rounded-bl-[5rem] -mr-10 -mt-10 transition-transform group-hover:scale-125 duration-1000",
                          log.mood === '焦虑' ? "bg-red-500" : "bg-ocean-blue"
                        )} />
                        
                        <div className="flex items-center justify-between relative z-10 mb-10">
                          <div className="px-5 py-2 bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl text-[10px] font-black text-ocean-blue/40 uppercase tracking-[0.2em] shadow-sm">
                            {log.date}
                          </div>
                          <div className={cn(
                            "px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-sm border",
                            log.mood === '焦虑' ? "bg-red-50 text-red-500 border-red-100" : 
                            log.mood === '愉悦' ? "bg-amber-50 text-amber-600 border-amber-100" :
                            "bg-ocean-blue/5 text-ocean-blue/60 border-ocean-blue/10"
                          )}>
                            {log.mood}
                          </div>
                        </div>
                        
                        <p className="text-lg text-ocean-blue/70 leading-[1.8] font-medium line-clamp-4 group-hover:line-clamp-none transition-all duration-700 relative z-10">
                          {log.note}
                        </p>
                        
                        <div className="pt-10 flex items-center justify-between border-t border-ocean-blue/5 relative z-10 mt-auto">
                          <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                              <div key={i} className="w-8 h-8 rounded-full border-4 border-white bg-gradient-to-br from-ocean-blue/10 to-ocean-blue/5 shadow-sm" />
                            ))}
                          </div>
                          <button className="flex items-center text-[10px] font-black text-ocean-blue/30 uppercase tracking-[0.2em] hover:text-ocean-blue transition-all group-hover:tracking-[0.3em]">
                            编辑记录 <ChevronRight size={12} className="ml-1 opacity-0 group-hover:opacity-100 transition-all" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full py-40 flex flex-col items-center justify-center space-y-8 glass-card rounded-[4rem] border-dashed border-2 border-ocean-blue/10"
                  >
                    <div className="w-32 h-32 bg-ocean-blue/5 rounded-[2.5rem] flex items-center justify-center text-ocean-blue/10 shadow-inner">
                      <Book size={56} />
                    </div>
                    <div className="text-center space-y-2">
                      <h4 className="text-2xl font-display font-bold text-ocean-blue/40">暂无相关心情记录</h4>
                      <p className="text-sm text-ocean-blue/20 font-medium tracking-wide">尝试切换筛选条件或记录一段新的心情</p>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowLogModal(true)}
                      className="btn-outline px-12 py-4 text-xs font-black uppercase tracking-widest border-ocean-blue/20 text-ocean-blue/40 hover:bg-ocean-blue hover:text-white transition-all"
                    >
                      立即记录
                    </motion.button>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </main>
        
        {/* Footer */}
        <footer className="py-20 border-t border-white/20 bg-white/5 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-8 flex flex-col items-center space-y-8">
            <div className="flex items-center space-x-4 opacity-20">
              <div className="h-px w-20 bg-ocean-blue" />
              <Cat size={32} className="text-ocean-blue" />
              <div className="h-px w-20 bg-ocean-blue" />
            </div>
            <p className="text-[10px] text-ocean-blue/30 uppercase tracking-[0.5em] font-black">SoulEcho Archive Module v2.4.0</p>
          </div>
        </footer>

        {/* Add Log Modal */}
        <AnimatePresence>
          {showLogModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-ocean-blue/60 backdrop-blur-xl"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 40 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 40 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-white rounded-[4rem] p-12 max-w-xl w-full shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] space-y-12 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-sunset-orange to-coral-pink" />
                
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-display font-black text-ocean-blue tracking-tight">记录此刻的心情</h2>
                    <p className="text-[10px] text-ocean-blue/30 uppercase tracking-[0.4em] font-black mt-1">Capture Your Current State</p>
                  </div>
                  <button 
                    onClick={() => setShowLogModal(false)} 
                    className="p-4 bg-ocean-blue/5 text-ocean-blue/20 hover:text-ocean-blue hover:bg-ocean-blue/10 rounded-2xl transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                <div className="space-y-10">
                  <div className="space-y-5">
                    <label className="text-[10px] font-black text-ocean-blue/30 uppercase tracking-[0.3em]">当前情绪 / Current Mood</label>
                    <div className="flex flex-wrap gap-4">
                      {['平静', '焦虑', '低落', '愉悦', '压力', '愤怒'].map(m => (
                        <motion.button
                          key={m}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setNewLog(prev => ({ ...prev, mood: m }))}
                          className={cn(
                            "px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-500 border",
                            newLog.mood === m 
                              ? "bg-sunset-orange text-white border-sunset-orange shadow-xl shadow-sunset-orange/30" 
                              : "bg-ocean-blue/5 text-ocean-blue/40 border-transparent hover:border-ocean-blue/10 hover:bg-ocean-blue/10"
                          )}
                        >
                          {m}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <label className="text-[10px] font-black text-ocean-blue/30 uppercase tracking-[0.3em]">心情笔记 / Mood Notes</label>
                    <div className="relative group">
                      <textarea
                        value={newLog.note}
                        onChange={(e) => setNewLog(prev => ({ ...prev, note: e.target.value }))}
                        placeholder="写下你现在的感受，或是想对自己说的话..."
                        className="w-full h-48 p-8 bg-ocean-blue/5 border-2 border-transparent rounded-[2.5rem] text-base text-ocean-blue placeholder:text-ocean-blue/20 focus:bg-white focus:border-sunset-orange/20 focus:ring-0 transition-all resize-none shadow-inner"
                      />
                      <div className="absolute bottom-6 right-8 text-[10px] font-black text-ocean-blue/20 uppercase tracking-widest">
                        {newLog.note.length} Characters
                      </div>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddLog}
                  className="btn-primary w-full py-6 text-base shadow-2xl shadow-sunset-orange/30"
                >
                  保存并同步档案
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return null;
}
