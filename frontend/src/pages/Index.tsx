import React, { useState, useEffect } from "react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { 
  Play, 
  CheckCircle, 
  FileText, 
  Upload, 
  Award, 
  Search, 
  BookOpen,
  Loader2,
  ClipboardList,
  Sparkles,
  Target,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  MessageSquare,
  Send,
  Mail,
  Zap,
  Globe,
  Star
} from "lucide-react";
import Chatbot from "@/components/shared/Chatbot";
import CodeEditor from "@/components/shared/CodeEditor";

interface Video { id: string; title: string; thumbnail: string; }
interface Question { q: string; a: string; options: string[]; explanation?: string; source_video?: string; }

export default function Index() {
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [intro, setIntro] = useState("");

  // Learning State
  const [setupComplete, setSetupComplete] = useState(false);
  const [learningStarted, setLearningStarted] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [watchedVideos, setWatchedVideos] = useState<Set<string>>(new Set());
  const [assignment, setAssignment] = useState<{title: string, questions: {text: string, source: string}[]} | null>(null);
  const [assignmentCompleted, setAssignmentCompleted] = useState(false);
  const [quiz, setQuiz] = useState<{title: string, questions: Question[]} | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  
  const [profile, setProfile] = useState({ 
    role: "Student", 
    skills: "React", 
    goal: "DSA (Data Structures & Algorithms)",
    level: "Beginner"
  });
  
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
    axios.get("/api/intro").then(res => setIntro(res.data.content));
  }, []);

  const [clickedVideos, setClickedVideos] = useState<Set<string>>(new Set());

  const initializePath = async () => {
    setLoading(true);
    try {
      if (user?.email) {
        await axios.post("/api/auth/profile-goal", {
          email: user.email,
          goal: profile.goal
        });
      }
      setSetupComplete(true);
      toast({ title: "Path Initialized", description: `Personalized plan created for ${profile.goal}` });
    } catch (err) {
      toast({ title: "Setup Error", description: "Failed to save learning goal." });
    } finally {
      setLoading(false);
    }
  };

  const loadMoreVideos = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/learning/videos?topic=${encodeURIComponent(profile.goal)}&count=3`);
      setVideos(prev => [...prev, ...res.data.videos]);
      toast({ title: "More Tutorials", description: "3 additional videos added to your path." });
    } catch (err) {
      toast({ title: "Error", description: "Failed to load more content." });
    } finally { setLoading(false); }
  };

  const handleVideoClick = (id: string) => {
    const next = new Set(clickedVideos);
    next.add(id);
    setClickedVideos(next);
  };

  const markComplete = (id: string) => {
    if (!clickedVideos.has(id)) {
      toast({ title: "Watch Required", description: "Please watch the video before marking it as complete.", variant: "destructive" });
      return;
    }
    const next = new Set(watchedVideos);
    next.add(id);
    setWatchedVideos(next);
    if (next.size >= 3 && !assignment) handleGenerateAssignment();
  };

  const handleGenerateAssignment = async () => {
    setLoading(true);
    try {
      const watchedTitles = videos.filter(v => watchedVideos.has(v.id)).map(v => v.title);
      const res = await axios.post("/api/learning/assignment", { 
        topic: profile.goal,
        video_context: watchedTitles
      });
      setAssignment(res.data);
    } catch (err) { toast({ title: "Error", description: "Assignment generation failed." }); }
    finally { setLoading(false); }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploading(true);
      const filename = e.target.files[0].name;
      setTimeout(() => { setUploadedFile(filename); setUploading(false); }, 1500);
    }
  };

  const completeAssignment = () => {
    if (!uploadedFile) { toast({ title: "Action Required", description: "Please upload your assignment first." }); return; }
    setAssignmentCompleted(true);
    handleGenerateQuiz();
  };

  const handleGenerateQuiz = async () => {
    setLoading(true);
    try {
      const watchedTitles = videos.filter(v => watchedVideos.has(v.id)).map(v => v.title);
      const res = await axios.post("/api/learning/quiz", { 
        topic: profile.goal,
        video_context: watchedTitles
      });
      setQuiz(res.data);
    } catch (err) { toast({ title: "Error", description: "Quiz generation failed." }); }
    finally { setLoading(false); }
  };

  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);

  const handleAnswer = (selected: string) => {
    const q = quiz?.questions[currentQuizIndex];
    const isCorrect = selected === q?.a;
    const newAnswers = [...userAnswers, { 
      question: q?.q, 
      user_answer: selected, 
      correct_answer: q?.a,
      isCorrect,
      source_video: (q as any)?.source_video
    }];
    setUserAnswers(newAnswers);

    if (currentQuizIndex < (quiz?.questions.length || 10) - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = async (finalAnswers: any[]) => {
    setLoading(true);
    const score = finalAnswers.filter(a => a.isCorrect).length;
    setQuizScore(score);
    
    try {
      const res = await axios.post("/api/learning/analyze", {
        email: user?.email,
        topic: profile.goal,
        score: score,
        total: finalAnswers.length,
        answers: finalAnswers,
        assignment_context: uploadedFile ? `File: ${uploadedFile}` : ""
      });
      setAnalysis(res.data);
      setQuizCompleted(true);
    } catch (err) {
      toast({ title: "Analysis Failed", description: "Could not generate AI feedback." });
      setQuizCompleted(true);
    } finally { setLoading(false); }
  };

  const progress = ((learningStarted ? 20 : 0) + (watchedVideos.size * 10) + (assignmentCompleted ? 25 : 0) + (quizCompleted ? 25 : 0));

  const FloatingIcon = ({ icon: Icon, delay, x, y }: any) => (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: [0.05, 0.15, 0.05], 
        scale: [1, 1.2, 1],
        y: [0, -20, 0],
      }}
      transition={{ 
        duration: 7, 
        repeat: Infinity, 
        delay,
        ease: "easeInOut"
      }}
      className="absolute text-purple-400/20"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <Icon className="w-8 h-8 md:w-12 md:h-12" />
    </motion.div>
  );

  const [activeNode, setActiveNode] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(100);

  const messages = [
    "Hello, I am your personal AI tutor.",
    "Ready to master new skills today?",
    "Let's build your personalized path.",
    "I'm here to guide your journey."
  ];

  useEffect(() => {
    const handleTyping = () => {
      const currentMessage = messages[messageIndex];
      if (!isDeleting) {
        setDisplayText(currentMessage.substring(0, displayText.length + 1));
        setTypingSpeed(100);
        if (displayText.length === currentMessage.length) {
          setTimeout(() => setIsDeleting(true), 2000);
        }
      } else {
        setDisplayText(currentMessage.substring(0, displayText.length - 1));
        setTypingSpeed(50);
        if (displayText.length === 0) {
          setIsDeleting(false);
          setMessageIndex((prev) => (prev + 1) % messages.length);
        }
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, messageIndex, typingSpeed]);

  const steps = [
    { text: "Your goals. Your pace. Your AI-driven path.", top: true, delay: 0 },
    { text: "Not just recommendations—real-time intelligent decisions.", top: false, delay: 0.2 },
    { text: "Learn smarter with AI that adapts, plans, and evolves with you.", top: true, delay: 0.4 },
    { text: "From confusion to clarity—guided by autonomous intelligence.", top: false, delay: 0.6 },
    { text: "One platform. Infinite personalized journeys.", top: true, delay: 0.8 }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-[#faf5ff] via-[#ffffff] to-[#f3e8ff] font-sans overflow-x-hidden">
      <main className="flex-1 relative">
        
        {!user ? (
          <div className="relative pt-6">
            {/* Background Decorative Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <FloatingIcon icon={Star} delay={0} x={10} y={10} />
              <FloatingIcon icon={Sparkles} delay={1} x={90} y={15} />
              <FloatingIcon icon={Zap} delay={2} x={80} y={80} />
              <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-300/10 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/4" />
              <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-pink-300/10 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/4" />
            </div>

            {/* Main Content inside Envelope Container */}
            <div className="relative mt-8 max-w-6xl mx-auto px-6 mb-20">
              {/* Darker Envelope Back Flap */}
              <div className="absolute inset-0 bg-[#c4b5fd] border-4 border-[#a78bfa] rounded-[4rem] -z-10 transform translate-y-10 shadow-2xl" />
              
              {/* Darker Envelope Top Flap */}
              <div className="absolute -top-24 left-0 w-full h-48 bg-[#ddd6fe] -z-20 rounded-t-[4rem]" 
                   style={{ clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)' }} />

              {/* Envelope Main Body / Unified Scrollable Container */}
              <div className="relative bg-gradient-to-b from-[#f5f3ff] via-[#e9d5ff] to-[#fce7f3] rounded-[3.5rem] border-2 border-purple-100 shadow-2xl overflow-hidden">
                <div className="h-[650px] overflow-y-auto custom-scrollbar lg:px-12 py-12">
                  
                  {/* Hero Header Area */}
                  <div className="text-center mb-10 space-y-4">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-block px-4 py-1.5 text-[10px] font-black tracking-[0.2em] text-[#7c3aed] bg-[#f5f3ff] rounded-full uppercase border-2 border-purple-100 shadow-sm"
                    >
                      AI-Powered Agentic Learning
                    </motion.div>

                    <motion.h1 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-4xl md:text-6xl font-black text-[#1e1b4b] tracking-tighter leading-none whitespace-nowrap"
                    >
                      Personalized <span className="text-[#7c3aed]">Learning Platform</span> <Sparkles className="inline-block w-8 h-8 text-pink-400 mb-2" />
                    </motion.h1>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-8 items-center mb-24">
                    <div className="text-left space-y-6">

                      {/* Neural Path Logic remains here */}
                      <div className="relative py-8 w-full max-w-4xl min-h-[400px] mt-4 overflow-visible">
                        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" style={{ zIndex: 0 }}>
                          <defs>
                            <linearGradient id="gradZig" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4" />
                            </linearGradient>
                          </defs>
                          <motion.polyline
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 2, delay: 0.5 }}
                            points="60,60 200,180 340,60 480,180 620,60"
                            fill="none"
                            stroke="url(#gradZig)"
                            strokeWidth="3"
                            strokeDasharray="8 8"
                          />
                        </svg>

                        <div className="relative z-10 flex justify-between items-start h-full px-2 gap-4">
                          {steps.map((step, i) => (
                            <motion.div
                              key={i}
                              onClick={() => setActiveNode(i)}
                              initial={{ scale: 0, opacity: 0, y: step.top ? -20 : 20 }}
                              animate={{ scale: 1, opacity: 1, y: 0 }}
                              transition={{ delay: step.delay }}
                              className={`w-36 h-36 rounded-full flex items-center justify-center p-6 text-center transition-all cursor-pointer shadow-xl border-4 ${
                                step.top ? 'mt-0' : 'mt-24'
                              } ${
                                activeNode === i 
                                ? 'bg-[#7c3aed] border-purple-200 text-white scale-110' 
                                : 'bg-white/80 backdrop-blur-md border-white/90 text-[#1e1b4b] hover:border-purple-200 hover:scale-105'
                              }`}
                            >
                              <p className={`text-[11px] font-black leading-tight tracking-tight ${activeNode === i ? 'text-white' : 'text-[#1e1b4b]'}`}>
                                {step.text}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Portal Cards */}
                      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mt-12">
                        <motion.div 
                          whileHover={{ y: -10 }}
                          className="group relative aspect-square bg-white/40 backdrop-blur-[40px] border-2 border-white/80 p-8 rounded-[2rem] shadow-xl flex flex-col items-start text-left justify-between"
                        >
                          <div className="w-14 h-14 bg-white/80 rounded-2xl flex items-center justify-center text-[#ec4899] shadow-inner group-hover:bg-[#ec4899] group-hover:text-white transition-all">
                            <Target className="w-7 h-7" />
                          </div>
                          <div className="space-y-3">
                            <h3 className="text-2xl font-black text-[#1e1b4b]">Access Portal</h3>
                            <p className="text-gray-500 font-bold text-[10px]">Your Personal AI Learning Architect.</p>
                          </div>
                          <a href="/login" className="px-6 py-3 bg-[#1e1b4b] text-white font-black uppercase text-[10px] rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] shadow-lg">Get Started</a>
                        </motion.div>

                        <motion.div 
                          onClick={() => window.dispatchEvent(new CustomEvent('openDemoForm'))}
                          whileHover={{ y: -10 }}
                          className="group cursor-pointer relative aspect-square bg-pink-50/30 backdrop-blur-[40px] border-2 border-white/80 p-8 rounded-[2rem] shadow-xl flex flex-col items-start text-left justify-between"
                        >
                          <div className="w-14 h-14 bg-white/80 rounded-2xl flex items-center justify-center text-[#7c3aed] shadow-inner group-hover:bg-[#7c3aed] group-hover:text-white transition-all">
                            <TrendingUp className="w-7 h-7" />
                          </div>
                          <div className="space-y-3">
                            <h3 className="text-2xl font-black text-[#1e1b4b]">Request Demo</h3>
                            <p className="text-gray-500 font-bold text-[10px]">Experience the future of education.</p>
                          </div>
                          <div className="flex items-center gap-2 text-[#7c3aed] font-black uppercase text-[10px]">Launch Now <ArrowRight className="w-4 h-4" /></div>
                        </motion.div>
                      </div>
                    </div>

                    {/* Phone Mockup inside Envelope - Reduced Size */}
                    <div className="flex justify-center lg:justify-end">
                      <motion.div 
                        animate={{ y: [0, -20, 0] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                        className="relative w-[240px] h-[480px] bg-[#0f172a] rounded-[3rem] p-2.5 border-[8px] border-[#1e293b] shadow-2xl z-10"
                      >
                        <div className="relative w-full h-full bg-pink-50 rounded-[2.4rem] overflow-hidden flex flex-col items-center justify-center p-6 text-center">
                          <img 
                            src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Waving%20Hand.png" 
                            alt="3D Waving Hand" 
                            className="w-32 h-32 mx-auto object-contain"
                          />
                          <motion.div className="mt-12 relative z-20 w-full px-4">
                            <div className="bg-white/95 backdrop-blur-md p-5 rounded-[2rem] shadow-2xl border-2 border-purple-100 relative">
                              <p className="text-[14px] font-black text-[#1e1b4b] leading-snug min-h-[45px] flex items-center justify-center text-center">
                                {displayText}<span className="animate-pulse ml-0.5 text-[#7c3aed]">|</span>
                              </p>
                              {/* Chat bubble tail */}
                              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-l-2 border-t-2 border-purple-100" />
                            </div>
                          </motion.div>
                        </div>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-[#1e293b] rounded-b-2xl z-30" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Feature Cards Section - Scrolling down reveals this */}
                  <section className="py-20 border-t border-purple-50">
                    <div className="text-center mb-16 space-y-3">
                      <span className="text-[#7c3aed] font-black uppercase tracking-[0.2em] text-xs">Our Services</span>
                      <h2 className="text-5xl font-black text-[#1e1b4b] tracking-tight">Services Provide By Us</h2>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                      {[
                        { icon: Search, title: "Smart Discovery", desc: "Automated crawling of YouTube and web tutorials.", color: "orange" },
                        { icon: Sparkles, title: "AI Tutor Chat", desc: "Real-time conversation with specialized agents.", color: "purple" },
                        { icon: ClipboardList, title: "Custom Tasks", desc: "Dynamic assignments categorized by thinking style.", color: "pink" },
                        { icon: Award, title: "Mastery Quiz", desc: "10-question adaptive assessments for true mastery.", color: "blue" },
                        { icon: TrendingUp, title: "Performance", desc: "Detailed breakdown of weak areas with AI paths.", color: "green" },
                        { icon: FileText, title: "Resource Ingestion", desc: "Upload PDFs to create custom learning paths.", color: "indigo" },
                        { icon: Target, title: "Goal Tracking", desc: "Visualize progress with agentic skill-graphs.", color: "red" },
                        { icon: Play, title: "Video Mastery", desc: "Enforced watching ensures you learn before practice.", color: "amber" }
                      ].map((f, i) => (
                        <motion.div 
                          key={i}
                          whileHover={{ y: -15, scale: 1.02 }}
                          className="group relative bg-white rounded-[2.5rem] rounded-br-[1rem] p-8 shadow-xl transition-all flex flex-col items-start text-left border-b-4 border-transparent hover:border-[#7c3aed]"
                        >
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 transition-all shadow-inner ${
                            f.color === "orange" ? "bg-orange-50 text-orange-500" :
                            f.color === "purple" ? "bg-purple-50 text-purple-500" :
                            f.color === "pink" ? "bg-pink-50 text-pink-500" :
                            f.color === "blue" ? "bg-blue-50 text-blue-500" :
                            f.color === "green" ? "bg-green-50 text-green-500" :
                            f.color === "indigo" ? "bg-indigo-50 text-indigo-500" :
                            f.color === "red" ? "bg-red-50 text-red-500" :
                            "bg-amber-50 text-amber-500"
                          } group-hover:scale-110`}>
                            <f.icon className="w-6 h-6" />
                          </div>
                          <div className="space-y-3 mb-8 flex-1">
                            <h4 className="text-xl font-black text-[#1e1b4b] tracking-tight leading-tight">{f.title}</h4>
                            <p className="text-gray-400 font-bold text-[11px] leading-relaxed">{f.desc}</p>
                          </div>
                          <div className="text-[#7c3aed] opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0">
                            <ArrowRight className="w-5 h-5" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Darker Envelope Front Flap */}
                <div 
                  className="absolute bottom-0 left-0 w-full h-48 pointer-events-none z-10" 
                  style={{ 
                    clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                    background: 'linear-gradient(to top, #a78bfa 0%, #c4b5fd 100%)',
                    opacity: 0.95
                  }} 
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-6 py-12 space-y-8 relative z-10">
            {/* Dashboard View - Also scaled down for consistency */}
            {!setupComplete ? (
              <div className="bg-white border-2 border-purple-50 rounded-[3rem] p-12 shadow-2xl shadow-purple-50 animate-in fade-in zoom-in duration-500">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-[#f5f3ff] rounded-2xl flex items-center justify-center text-[#7c3aed] border border-purple-100 shadow-inner">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <h2 className="text-3xl font-black text-[#1e1b4b] tracking-tight">Setup Profile</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-8 mb-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Current Role</label>
                    <select className="w-full h-14 px-6 border-2 border-gray-100 rounded-xl font-bold text-gray-700" value={profile.role} onChange={(e) => setProfile({...profile, role: e.target.value})}><option>Student</option><option>Professional</option></select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Skills Known</label>
                    <input 
                      type="text"
                      placeholder="e.g. React, Python"
                      className="w-full h-14 px-6 border-2 border-gray-100 rounded-xl font-bold text-gray-700 outline-none focus:border-purple-200 transition-all" 
                      value={profile.skills} 
                      onChange={(e) => setProfile({...profile, skills: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Skill Level</label>
                    <select 
                      className="w-full h-14 px-6 border-2 border-gray-100 rounded-xl font-bold text-gray-700 outline-none focus:border-purple-200 transition-all" 
                      value={profile.level} 
                      onChange={(e) => setProfile({...profile, level: e.target.value})}
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <label className="text-[10px] font-black text-[#7c3aed] uppercase tracking-widest ml-1">Learning Goal</label>
                    <input 
                      type="text"
                      placeholder="e.g. Master DSA"
                      className="w-full h-14 px-6 border-2 border-purple-200 rounded-xl font-bold text-gray-800 bg-purple-50/30 outline-none focus:border-purple-300 transition-all" 
                      value={profile.goal} 
                      onChange={async (e) => {
                        const newGoal = e.target.value;
                        setProfile({...profile, goal: newGoal});
                        try {
                          if (user?.email) {
                            await axios.post("/api/auth/profile-goal", {
                              email: user.email,
                              goal: newGoal
                            });
                          }
                        } catch (err) {
                          console.error("Failed to sync goal", err);
                        }
                      }}
                    />
                  </div>
                </div>
                <button onClick={initializePath} disabled={loading} className="w-full py-5 bg-[#7c3aed] text-white font-black text-xl rounded-2xl shadow-xl shadow-purple-100 transition-all flex items-center justify-center gap-3">
                  {loading ? <Loader2 className="animate-spin" /> : "Initialize Path"}
                </button>
              </div>
            ) : (
              <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-center gap-3 text-[#7c3aed] font-black uppercase tracking-widest text-[10px] px-5 py-2.5 bg-[#f5f3ff] w-fit rounded-full border border-purple-100 shadow-sm">
                  Goal: <span className="text-[#1e1b4b]">{profile.goal}</span>
                </div>
                
                <div className="bg-white border-2 border-purple-50 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
                  <h2 className="text-2xl font-black text-[#1e1b4b] mb-2 tracking-tight">Phase 1: Agentic Discovery</h2>
                  <p className="text-gray-500 font-bold mb-8 italic text-sm">Your agent is scouting for the best resources...</p>
                  <button onClick={async () => {
                    setLoading(true);
                    try {
                      const res = await axios.get(`/api/learning/videos?topic=${encodeURIComponent(profile.goal)}&count=3`);
                      setVideos(res.data.videos);
                      setLearningStarted(true);
                      toast({ title: "Learning Path Ready", description: "3 top tutorials have been curated for you." });
                    } catch (err) {
                      toast({ title: "Error", description: "Failed to fetch videos.", variant: "destructive" });
                    } finally { setLoading(false); }
                  }} disabled={learningStarted || loading} className="px-10 py-4 bg-[#7c3aed] text-white font-black rounded-xl flex items-center gap-4 transition-all">
                    {loading ? <Loader2 className="animate-spin" /> : <Play className="fill-current w-4 h-4" />} Start Discovery
                  </button>
                </div>

                {learningStarted && (
                  <div className="bg-white border-2 border-purple-50 rounded-[2.5rem] p-10 shadow-sm space-y-8">
                    <div className="flex justify-between items-center border-b border-gray-50 pb-6">
                      <div className="space-y-1">
                        <h2 className="text-2xl font-black text-[#1e1b4b] tracking-tight">Mastery Path</h2>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Selected by your agent</p>
                      </div>
                      <button onClick={loadMoreVideos} disabled={loading} className="px-5 py-2.5 rounded-xl text-[10px] font-black text-[#7c3aed] bg-[#f5f3ff] flex items-center gap-2 hover:bg-[#7c3aed] hover:text-white transition-all"><Search className="w-4 h-4" /> More Videos</button>
                    </div>
                    <div className="grid gap-6">
                      {videos.map(v => (
                        <div key={v.id} className="p-8 border-2 border-gray-50 rounded-[2rem] flex flex-col md:flex-row justify-between items-center gap-6 hover:border-[#7c3aed] transition-all group">
                          <div className="space-y-2">
                            <h3 className="font-black text-lg text-[#1e1b4b] group-hover:text-[#7c3aed] transition-colors leading-tight">{v.title}</h3>
                            <a 
                              href={`https://youtube.com/watch?v=${v.id}`} 
                              target="_blank" 
                              rel="noreferrer" 
                              onClick={() => handleVideoClick(v.id)}
                              className="inline-flex items-center gap-2 text-pink-500 font-black text-xs hover:underline"
                            >
                              Watch Video <Globe className="w-3 h-3" />
                            </a>
                          </div>
                          <button 
                            onClick={() => markComplete(v.id)} 
                            disabled={watchedVideos.has(v.id)} 
                            className={`px-8 py-3.5 rounded-xl font-black text-sm transition-all min-w-[180px] shadow-lg ${
                              watchedVideos.has(v.id) ? "bg-green-100 text-green-600 shadow-none border-2 border-green-200" : !clickedVideos.has(v.id) ? "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none" : "bg-[#7c3aed] text-white shadow-purple-100"
                            }`}
                          >
                            {watchedVideos.has(v.id) ? "Completed ✅" : "Complete"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`bg-white border-2 border-purple-50 rounded-[2.5rem] p-10 shadow-sm transition-all duration-500 ${watchedVideos.size < 3 ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-500 border border-pink-100 shadow-inner">
                      <ClipboardList className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-black text-[#1e1b4b] tracking-tight">Phase 2: Tasks</h2>
                  </div>
                  {loading && watchedVideos.size >= 3 && !assignment ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-6 animate-in fade-in zoom-in duration-500">
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-pink-100 border-t-pink-500 rounded-full animate-spin shadow-lg" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Sparkles className="w-6 h-6 text-pink-500 animate-pulse" />
                        </div>
                      </div>
                      <div className="text-center space-y-2">
                        <h3 className="text-xl font-black text-[#1e1b4b] tracking-tight">Generating Tasks...</h3>
                        <p className="text-gray-500 font-black text-[10px] uppercase tracking-widest opacity-60">AI is crafting your personalized assignments</p>
                      </div>
                    </div>
                  ) : !assignment ? (
                    <p className="text-gray-400 font-bold italic text-sm">Complete discovery phase to unlock your personalized assignments.</p>
                  ) : (
                    <div className="space-y-8 animate-in fade-in slide-in-from-top-6 duration-600">
                      <div className="bg-[#faf5ff] p-8 rounded-[2.5rem] border border-purple-100 shadow-inner space-y-6">
                        <h3 className="font-black text-[#7c3aed] text-sm uppercase tracking-[0.1em] border-b border-purple-100 pb-3">Action Items:</h3>
                        <ul className="space-y-4">
                          {assignment.questions.map((q, i) => {
                            const [label, ...rest] = q.text.split(":");
                            const video = videos.find(v => v.title === q.source);
                            return (
                              <li key={i} className="flex flex-col gap-4 text-gray-700 leading-relaxed bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50 hover:border-purple-200 transition-colors">
                                <div className="flex gap-4">
                                  <span className="w-10 h-10 rounded-xl bg-purple-100 text-[#7c3aed] flex items-center justify-center font-black text-lg shrink-0 border border-purple-200">{i+1}</span>
                                  <div>
                                    <span className="font-black text-gray-900 uppercase text-[10px] tracking-[0.2em] block mb-1 opacity-50">{label}</span>
                                    <span className="font-bold text-base text-gray-800 leading-tight">{rest.join(":")}</span>
                                  </div>
                                </div>
                                {video && (
                                  <a 
                                    href={`https://youtube.com/watch?v=${video.id}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="ml-14 text-[10px] font-black text-[#7c3aed] hover:underline flex items-center gap-2 bg-purple-50 w-fit px-3 py-1 rounded-full"
                                  >
                                    <Play className="w-3 h-3 fill-current" /> Learn from: {video.title.substring(0, 40)}...
                                  </a>
                                )}

                                {label === 'CODING' && (
                                  <div className="mt-4 animate-in fade-in slide-in-from-top-4 duration-700">
                                    <CodeEditor onSubmission={(code: string) => {
                                      setUploadedFile(`solution_${profile.goal.toLowerCase().replace(/ /g, '_')}.py`);
                                      toast({ 
                                        title: "Code Compiled & Submitted", 
                                        description: "Your solution has been saved. You can now finalize the submission.",
                                      });
                                    }} />
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                      
                      <div className="pt-8 border-t border-gray-100 space-y-6">
                         <div className="space-y-3">
                            <div className="flex flex-col gap-1 mb-2">
                              <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Final Submission</label>
                              <p className="text-[10px] text-gray-500 font-bold italic ml-1">Upload your Conceptual or Creative task documents here</p>
                            </div>
                            <input 
                              type="file" 
                              onChange={handleFileUpload} 
                              className="block w-full text-xs text-gray-500 file:mr-6 file:py-3 file:px-8 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#f5f3ff] file:text-[#7c3aed] hover:file:bg-[#7c3aed] hover:file:text-white transition-all cursor-pointer border-2 border-dashed border-purple-100 p-4 rounded-2xl bg-purple-50/20" 
                            />
                            {uploadedFile && (
                              <p className="text-[10px] text-green-600 font-black flex items-center gap-2 mt-2 bg-green-50 w-fit px-3 py-1.5 rounded-lg">
                                <CheckCircle className="w-4 h-4" /> Ready: {uploadedFile}
                              </p>
                            )}
                         </div>
                         <button onClick={completeAssignment} disabled={assignmentCompleted || !uploadedFile} className={`px-12 py-5 font-black text-lg rounded-2xl transition-all shadow-2xl ${assignmentCompleted ? "bg-green-100 text-green-600" : !uploadedFile ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-[#7c3aed] text-white shadow-purple-200"}`}>
                           {assignmentCompleted ? "Verified ✅" : "Finalize Submission"}
                         </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className={`bg-white border-2 border-purple-50 rounded-[2.5rem] p-10 shadow-sm transition-all duration-500 ${!assignmentCompleted ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-[#7c3aed] border border-purple-100 shadow-inner">
                      <Award className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-black text-[#1e1b4b] tracking-tight">Phase 3: Quiz Generation</h2>
                  </div>
                  {!assignmentCompleted ? (
                    <p className="text-gray-400 font-bold italic text-sm">Complete previous phases for your final assessment.</p>
                  ) : loading && !quiz && !quizCompleted ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-6 animate-in fade-in zoom-in duration-500">
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-purple-100 border-t-[#7c3aed] rounded-full animate-spin shadow-lg" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Award className="w-6 h-6 text-[#7c3aed] animate-pulse" />
                        </div>
                      </div>
                      <div className="text-center space-y-2">
                        <h3 className="text-xl font-black text-[#1e1b4b] tracking-tight">Generating Mastery Quiz...</h3>
                        <p className="text-gray-500 font-black text-[10px] uppercase tracking-widest opacity-60">AI is analyzing your path to create a custom challenge</p>
                      </div>
                    </div>
                  ) : loading && userAnswers.length > 0 && !quizCompleted ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-8 animate-in fade-in zoom-in duration-700">
                      <div className="relative">
                        <div className="w-24 h-24 border-4 border-purple-100 border-t-[#7c3aed] rounded-full animate-spin shadow-xl" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                            <Award className="w-10 h-10 text-[#7c3aed]" />
                          </motion.div>
                        </div>
                      </div>
                      <div className="text-center space-y-3">
                        <h3 className="text-3xl font-black text-[#1e1b4b] tracking-tight">Processing Mastery...</h3>
                        <p className="text-gray-500 font-black text-xs uppercase tracking-widest opacity-60">Synthesizing personalized feedback & growth path</p>
                        <div className="flex justify-center gap-1">
                          <span className="w-2 h-2 bg-[#7c3aed] rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2 h-2 bg-pink-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                        </div>
                      </div>
                    </div>
                  ) : quizCompleted && analysis ? (
                    <div className="space-y-10 animate-in fade-in zoom-in duration-600">
                          <div className="flex justify-between items-center">
                            <h2 className="text-3xl font-black text-[#1e1b4b] tracking-tight">Assessment Summary</h2>
                            <div className="px-4 py-2 bg-purple-50 rounded-2xl border border-purple-100 text-[#7c3aed] text-xs font-black uppercase tracking-widest">
                              Completed: {userAnswers.length} Questions
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-green-50 p-8 rounded-[2rem] text-center border-2 border-green-100 shadow-sm">
                              <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2">Correct</p>
                              <p className="text-5xl font-black text-green-700">{quizScore}</p>
                            </div>
                            <div className="bg-red-50 p-8 rounded-[2rem] text-center border-2 border-red-100 shadow-sm">
                              <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2">Incorrect</p>
                              <p className="text-5xl font-black text-red-700">{userAnswers.length - quizScore}</p>
                            </div>
                            <div className="bg-purple-50 p-8 rounded-[2rem] text-center border-2 border-purple-100 shadow-sm flex flex-col justify-center">
                               <p className="text-sm font-black text-[#1e1b4b] uppercase tracking-widest mb-1 opacity-50">Accuracy</p>
                               <p className="text-4xl font-black text-[#7c3aed]">{Math.round((quizScore / userAnswers.length) * 100)}%</p>
                            </div>
                          </div>

                          {/* Detailed Question Breakdown */}
                          <div className="space-y-4 pt-4">
                            <h3 className="text-sm font-black text-[#1e1b4b] uppercase tracking-[0.2em] mb-4 opacity-70">Question Breakdown:</h3>
                            <div className="space-y-4">
                              {userAnswers.map((ans, idx) => (
                                <div key={idx} className={`p-6 rounded-[2rem] border-2 transition-all ${ans.isCorrect ? 'bg-green-50/30 border-green-100' : 'bg-red-50/30 border-red-100'}`}>
                                  <div className="flex items-start gap-4">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-black text-sm ${ans.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                      {idx + 1}
                                    </div>
                                    <div className="space-y-3 flex-1">
                                      <p className="font-black text-[#1e1b4b] leading-tight">{ans.question}</p>
                                      
                                      <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                          <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Your Answer</p>
                                          <p className={`text-sm font-bold ${ans.isCorrect ? 'text-green-700' : 'text-red-700'}`}>{ans.user_answer}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Correct Answer</p>
                                          <p className="text-sm font-bold text-green-700">{ans.correct_answer}</p>
                                        </div>
                                      </div>

                                      <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-100/50">
                                        {quiz?.questions[idx].explanation && (
                                          <p className="text-[10px] font-bold text-gray-500 leading-relaxed flex-1">
                                            <span className="text-[#7c3aed] uppercase tracking-tighter mr-2">Why?</span>
                                            {quiz.questions[idx].explanation}
                                          </p>
                                        )}
                                        {ans.source_video && (
                                          <a 
                                            href={`https://youtube.com/watch?v=${videos.find(v => v.title === ans.source_video)?.id}`} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="text-[9px] font-black text-[#7c3aed] hover:underline flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg"
                                          >
                                            <Play className="w-2.5 h-2.5 fill-current" /> Source Video
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                    <div className="shrink-0 pt-1">
                                      {ans.isCorrect ? <CheckCircle className="w-5 h-5 text-green-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>

                        <div className="p-12 border-2 border-purple-100 rounded-[3rem] bg-gradient-to-br from-purple-50/50 to-pink-50/50 text-center space-y-6 shadow-xl">
                          <div className="inline-flex px-4 py-1.5 bg-white rounded-full text-[#7c3aed] text-[10px] font-black uppercase tracking-widest mb-2 shadow-sm border border-purple-100 italic">🎉 Quiz Completed!</div>
                          <div className="space-y-2">
                             <h3 className="text-4xl font-black text-[#1e1b4b] tracking-tighter uppercase leading-none">PERFORMANCE ANALYSIS</h3>
                             <p className="text-2xl font-black text-indigo-600">You scored {quizScore} / {userAnswers.length}</p>
                          </div>
                          <div className="space-y-1 py-4 border-y border-purple-100">
                             <p className="text-green-600 font-bold text-base">Correct questions: {userAnswers.map((a, i) => a.isCorrect ? i + 1 : null).filter(n => n).join(", ")}</p>
                             <p className="text-red-500 font-bold text-base">Incorrect questions: {userAnswers.map((a, i) => !a.isCorrect ? i + 1 : null).filter(n => n).join(", ")}</p>
                          </div>
                          <p className="text-gray-600 font-bold italic text-lg leading-relaxed pt-2">"{analysis.summary}"</p>
                       </div>
                       
                       <div className="grid md:grid-cols-2 gap-8">
                          <div className="bg-red-50/30 p-10 rounded-[3rem] border-2 border-red-50 space-y-6 shadow-sm">
                             <div className="flex items-center gap-3 text-red-500 font-black uppercase tracking-widest text-[10px]"><AlertTriangle className="w-5 h-5" /> Gaps</div>
                             <ul className="space-y-3">{analysis.weak_areas?.map((a: string, i: number) => (<li key={i} className="text-sm font-bold text-red-800/80 flex items-center gap-3 bg-white p-4 rounded-[1rem] shadow-sm border border-red-50 hover:scale-[1.02] transition-transform"><div className="w-2.5 h-2.5 bg-red-400 rounded-full animate-pulse" />{a}</li>))}</ul>
                          </div>
                          <div className="bg-purple-50/30 p-10 rounded-[3rem] border-2 border-purple-50 space-y-6 shadow-sm">
                             <div className="flex items-center gap-3 text-[#7c3aed] font-black uppercase tracking-widest text-[10px]"><TrendingUp className="w-5 h-5" /> Growth</div>
                             <ul className="space-y-3">{analysis.recommendations?.map((a: string, i: number) => (<li key={i} className="text-sm font-bold text-purple-800/80 flex items-center gap-3 bg-white p-4 rounded-[1rem] shadow-sm border border-purple-50 hover:scale-[1.02] transition-transform"><div className="w-2.5 h-2.5 bg-purple-400 rounded-full" />{a}</li>))}</ul>
                          </div>
                       </div>
                       <div className="p-12 bg-[#1e1b4b] rounded-[3rem] space-y-8 shadow-2xl">
                          <h4 className="font-black text-purple-300 uppercase tracking-widest text-[10px]">Your Roadmap:</h4>
                          <div className="flex flex-wrap gap-4">{analysis.next_steps?.map((a: string, i: number) => (<div key={i} className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl text-sm font-black text-white flex items-center gap-3 hover:bg-white/20 transition-all cursor-default"><ArrowRight className="w-4 h-4 text-pink-400" />{a}</div>))}</div>
                       </div>
                    </div>
                  ) : quiz ? (
                    <div className="space-y-10 animate-in fade-in duration-600">
                      <div className="flex justify-between items-end border-b border-gray-50 pb-6">
                        <div className="space-y-3">
                          <span className="text-[10px] font-black text-[#7c3aed] bg-[#f5f3ff] px-4 py-1.5 rounded-full uppercase tracking-widest border border-purple-100">Question {currentQuizIndex + 1} / {quiz.questions.length}</span>
                          <h3 className="text-2xl font-black text-[#1e1b4b] leading-tight max-w-2xl">{quiz.questions[currentQuizIndex].q}</h3>
                        </div>
                        <div className="text-right">
                          <span className="text-6xl font-black text-gray-50 italic select-none">#{currentQuizIndex + 1}</span>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-5">
                        {quiz.questions[currentQuizIndex].options.map((opt, i) => (
                          <button key={i} onClick={() => handleAnswer(opt)} className="p-6 border-2 border-gray-100 rounded-[2rem] text-left font-black text-gray-600 hover:border-[#7c3aed] hover:bg-[#f5f3ff] hover:text-[#7c3aed] transition-all flex items-center justify-between group shadow-sm bg-white">
                            <span className="text-base flex-1">{opt}</span>
                            <div className="w-8 h-8 border-2 border-gray-200 rounded-full group-hover:border-[#7c3aed] flex items-center justify-center transition-all bg-gray-50/50 group-hover:bg-white">
                              <div className="w-3 h-3 bg-[#7c3aed] rounded-full opacity-0 group-active:opacity-100 scale-0 group-active:scale-100 transition-all shadow-lg" />
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner p-1">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${((currentQuizIndex + 1) / quiz.questions.length) * 100}%` }} className="h-full bg-gradient-to-r from-[#7c3aed] to-pink-500 rounded-full shadow-lg" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <p className="text-gray-500 font-bold italic text-lg max-w-xl">Deep-dive mastery assessment ready to solidify knowledge.</p>
                      <button onClick={handleGenerateQuiz} disabled={loading} className="px-12 py-5 bg-[#7c3aed] text-white font-black text-lg rounded-2xl flex items-center gap-4 transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] shadow-2xl">
                        {loading ? <Loader2 className="animate-spin" /> : <Award className="w-6 h-6" />} Trigger Check
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white border-2 border-purple-50 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
                  <h2 className="text-xl font-black text-[#1e1b4b] mb-6 uppercase tracking-tight">Quiz Progress</h2>
                  <div className="h-6 w-full bg-gray-100 rounded-full overflow-hidden mb-4 p-1 shadow-inner">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-gradient-to-r from-[#7c3aed] via-purple-400 to-pink-500 rounded-full shadow-xl" />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{progress}% Core Decoded</p>
                    <p className="text-[10px] font-black text-[#7c3aed] uppercase tracking-widest">{100 - progress}% Remaining</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Chatbot />
    </div>
  );
}
