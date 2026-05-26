"use client";

import React from "react";
import { RefreshCw, Wand2, Play } from "lucide-react";
import { useProject } from "../layout";

export default function ListPage() {
  const {
    textareaPrompts,
    setTextareaPrompts,
    loadDemoPrompts,
    enhancePromptsWithAI,
    isEnhancing,
    startBatchGeneration,
    activeBatch,
    getPromptsList,
  } = useProject();

  const promptsList = getPromptsList ? getPromptsList() : [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider text-left">
            Nhập một gợi ý (prompt) trên mỗi dòng
          </label>
          <button
            onClick={loadDemoPrompts}
            className="flex items-center gap-1.5 text-xs text-[#8b5cf6] hover:text-[#06b6d4] font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tải gợi ý mẫu</span>
          </button>
        </div>
        <textarea
          value={textareaPrompts}
          onChange={(e) => setTextareaPrompts(e.target.value)}
          className="w-full h-44 bg-[#111827] border border-white/5 focus:border-[#8b5cf6] hover:border-[#8b5cf6]/40 p-4 rounded-xl text-sm text-[#f3f4f6] leading-relaxed outline-none resize-none transition-all text-left"
          placeholder="Ví dụ: A cute red panda wearing a tiny wizard hat...&#10;A futuristic cyberpunk city at midnight..."
        />
      </div>

      {/* Universal Workspace Footer Operations */}
      <div className="flex justify-between items-center border-t border-white/5 pt-4">
        <button
          onClick={enhancePromptsWithAI}
          disabled={isEnhancing}
          className="flex items-center gap-2 bg-[#111827] hover:bg-[#1f2937] border border-white/5 hover:border-[#8b5cf6]/40 text-xs px-4 py-2.5 rounded-xl text-white font-medium shadow-md transition-all active:scale-95 disabled:opacity-50"
          title="Tối ưu hóa gợi ý bằng AI"
        >
          <Wand2 className={`w-4 h-4 text-[#8b5cf6] ${isEnhancing ? "animate-spin" : ""}`} />
          <span>{isEnhancing ? "Đang tối ưu..." : "Tối ưu hóa bằng AI"}</span>
        </button>

        <button
          onClick={startBatchGeneration}
          disabled={activeBatch || promptsList.length === 0}
          className="flex items-center gap-2 bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-xs px-6 py-3 rounded-xl text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Tạo hàng loạt</span>
          <span className="bg-cyan-500/25 border border-cyan-500/35 text-cyan-400 text-[10px] font-bold px-2 py-0.5 rounded-full ml-1">
            {promptsList.length} gợi ý
          </span>
        </button>
      </div>
    </div>
  );
}
