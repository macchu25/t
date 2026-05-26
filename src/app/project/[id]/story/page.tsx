"use client";

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ImageOff, Play, RefreshCw, Sparkles, Sliders, FolderOpen, ArrowRight, 
  BookOpen, Loader2, Download, Minus, Edit2, Check, X, Plus, Trash2 
} from "lucide-react";
import { useProject } from "../layout";

export default function StoryboardPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;

  const {
    storyboard,
    setStoryboard,
    injectStoryboardToQueue,
    isGeneratingStoryboard,
    storyIdea,
    storyStyle,
    storyScenesCount,
    setStoryScenesCount,
    setStoryStyle,
    generateStoryboard,
    activeBatch,
    stats,
    queue,
    storyMode,
    setStoryMode,
    outline,
    setOutline,
    showStyleSelection,
    setShowStyleSelection,
    rightPanelMode,
    setRightPanelMode,
    selAudience,
    selDuration,
    selPlatform,
    selRatio,
    selAudio
  } = useProject();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [editStoryboard, setEditStoryboard] = useState<any[]>([]);

  const startEdit = () => {
    setEditData(JSON.parse(JSON.stringify(outline || {
      title: "",
      logline: "",
      characters: [],
      props: [],
      settings: [],
      styleNotes: []
    })));
    setEditStoryboard(JSON.parse(JSON.stringify(storyboard || [])));
    setIsEditing(true);
  };

  const saveEdit = () => {
    setOutline(editData);
    setStoryboard(editStoryboard);
    setIsEditing(false);
  };

  // Helper functions to update arrays in state
  const updateCharacter = (index: number, field: string, value: string) => {
    const updated = [...(editData?.characters || [])];
    updated[index] = { ...updated[index], [field]: value };
    setEditData({ ...editData, characters: updated });
  };

  const addCharacter = () => {
    const updated = [...(editData?.characters || []), { name: "", description: "" }];
    setEditData({ ...editData, characters: updated });
  };

  const removeCharacter = (index: number) => {
    const updated = (editData?.characters || []).filter((_: any, i: number) => i !== index);
    setEditData({ ...editData, characters: updated });
  };

  const updateArrayField = (field: string, index: number, value: string) => {
    const updated = [...(editData?.[field] || [])];
    updated[index] = value;
    setEditData({ ...editData, [field]: updated });
  };

  const addToArrayField = (field: string) => {
    const updated = [...(editData?.[field] || []), ""];
    setEditData({ ...editData, [field]: updated });
  };

  const removeFromArrayField = (field: string, index: number) => {
    const updated = (editData?.[field] || []).filter((_: any, i: number) => i !== index);
    setEditData({ ...editData, [field]: updated });
  };

  // Scene management helpers
  const updateSceneStory = (index: number, value: string) => {
    const updated = [...editStoryboard];
    updated[index] = { ...updated[index], story: value };
    setEditStoryboard(updated);
  };

  const addScene = () => {
    const nextNum = editStoryboard.length + 1;
    const updated = [
      ...editStoryboard,
      {
        scene: nextNum,
        story: `Cảnh ${nextNum} — Mô tả nội dung cảnh mới...`,
        prompt: "",
        image: "",
        status: "idle"
      }
    ];
    setEditStoryboard(updated);
  };

  const removeScene = (index: number) => {
    const updated = editStoryboard
      .filter((_, i) => i !== index)
      .map((s, idx) => ({
        ...s,
        scene: idx + 1 // Keep numbering Sequential
      }));
    setEditStoryboard(updated);
  };

  return (
    <div className="h-full flex flex-col gap-6 text-left relative">
      {/* Empty State Onboarding */}
      {!outline && storyboard.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20 px-6 animate-in fade-in duration-300">
          <div className="w-16 h-16 bg-[#131317] border border-white/5 rounded-2xl flex items-center justify-center text-[#8b5cf6] mb-6 shadow-lg">
            <BookOpen className="w-7 h-7" />
          </div>
          
          <h2 className="text-xl font-bold text-white mb-2 font-heading">Không gian phân cảnh kịch bản</h2>
          <p className="text-xs text-[#9ca3af] max-w-sm leading-relaxed mb-6">
            Sử dụng Trợ lý AI ở bảng điều khiển bên phải để thiết lập thông số và bắt đầu tạo kịch bản phân cảnh chi tiết cho video của bạn.
          </p>
        </div>
      )}

      {/* Story Outline Viewport (Middle Canvas) */}
      {outline && storyMode === "outline" && (
        <div className="flex-1 flex items-start justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-2xl bg-[#131317] border border-white/5 rounded-2xl p-6 text-left flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 bg-[#1b1b24] text-[#10b981] border border-[#10b981]/20 px-3 py-1.5 rounded-lg w-max font-bold text-xs tracking-wider">
                <BookOpen className="w-4 h-4" /> Story Outline <span className="opacity-50">+</span>
              </div>
              
              <button 
                onClick={startEdit}
                className="flex items-center gap-1.5 bg-white/5 hover:bg-[#8b5cf6] border border-white/10 hover:border-transparent px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-white shadow-sm"
              >
                <Edit2 className="w-3.5 h-3.5" /> Chỉnh sửa kịch bản
              </button>
            </div>

            <>
              <h2 className="text-2xl font-bold text-white mb-4">{outline?.title || "Tên câu chuyện"}</h2>
              
              <h3 className="text-sm font-bold text-white mb-2">Logline</h3>
              <p className="text-xs text-[#9ca3af] mb-5 leading-relaxed">{outline?.logline || "Chưa có logline"}</p>
              
              <h3 className="text-sm font-bold text-white mb-2">Mục tiêu</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-5 space-y-1.5 ml-1">
                <li>Đối tượng: {selAudience}</li>
                <li>Thời lượng: {selDuration} phút</li>
                <li>Nền tảng: {selPlatform}</li>
                <li>Tỷ lệ khung hình: {selRatio}</li>
                <li>Chế độ âm thanh: {selAudio}</li>
              </ul>

              <h3 className="text-sm font-bold text-white mb-2">Tất cả nhân vật</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-5 space-y-1.5 ml-1">
                {outline?.characters?.map((c: any, i: number) => (
                  <li key={i}><span className="text-white font-medium">{c.name}:</span> {c.description}</li>
                ))}
              </ul>

              <h3 className="text-sm font-bold text-white mb-2">Tất cả đồ vật</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-5 space-y-1.5 ml-1">
                {outline?.props?.map((p: string, i: number) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>

              <h3 className="text-sm font-bold text-white mb-2">Tất cả bối cảnh</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-5 space-y-1.5 ml-1">
                {outline?.settings?.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>

              <h3 className="text-sm font-bold text-white mb-2">Ghi chú phong cách</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-5 space-y-1.5 ml-1">
                {outline?.styleNotes?.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>

              <h3 className="text-sm font-bold text-white mb-2">Các cảnh</h3>
              <ul className="list-disc list-inside text-xs text-[#9ca3af] mb-6 space-y-2 ml-1">
                {storyboard.map((scene: any, i: number) => {
                  const titleParts = scene.story.split(" — ");
                  const title = titleParts.length > 1 ? titleParts[0] : `Cảnh ${scene.scene}`;
                  const desc = titleParts.length > 1 ? titleParts.slice(1).join(" — ") : scene.story;
                  return (
                    <li key={i}>
                      <span className="text-white font-medium">{title}</span> — {desc}
                    </li>
                  )
                })}
              </ul>

              {/* Style Design Button */}
              <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                <button
                  onClick={() => {
                    setRightPanelMode("chat");
                    setShowStyleSelection(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#8b5cf6] to-[#06b6d4] hover:from-[#a78bfa] hover:to-[#22d3ee] text-xs px-5 py-2.5 rounded-xl text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all hover:shadow-[0_0_25px_rgba(139,92,246,0.45)] hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Thiết kế phong cách</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          </div>
        </div>
      )}

      {/* Edit Story Outline Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-[#0d0d11] border border-white/10 rounded-2xl max-h-[85vh] flex flex-col shadow-[0_0_50px_-12px_rgba(139,92,246,0.3)] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#8b5cf6]" />
                <h2 className="text-lg font-bold text-white">Chỉnh sửa Story Outline & Các cảnh</h2>
              </div>
              <button 
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#9ca3af] hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              {/* General Info */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider block mb-2">Tên câu chuyện</label>
                  <input 
                    className="w-full bg-[#131317] border border-white/5 hover:border-white/10 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded-lg p-2.5 text-sm text-white focus:outline-none"
                    value={editData?.title || ""}
                    onChange={e => setEditData({...editData, title: e.target.value})}
                    placeholder="Nhập tên câu chuyện..."
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider block mb-2">Logline</label>
                  <textarea 
                    className="w-full bg-[#131317] border border-white/5 hover:border-white/10 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded-lg p-2.5 text-sm text-white h-20 focus:outline-none custom-scrollbar resize-none"
                    value={editData?.logline || ""}
                    onChange={e => setEditData({...editData, logline: e.target.value})}
                    placeholder="Nhập logline..."
                  />
                </div>
              </div>

              {/* Characters Section */}
              <div className="border-t border-white/5 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Danh sách nhân vật</label>
                  <button 
                    onClick={addCharacter}
                    className="flex items-center gap-1 text-xs text-[#8b5cf6] hover:text-[#a78bfa] font-bold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm nhân vật
                  </button>
                </div>
                
                <div className="space-y-3">
                  {(editData?.characters || []).map((char: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start bg-white/5 p-3 rounded-lg border border-white/5">
                      <div className="flex-1 space-y-2">
                        <input 
                          className="w-full bg-[#0a0a0d] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none"
                          value={char.name || ""}
                          onChange={e => updateCharacter(idx, "name", e.target.value)}
                          placeholder="Tên nhân vật"
                        />
                        <textarea 
                          className="w-full bg-[#0a0a0d] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded px-2.5 py-1.5 text-xs text-[#9ca3af] h-12 focus:outline-none custom-scrollbar resize-none"
                          value={char.description || ""}
                          onChange={e => updateCharacter(idx, "description", e.target.value)}
                          placeholder="Mô tả nhân vật..."
                        />
                      </div>
                      <button 
                        onClick={() => removeCharacter(idx)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded transition-all mt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {(editData?.characters || []).length === 0 && (
                    <p className="text-xs text-[#9ca3af]/50 italic text-center py-2">Chưa có nhân vật nào</p>
                  )}
                </div>
              </div>

              {/* Props Section */}
              <div className="border-t border-white/5 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Đồ vật (Props)</label>
                  <button 
                    onClick={() => addToArrayField("props")}
                    className="flex items-center gap-1 text-xs text-[#8b5cf6] hover:text-[#a78bfa] font-bold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm đồ vật
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(editData?.props || []).map((prop: string, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input 
                        className="flex-1 bg-[#131317] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        value={prop || ""}
                        onChange={e => updateArrayField("props", idx, e.target.value)}
                        placeholder="Tên đồ vật..."
                      />
                      <button 
                        onClick={() => removeFromArrayField("props", idx)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {(editData?.props || []).length === 0 && (
                    <p className="text-xs text-[#9ca3af]/50 italic text-center py-2">Chưa có đồ vật nào</p>
                  )}
                </div>
              </div>

              {/* Settings Section */}
              <div className="border-t border-white/5 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Bối cảnh (Settings)</label>
                  <button 
                    onClick={() => addToArrayField("settings")}
                    className="flex items-center gap-1 text-xs text-[#8b5cf6] hover:text-[#a78bfa] font-bold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm bối cảnh
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(editData?.settings || []).map((setting: string, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input 
                        className="flex-1 bg-[#131317] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        value={setting || ""}
                        onChange={e => updateArrayField("settings", idx, e.target.value)}
                        placeholder="Tên bối cảnh..."
                      />
                      <button 
                        onClick={() => removeFromArrayField("settings", idx)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {(editData?.settings || []).length === 0 && (
                    <p className="text-xs text-[#9ca3af]/50 italic text-center py-2">Chưa có bối cảnh nào</p>
                  )}
                </div>
              </div>

              {/* Style Notes Section */}
              <div className="border-t border-white/5 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Ghi chú phong cách (Style Notes)</label>
                  <button 
                    onClick={() => addToArrayField("styleNotes")}
                    className="flex items-center gap-1 text-xs text-[#8b5cf6] hover:text-[#a78bfa] font-bold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm ghi chú
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(editData?.styleNotes || []).map((note: string, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input 
                        className="flex-1 bg-[#131317] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        value={note || ""}
                        onChange={e => updateArrayField("styleNotes", idx, e.target.value)}
                        placeholder="Ghi chú phong cách..."
                      />
                      <button 
                        onClick={() => removeFromArrayField("styleNotes", idx)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {(editData?.styleNotes || []).length === 0 && (
                    <p className="text-xs text-[#9ca3af]/50 italic text-center py-2">Chưa có ghi chú nào</p>
                  )}
                </div>
              </div>

              {/* Scenes Section */}
              <div className="border-t border-white/5 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Danh sách các cảnh</label>
                  <button 
                    onClick={addScene}
                    className="flex items-center gap-1 text-xs text-[#8b5cf6] hover:text-[#a78bfa] font-bold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm cảnh mới
                  </button>
                </div>
                
                <div className="space-y-3">
                  {editStoryboard.map((scene: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start bg-white/5 p-3 rounded-lg border border-white/5 animate-in fade-in duration-150">
                      <div className="flex-1 space-y-2">
                        <div className="text-xs font-bold text-[#8b5cf6]">Cảnh {scene.scene || idx + 1}</div>
                        <textarea 
                          className="w-full bg-[#0a0a0d] border border-white/5 focus:border-[#8b5cf6]/50 focus:ring-1 focus:ring-[#8b5cf6]/50 transition-all rounded px-2.5 py-1.5 text-xs text-white h-16 focus:outline-none custom-scrollbar resize-none"
                          value={scene.story || ""}
                          onChange={e => updateSceneStory(idx, e.target.value)}
                          placeholder="Mô tả chi tiết cảnh phim (ví dụ: Cảnh 1 — Một phi hành gia đang ngồi nhìn Trái Đất...)"
                        />
                      </div>
                      <button 
                        onClick={() => removeScene(idx)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded transition-all mt-6"
                        title="Xóa cảnh"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {editStoryboard.length === 0 && (
                    <p className="text-xs text-[#9ca3af]/50 italic text-center py-2">Chưa có cảnh nào</p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-white/5 flex items-center justify-end gap-3 bg-[#0a0a0d]">
              <button 
                onClick={() => setIsEditing(false)}
                className="bg-[#1b1b24] hover:bg-[#262633] text-white border border-white/5 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              >
                Hủy
              </button>
              <button 
                onClick={saveEdit}
                className="bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] hover:from-[#a78bfa] hover:to-[#7c3aed] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-[#8b5cf6]/20 transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
