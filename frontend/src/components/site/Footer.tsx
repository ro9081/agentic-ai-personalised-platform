import React from "react";
import { Github, Twitter, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="py-20 border-t border-gray-100 bg-white">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#8b5cf6] rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm transform rotate-45" />
            </div>
            <span className="text-xl font-bold text-[#1e1b4b]">AgenticLearn</span>
          </div>
          <p className="text-gray-500 font-medium max-w-sm leading-relaxed">
            The world's first personalized learning platform powered by Agentic AI. 
            We transform education through automated paths and smart tutoring.
          </p>
          <div className="flex gap-4">
            {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
              <a key={i} href="#" className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 hover:text-[#7c3aed] hover:bg-[#f5f3ff] transition-all">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-6">Product</h4>
          <ul className="space-y-4 text-sm font-bold text-gray-500">
            <li><a href="#" className="hover:text-[#7c3aed]">AI Tutoring</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Learning Paths</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Skill Assessment</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Pricing</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-6">Legal</h4>
          <ul className="space-y-4 text-sm font-bold text-gray-500">
            <li><a href="#" className="hover:text-[#7c3aed]">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Terms of Service</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Cookie Policy</a></li>
            <li><a href="#" className="hover:text-[#7c3aed]">Security</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-12 border-t border-gray-100 flex flex-col md:row justify-between items-center gap-6">
        <p className="text-gray-400 font-bold text-sm">
          © {new Date().getFullYear()} AgenticLearn Platform.
        </p>
        <p className="text-xs font-black text-gray-300 uppercase tracking-tighter">
          Built with Gemini 1.5 Flash & Vite
        </p>
      </div>
    </footer>
  );
}
