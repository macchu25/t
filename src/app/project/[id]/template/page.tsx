"use client";

import React from "react";
import { Wand2, Play } from "lucide-react";
import { useProject } from "../layout";

export default function TemplatePage() {
  const {
    templatePrompt,
    setTemplatePrompt,
    varSubject,
    setVarSubject,
    varStyle,
    setVarStyle,
    varLighting,
    setVarLighting,
    getExpandedTemplates,
    enhancePromptsWithAI,
    isEnhancing,
    startBatchGeneration,
    activeBatch,
  } = useProject();

  const expandedTemplates = getExpandedTemplates ? getExpandedTemplates() : [];

  const handlePreview = () => {
    alert(
      `Các gợi ý được nhân bản (${expandedTemplates.length} dòng):\n\n${expandedTemplates
        .slice(0, 10)
        .join("\n")}${expandedTemplates.length > 10 ? "\n..." : ""}`
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[#8b5cf6]/10 border-l-4 border-[#8b5cf6] px-4 py-3 rounded-r-xl text-xs text-[#9ca3af] leading-relaxed text-left">
        Viết cấu trúc gợi ý mẫu chứa các biến như <code>{"{subject}"}</code> (đối tượng),{" "}
        <code>{"{style}"}</code> (phong cách), và <code>{"{lighting}"}</code> (ánh sáng). Nhập các tùy
        chọn cách nhau bằng dấu phẩy để tự động nhân bản mọi tổ hợp.
      </div>

      <div className="flex flex-col gap-2 text-left">
        <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">Cấu Trúc Gợi Ý Mẫu</label>
        <textarea
          value={templatePrompt}
          onChange={(e) => setTemplatePrompt(e.target.value)}
          className="w-full h-20 bg-[#111827] border border-white/5 focus:border-[#8b5cf6] p-3 rounded-xl text-sm text-[#f3f4f6] leading-relaxed outline-none resize-none transition-all text-left"
          placeholder="A beautiful photo of a {subject}, in style of {style}, with {lighting} lighting"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-2 text-left">
          <label className="text-xs font-semibold text-[#9ca3af]">
            Biến: <code className="text-[#8b5cf6]">{"{subject}"}</code>
          </label>
          <input
            type="text"
            value={varSubject}
            onChange={(e) => setVarSubject(e.target.value)}
            className="bg-[#111827] border border-white/5 focus:border-[#8b5cf6] text-xs px-3 py-2.5 rounded-xl outline-none text-left"
            placeholder="cat, dog, robot"
          />
        </div>
        <div className="flex flex-col gap-2 text-left">
          <label className="text-xs font-semibold text-[#9ca3af]">
            Biến: <code className="text-[#8b5cf6]">{"{style}"}</code>
          </label>
          <input
            type="text"
            value={varStyle}
            onChange={(e) => setVarStyle(e.target.value)}
            className="bg-[#111827] border border-white/5 focus:border-[#8b5cf6] text-xs px-3 py-2.5 rounded-xl outline-none text-left"
            placeholder="oil painting, watercolor"
          />
        </div>
        <div className="flex flex-col gap-2 text-left">
          <label className="text-xs font-semibold text-[#9ca3af]">
            Biến: <code className="text-[#8b5cf6]">{"{lighting}"}</code>
          </label>
          <input
            type="text"
            value={varLighting}
            onChange={(e) => setVarLighting(e.target.value)}
            className="bg-[#111827] border border-white/5 focus:border-[#8b5cf6] text-xs px-3 py-2.5 rounded-xl outline-none text-left"
            placeholder="sunset, cinematic"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handlePreview}
          className="flex items-center gap-1.5 text-xs text-[#9ca3af] hover:text-white font-semibold transition-colors"
        >
          Xem trước các tổ hợp gợi ý ({expandedTemplates.length})
        </button>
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
          disabled={activeBatch || expandedTemplates.length === 0}
          className="flex items-center gap-2 bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-xs px-6 py-3 rounded-xl text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Tạo hàng loạt</span>
          <span className="bg-cyan-500/25 border border-cyan-500/35 text-cyan-400 text-[10px] font-bold px-2 py-0.5 rounded-full ml-1">
            {expandedTemplates.length} gợi ý
          </span>
        </button>
      </div>
    </div>
  );
}
