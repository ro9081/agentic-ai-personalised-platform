import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Send, ChevronDown, Terminal, Loader2, Code2, Trash2, CheckCircle } from 'lucide-react';

const templates: any = {
  python: "def solve():\n    # Write your code here\n    print(\"Hello from Python!\")\n\nsolve()",
  cpp: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello from C++!\" << endl;\n    return 0;\n}",
  c: "#include <stdio.h>\n\nint main() {\n    printf(\"Hello from C!\\n\");\n    return 0;\n}",
  java: "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello from Java!\");\n    }\n}"
};

export default function CodeEditor({ onSubmission }: any) {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(templates.python);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setCode(templates[language]);
  }, [language]);

  const runCode = async () => {
    setIsRunning(true);
    setOutput("");
    
    try {
      const response = await fetch("/api/learning/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language })
      });
      const data = await response.json();
      setOutput(data.output);
    } catch (err) {
      setOutput("[Error] Failed to connect to execution server.");
    } finally {
      setIsRunning(false);
    }
  };

  const [hasSubmitted, setHasSubmitted] = useState(false);

  const submitCode = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setHasSubmitted(true);
      onSubmission(code);
    }, 2000);
  };

  return (
    <div className="w-full bg-[#1e1e2e] rounded-3xl overflow-hidden border-4 border-[#2e2e3e] shadow-2xl animate-in fade-in zoom-in duration-500">
      {/* Editor Header */}
      <div className="bg-[#181825] p-4 flex items-center justify-between border-b border-[#2e2e3e]">
        <div className="flex items-center gap-4">
          <div className="flex gap-1.5 px-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="h-6 w-[1px] bg-gray-700 mx-2" />
          <div className="relative group">
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none bg-[#2e2e3e] text-white text-xs font-black px-4 py-2 pr-10 rounded-xl outline-none border-2 border-transparent focus:border-[#7c3aed] transition-all cursor-pointer uppercase tracking-widest"
            >
              <option value="python">Python 3</option>
              <option value="cpp">C++ 17</option>
              <option value="c">C (GCC 11)</option>
              <option value="java">Java 11</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-[#7c3aed] transition-colors" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={runCode}
            disabled={isRunning || isSubmitting}
            className="px-5 py-2 bg-[#2e2e3e] text-gray-300 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-[#3e3e4e] hover:text-white transition-all disabled:opacity-50"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run
          </button>
          <button 
            onClick={submitCode}
            disabled={isRunning || isSubmitting || hasSubmitted}
            className={`px-6 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-lg disabled:opacity-50 ${
              hasSubmitted ? "bg-green-500 text-white shadow-green-900/20" : "bg-[#7c3aed] text-white hover:bg-[#6d28d9] shadow-purple-900/20"
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : hasSubmitted ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {hasSubmitted ? "Submitted" : "Submit"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 h-[500px]">
        {/* Monaco Editor */}
        <div className="lg:col-span-2 border-r border-[#2e2e3e]">
          <Editor
            height="100%"
            theme="vs-dark"
            language={language}
            value={code}
            onChange={(val) => setCode(val || "")}
            options={{
              fontSize: 14,
              fontFamily: "'Fira Code', monospace",
              minimap: { enabled: false },
              padding: { top: 20 },
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        {/* Console / Output */}
        <div className="bg-[#11111b] flex flex-col">
          <div className="p-4 bg-[#181825] border-b border-[#2e2e3e] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
              <Terminal className="w-4 h-4 text-[#7c3aed]" />
              Output Console
            </div>
            <button onClick={() => setOutput("")} className="text-gray-500 hover:text-red-400 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 p-6 font-mono text-sm overflow-y-auto custom-scrollbar">
            {isRunning ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500 animate-pulse">
                <Loader2 className="w-10 h-10 animate-spin text-[#7c3aed]" />
                <p className="font-black uppercase tracking-widest text-[10px]">Compiling & Running...</p>
              </div>
            ) : output ? (
              <pre className="text-green-400 whitespace-pre-wrap leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-300">
                {output}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-600 opacity-50">
                <Code2 className="w-12 h-12" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Press 'Run' to see output</p>
              </div>
            )}
          </div>
          
          <div className="p-4 bg-[#181825] border-t border-[#2e2e3e] flex items-center justify-between">
             <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
                <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Environment Ready</span>
             </div>
             <span className="text-[9px] font-black text-gray-500 uppercase">UTC-1024</span>
          </div>
        </div>
      </div>
    </div>
  );
}
