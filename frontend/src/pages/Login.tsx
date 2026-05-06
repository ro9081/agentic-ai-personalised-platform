import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

export default function Login() {
  const [type, setType] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    contactNumber: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (type === "signup") {
      if (formData.password.length < 6) {
        toast({ 
          title: "Security Requirement", 
          description: "Password must be at least 6 characters long.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
    }

    try {
      const endpoint = type === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await axios.post(endpoint, formData);

      if (res.data.success) {
        if (type === "signup") {
          // Auto-login after signup
          const loginRes = await axios.post("/api/auth/login", {
            email: formData.email,
            password: formData.password
          });
          if (loginRes.data.success) {
            localStorage.setItem("user", JSON.stringify(loginRes.data.user));
            toast({ title: "Success", description: "Account created and logged in!" });
            navigate("/");
          }
        } else {
          localStorage.setItem("user", JSON.stringify(res.data.user));
          toast({ title: "Success", description: "Logged in successfully" });
          navigate("/");
        }
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      let errorMsg = "An unexpected error occurred. Please try again.";
      
      if (err.code === "ERR_NETWORK") {
        errorMsg = "Cannot connect to server. Please ensure the backend (python main.py) is running on port 8000.";
      } else if (err.response?.data?.detail) {
        errorMsg = err.response.data.detail;
      }

      if (errorMsg.toLowerCase().includes("account not found")) {
        toast({ 
          title: "Account Not Found", 
          description: "No account exists with this email. Please sign up first.", 
          variant: "destructive" 
        });
        setType("signup");
      } else if (errorMsg.toLowerCase().includes("already have an account")) {
        toast({ title: "Account Exists", description: "You already have an account, please login.", variant: "default" });
        setType("login");
      } else {
        toast({ 
          title: "Authentication Failed", 
          description: errorMsg, 
          variant: "destructive" 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center bg-gray-50 p-6">
      <button 
        onClick={() => navigate("/")}
        className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 font-black uppercase tracking-widest text-xs hover:text-[#7c3aed] transition-all group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </button>
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-10 shadow-sm">
        <div className="text-center mb-10">
          <div className="w-12 h-12 bg-[#8b5cf6] rounded-xl flex items-center justify-center mx-auto mb-4">
             <div className="w-6 h-6 bg-white rounded-sm transform rotate-45" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            {type === "login" ? "Login to AgenticLearn" : "Join AgenticLearn"}
          </h2>
          <p className="text-gray-500 mt-2 font-medium">
            {type === "login" ? "Enter your credentials to access your path." : "Start your personalized learning journey today."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {type === "signup" && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-600 uppercase">Full Name</label>
              <input 
                required
                type="text"
                placeholder="John Doe"
                className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#7c3aed] transition-colors"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-600 uppercase">Email Address</label>
            <input 
              required
              type="email"
              placeholder="name@example.com"
              className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#7c3aed] transition-colors"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          {type === "signup" && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-600 uppercase">Contact Number</label>
              <input 
                required
                type="tel"
                placeholder="+1 234 567 890"
                className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#7c3aed] transition-colors"
                value={formData.contactNumber}
                onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-600 uppercase">Password</label>
            <input 
              required
              type="password"
              placeholder="••••••••"
              className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#7c3aed] transition-colors"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            {type === "signup" && (
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                Minimum 6 characters
              </p>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#7c3aed] text-white font-bold rounded-2xl hover:bg-[#6d28d9] transition-all shadow-lg shadow-purple-100 disabled:opacity-50"
          >
            {loading ? "Processing..." : (type === "login" ? "Login" : "Create Account")}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-100 text-center">
          <button 
            onClick={() => setType(type === "login" ? "signup" : "login")}
            className="text-sm font-bold text-[#7c3aed] hover:underline"
          >
            {type === "login" ? "New here? Create an account" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
