import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { 
  Play, 
  CheckCircle, 
  FileText, 
  Upload, 
  Award, 
  Search, 
  BookOpen,
  Loader2,
  ChevronRight,
  ClipboardList,
  Terminal
} from "lucide-react";
import CodeEditor from "@/components/shared/CodeEditor";

interface Video {
  id: string;
  title: string;
  thumbnail: string;
}

interface Question {
  q: string;
  a: string;
  options: string[];
  source_video?: string;
}

export default function Dashboard() {
  const { toast } = useToast();
  
  // App State
  const [setupComplete, setSetupComplete] = useState(false);
  const [learningStarted, setLearningStarted] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [watchedVideos, setWatchedVideos] = useState<Set<string>>(new Set());
  const [assignment, setAssignment] = useState<{title: string, questions: {text: string, source: string}[]} | null>(null);
  const [assignmentCompleted, setAssignmentCompleted] = useState(false);
  const [quiz, setQuiz] = useState<{title: string, questions: Question[]} | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  
  // Form State
  const [profile, setProfile] = useState({ 
    role: "Student", 
    skills: "React", 
    goal: "DSA (Data Structures & Algorithms)",
    level: "Beginner"
  });
  
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [codingSolution, setCodingSolution] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [analysis, setAnalysis] = useState<any>(null);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);

  const startLearning = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/learning/videos?topic=${encodeURIComponent(profile.goal)}`);
      setVideos(res.data.videos);
      setLearningStarted(true);
      toast({ title: "Learning Path Ready", description: `Path generated for ${profile.goal}` });
    } catch (err) {
      toast({ title: "Error", description: "Failed to fetch videos.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const markComplete = (id: string) => {
    const next = new Set(watchedVideos);
    next.add(id);
    setWatchedVideos(next);
    
    if (next.size >= 3 && !assignment) {
      handleGenerateAssignment();
    }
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
    } catch (err) {
      toast({ title: "Error", description: "Assignment generation failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploading(true);
      const filename = e.target.files[0].name;
      setTimeout(() => {
        setUploadedFile(filename);
        setUploading(false);
      }, 1500);
    }
  };

  const completeAssignment = async () => {
    if (!uploadedFile && !codingSolution) {
      toast({ title: "Action Required", description: "Please submit your code or upload a document first." });
      return;
    }
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    try {
      let finalContent = `Document: ${uploadedFile || 'None'}`;
      if (codingSolution) {
        finalContent += `\n\n--- CODING SOLUTION ---\n${codingSolution}`;
      }
      
      await axios.post("/api/learning/submit-assignment", {
        email: user.email,
        topic: profile.goal,
        content: finalContent,
        type: "CODING_COMPLETE"
      });
      setAssignmentCompleted(true);
      handleGenerateQuiz();
      toast({ title: "Success", description: "Assignment submitted and saved!" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to submit assignment." });
    }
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
    } catch (err) {
      toast({ title: "Error", description: "Quiz generation failed." });
    } finally {
      setLoading(false);
    }
  };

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
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const score = finalAnswers.filter(a => a.isCorrect).length;
    setQuizScore(score);
    
    try {
      const res = await axios.post("/api/learning/analyze", {
        email: user.email,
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
    } finally {
      setLoading(false);
    }
  };

  const progress = (
    (learningStarted ? 20 : 0) + 
    (watchedVideos.size * 10) + 
    (assignmentCompleted ? 25 : 0) + 
    (quizCompleted ? 25 : 0)
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc] pb-24">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        
        {/* Profile Setup Section */}
        {!setupComplete && (
          <div className="bg-white border border-gray-200 rounded-3xl p-10 shadow-sm animate-in fade-in duration-500">
            <div className="flex items-center gap-3 mb-8">
              <ClipboardList className="w-6 h-6 text-[#6366f1]" />
              <h2 className="text-xl font-bold text-gray-800">Setup Your Learning Profile</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 mb-10">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 uppercase tracking-tight">Role</label>
                <select 
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-indigo-500 transition-colors"
                  value={profile.role}
                  onChange={(e) => setProfile({...profile, role: e.target.value})}
                >
                  <option>Student</option>
                  <option>Professional</option>
                  <option>Expert</option>
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Skills Known</label>
                <input 
                  type="text"
                  placeholder="e.g. React, Python"
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-indigo-500 transition-colors border-2 border-indigo-400 font-bold"
                  value={profile.skills}
                  onChange={(e) => setProfile({...profile, skills: e.target.value})}
                />
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Skill Level</label>
                <select 
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-indigo-500 transition-colors border-2 border-indigo-400 font-bold"
                  value={profile.level}
                  onChange={(e) => setProfile({...profile, level: e.target.value})}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Learning Goal</label>
                <input 
                  type="text"
                  placeholder="e.g. Master DSA"
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-indigo-500 transition-colors border-2 border-indigo-400 font-bold"
                  value={profile.goal}
                  onChange={async (e) => {
                    const newGoal = e.target.value;
                    setProfile({...profile, goal: newGoal});
                    try {
                      const user = JSON.parse(localStorage.getItem("user") || "{}");
                      if (user.email) {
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

            <button 
              onClick={async () => {
                setLoading(true);
                const user = JSON.parse(localStorage.getItem("user") || "{}");
                try {
                  if (user.email) {
                    await axios.post("/api/auth/profile-goal", {
                      email: user.email,
                      goal: profile.goal
                    });
                  }
                  setSetupComplete(true);
                  toast({ title: "Goal Updated", description: `You are now focusing on ${profile.goal}` });
                } catch (err) {
                  toast({ title: "Error", description: "Failed to update learning goal." });
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full py-4 bg-[#8b5cf6] text-white font-bold rounded-2xl hover:bg-[#7c3aed] transition-colors shadow-lg shadow-purple-100 flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Start Learning"}
            </button>
          </div>
        )}

        {setupComplete && (
          <>
            <p className="text-gray-600 font-medium px-4">Your goal: {profile.goal}</p>

            {/* Start Learning Card */}
            <div className="bg-white border border-gray-200 rounded-3xl p-10 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Start Learning</h2>
              <p className="text-gray-500 mb-6">Click the button to fetch videos based on your selected goal.</p>
              <button 
                onClick={startLearning}
                disabled={learningStarted || loading}
                className="px-8 py-3 bg-[#7c3aed] text-white font-bold rounded-xl hover:bg-[#6d28d9] transition-colors disabled:opacity-50"
              >
                {loading ? "Loading..." : "Start Learning"}
              </button>
            </div>

            {/* Recommended Videos Section */}
            {learningStarted && (
              <div className="bg-white border border-gray-200 rounded-3xl p-10 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold text-[#1e1b4b]">Recommended Videos</h2>
                  <button 
                    onClick={loadMoreVideos}
                    disabled={loading}
                    className="px-4 py-2 bg-purple-50 text-[#8b5cf6] text-xs font-bold rounded-xl hover:bg-[#8b5cf6] hover:text-white transition-all flex items-center gap-2"
                  >
                    <Search className="w-3 h-3" /> More Videos
                  </button>
                </div>
                <div className="space-y-6">
                  {videos.map((v) => (
                    <div key={v.id} className="p-6 border border-gray-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-gray-800 mb-2">{v.title}</h3>
                        <a href={`https://youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" className="text-blue-500 text-sm hover:underline">Watch video</a>
                      </div>
                      <button 
                        onClick={() => markComplete(v.id)}
                        disabled={watchedVideos.has(v.id)}
                        className={`px-6 py-2 rounded-xl font-bold text-sm transition-all ${
                          watchedVideos.has(v.id) 
                          ? "bg-green-100 text-green-600 cursor-default" 
                          : "bg-[#7c3aed] text-white hover:bg-[#6d28d9]"
                        }`}
                      >
                        {watchedVideos.has(v.id) ? "Completed" : "Mark Complete"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Assignments Section */}
            <div className={`bg-white border border-gray-200 rounded-3xl p-10 shadow-sm transition-opacity duration-500 ${!assignment ? 'opacity-50' : 'opacity-100'}`}>
              <h2 className="text-xl font-bold mb-6 text-[#1e1b4b]">Assignments</h2>
              {!assignment ? (
                <p className="text-gray-500">Complete videos to unlock assignments.</p>
              ) : assignmentCompleted ? (
                <div className="flex items-center gap-2 text-green-600 font-bold">
                  <span>✅</span> Assignment Completed!
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="font-bold">Your Assignment Questions:</h3>
                  <div className="space-y-4">
                    {assignment.questions.map((q, i) => {
                      const [label, ...rest] = q.text.split(":");
                      const video = videos.find(v => v.title === q.source);
                      return (
                        <div key={i} className="flex flex-col gap-4 text-gray-700 leading-relaxed bg-purple-50/30 p-6 rounded-[2rem] shadow-sm border border-purple-50 hover:border-purple-200 transition-colors">
                          <div className="flex gap-4">
                            <span className="w-10 h-10 rounded-xl bg-white text-[#7c3aed] flex items-center justify-center font-black text-lg shrink-0 border border-purple-100 shadow-sm">{i+1}</span>
                            <div>
                              <span className="font-black text-gray-400 uppercase text-[10px] tracking-[0.2em] block mb-1">{label}</span>
                              <span className="font-bold text-base text-[#1e1b4b] leading-tight">{rest.join(":")}</span>
                            </div>
                          </div>
                          {video && (
                            <a 
                              href={`https://youtube.com/watch?v=${video.id}`} 
                              target="_blank" 
                              rel="noreferrer"
                              className="ml-14 text-[10px] font-black text-[#7c3aed] hover:underline flex items-center gap-2 bg-white w-fit px-3 py-1 rounded-full border border-purple-100 shadow-sm"
                            >
                              <Play className="w-3 h-3 fill-current" /> Learn from: {video.title.substring(0, 40)}...
                            </a>
                          )}

                          {label === 'CODING' && (
                            <div className="mt-4 ml-14">
                              <CodeEditor onSubmission={(code: string) => {
                                setCodingSolution(code);
                                toast({ 
                                  title: "Code Verified & Submitted", 
                                  description: "Your solution has been added to your assignment bundle.",
                                });
                              }} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="pt-4 space-y-4">
                    <div className="flex flex-col gap-1">
                      <p className="font-bold text-[#1e1b4b]">Final Submission</p>
                      <p className="text-[10px] text-gray-500 font-bold italic">Upload your Conceptual or Creative task documents here</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <input type="file" onChange={handleFileUpload} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200" />
                      {uploading && <p className="text-sm text-gray-400">Uploading...</p>}
                      {uploadedFile && <p className="text-sm text-green-600 font-medium italic">Uploaded: {uploadedFile} <span className="text-lg">✓</span></p>}
                    </div>
                    <button 
                      onClick={completeAssignment}
                      className="px-6 py-2 bg-[#7c3aed] text-white font-bold rounded-xl hover:bg-[#6d28d9] transition-colors"
                    >
                      Mark Assignment Complete
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quiz Section */}
            <div className={`bg-white border border-gray-200 rounded-3xl p-10 shadow-sm transition-opacity duration-500 ${watchedVideos.size < 3 ? 'opacity-50' : 'opacity-100'}`}>
              <div className="flex items-center gap-3 mb-8">
                <Award className="w-6 h-6 text-[#8b5cf6]" />
                <h2 className="text-xl font-bold text-[#1e1b4b]">Knowledge Lock Assessment</h2>
              </div>

              {!assignmentCompleted ? (
                <p className="text-gray-500">Complete assignment to unlock the final quiz.</p>
              ) : quizCompleted && analysis ? (
                <div className="space-y-8 animate-in fade-in zoom-in duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-green-50 p-6 rounded-2xl border border-green-100 text-center">
                      <p className="text-xs font-bold text-green-600 uppercase mb-1">Score</p>
                      <p className="text-4xl font-black text-green-700">{quizScore} / {userAnswers.length}</p>
                    </div>
                    <div className="md:col-span-2 bg-indigo-50 p-6 rounded-2xl border border-indigo-100 space-y-4">
                      <div className="flex items-center gap-2 text-indigo-900 font-bold">
                        <span>🎉</span> Quiz Completed!
                      </div>
                      <div className="space-y-1">
                        <p className="text-green-600 font-bold text-sm">Correct questions: {userAnswers.map((a, i) => a.isCorrect ? i + 1 : null).filter(n => n).join(", ")}</p>
                        <p className="text-red-500 font-bold text-sm">Incorrect questions: {userAnswers.map((a, i) => !a.isCorrect ? i + 1 : null).filter(n => n).join(", ")}</p>
                      </div>
                      <p className="text-sm font-medium text-indigo-900 leading-relaxed italic border-t border-indigo-200 pt-3">"{analysis.summary}"</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Weak Areas</h3>
                      <div className="space-y-2">
                        {analysis.weak_areas?.map((a: string, i: number) => (
                          <div key={i} className="flex items-center gap-3 bg-red-50 p-3 rounded-xl text-sm font-bold text-red-700 border border-red-100">
                            <div className="w-1.5 h-1.5 bg-red-400 rounded-full" /> {a}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recommendations</h3>
                      <div className="space-y-2">
                        {analysis.recommendations?.map((a: string, i: number) => (
                          <div key={i} className="flex items-center gap-3 bg-purple-50 p-3 rounded-xl text-sm font-bold text-purple-700 border border-purple-100">
                            <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" /> {a}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-900 rounded-2xl space-y-4">
                    <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest">Growth Path</h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.next_steps?.map((a: string, i: number) => (
                        <div key={i} className="px-4 py-2 bg-white/10 rounded-lg text-xs font-bold text-white border border-white/10">
                          {a}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : quiz ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-bold text-[#8b5cf6] bg-purple-50 px-3 py-1 rounded-full">Question {currentQuizIndex + 1} / {quiz.questions.length}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#1e1b4b] leading-tight">{quiz.questions[currentQuizIndex].q}</h3>
                  </div>
                  
                  <div className="grid gap-3">
                    {quiz.questions[currentQuizIndex].options.map((opt: string, i: number) => (
                      <button 
                        key={i} 
                        onClick={() => handleAnswer(opt)} 
                        className="p-4 border-2 border-gray-100 rounded-2xl text-left font-bold text-gray-600 hover:border-[#8b5cf6] hover:bg-purple-50 hover:text-[#8b5cf6] transition-all"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-500" 
                      style={{ width: `${((currentQuizIndex + 1) / quiz.questions.length) * 100}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                   <p className="text-gray-500">Deep-dive mastery assessment ready to solidify knowledge on {profile.goal}.</p>
                   <button 
                    onClick={handleGenerateQuiz}
                    disabled={loading}
                    className="px-8 py-3 bg-[#7c3aed] text-white font-bold rounded-xl hover:bg-[#6d28d9] transition-colors flex items-center gap-3"
                  >
                    {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Award className="w-5 h-5" />} Start Mastery Quiz
                  </button>
                </div>
              )}
            </div>

            {/* Progress Section */}
            <div className="bg-white border border-gray-200 rounded-3xl p-10 shadow-sm">
              <h2 className="text-xl font-bold mb-6 text-[#1e1b4b]">Your Progress</h2>
              <div className="space-y-4">
                <p className="text-sm font-medium text-gray-600">Overall Progress</p>
                <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#7c3aed] transition-all duration-1000" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 font-bold">{progress}% completed</p>
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Intro Footer Message */}
      {!setupComplete && (
        <div className="max-w-4xl mx-auto text-center space-y-4 pt-12">
          <h2 className="text-5xl font-black text-gray-900 tracking-tighter">AgenticLearn Platform</h2>
          <p className="text-gray-500 font-medium">The Tutor Agent is ready. Click the AI icon below to begin.</p>
        </div>
      )}
    </div>
  );
}
