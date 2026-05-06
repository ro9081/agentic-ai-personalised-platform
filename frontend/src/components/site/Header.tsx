import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  X,
  Mail,
  User as UserIcon,
  Send,
  Loader2
} from "lucide-react";

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showDemoForm, setShowDemoForm] = useState(false);
  const [demoData, setDemoData] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleOpenDemo = () => setShowDemoForm(true);
    window.addEventListener('openDemoForm', handleOpenDemo);
    return () => window.removeEventListener('openDemoForm', handleOpenDemo);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleRequestDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post("/api/demo/request", demoData);
      alert(`Demo access has been sent to ${demoData.email}!`);
      setShowDemoForm(false);
      setDemoData({ name: "", email: "" });
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || "Failed to send demo request.";
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAuthPage = location.pathname === "/login";

  return (
    <>
      <header className="bg-white border-b border-gray-100 py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#8b5cf6] rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm transform rotate-45" />
            </div>
            <span className="text-xl font-bold text-[#1e1b4b]">AgenticLearn</span>
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-bold text-gray-500">
          <a href="#" className="px-4 py-2 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white">Features</a>
          <a href="#" className="px-4 py-2 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white">For Companies</a>
          <a href="#" className="px-4 py-2 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white">For Ed-Tech</a>
          <a href="#" className="px-4 py-2 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white">Testimonials</a>
          <a href="#" className="px-4 py-2 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white">Pricing</a>
        </nav>

        <div className="flex items-center gap-4">
          {!isAuthPage && user && (
            <>
              <button className="px-5 py-2.5 text-sm font-black border border-gray-100 rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] hover:text-white hover:border-transparent">Profile</button>
              <button 
                onClick={handleLogout}
                className="px-5 py-2.5 text-sm font-black text-white bg-[#ef4444] rounded-xl transition-all hover:bg-[#dc2626]"
              >
                Logout
              </button>
            </>
          )}
          <button 
            onClick={() => { console.log("Opening demo form"); setShowDemoForm(true); }}
            className="px-6 py-2.5 text-sm font-black text-white bg-[#7c3aed] rounded-xl transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899] shadow-lg shadow-purple-100"
          >
            Request Demo
          </button>
        </div>
      </header>

      {/* Demo Request Modal */}
      {showDemoForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setShowDemoForm(false)}
              className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-[#f5f3ff] rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#7c3aed]">
                <Send className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">Request Platform Demo</h2>
              <p className="text-gray-500 mt-2 text-sm font-medium">Enter your details to receive access to the AI Agentic demo.</p>
            </div>

            <form onSubmit={handleRequestDemo} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    required
                    type="text"
                    placeholder="John Doe"
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border-0 rounded-xl outline-none focus:ring-2 focus:ring-[#7c3aed] transition-all font-medium"
                    value={demoData.name}
                    onChange={(e) => setDemoData({...demoData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    required
                    type="email"
                    placeholder="name@example.com"
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border-0 rounded-xl outline-none focus:ring-2 focus:ring-[#7c3aed] transition-all font-medium"
                    value={demoData.email}
                    onChange={(e) => setDemoData({...demoData, email: e.target.value})}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#7c3aed] text-white font-black rounded-2xl shadow-xl shadow-purple-100 flex items-center justify-center gap-2 hover:bg-[#6d28d9] transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : "Send Demo Link"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
