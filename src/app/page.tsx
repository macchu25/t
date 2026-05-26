"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Trash2, FolderPlus, FolderOpen, ArrowRight, Loader2 } from "lucide-react";

interface Project {
  id: string;
  name: string;
  description: string;
  storyIdea?: string;
  storyboard?: any[];
  history?: any[];
}

export default function Home() {
  const router = useRouter();
  
  // Loading & State
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "create">("list");
  
  // Form input State
  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects || []);
      }
    } catch (e) {
      console.error("Failed to load projects:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setIsCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName.trim(),
          description: projectDesc.trim() || "AI Storyboard Generation",
          aspectRatio: "1:1",
          storyScenesCount: 5,
          storyboard: [],
          storyStyle: "cinematic photo, highly detailed, dramatic lighting, 8k",
          storyIdea: "",
        }),
      });
      const data = await res.json();
      if (data.success && data.project) {
        // Redirect to new project's storyboard view
        router.push(`/project/${data.project.id}/story`);
      }
    } catch (e) {
      console.error("Failed to create project:", e);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bạn có chắc chắn muốn xóa dự án này? Tất cả kịch bản phân cảnh và lịch sử tạo ảnh sẽ bị mất vĩnh viễn.")) {
      try {
        const res = await fetch(`/api/projects?id=${id}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (data.success) {
          setProjects((prev) => prev.filter((p) => p.id !== id));
        }
      } catch (e) {
        console.error("Failed to delete project:", e);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#060813] text-[#f3f4f6] px-4 py-12 relative overflow-hidden">
      {/* Decorative radial gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-[#8b5cf6]/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#06b6d4]/10 blur-[150px] pointer-events-none" />

      <div className="w-full max-w-4xl flex flex-col gap-10 z-10 animate-in fade-in duration-700">
        {/* Branding header */}
        <div className="flex flex-col items-center text-center gap-4">
          <div className="relative flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] rounded-2xl shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] blur-lg opacity-70 rounded-2xl" />
            <Sparkles className="w-8 h-8 text-white z-10 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-3xl md:text-4xl tracking-tight text-white font-heading">
              PuterBulk AI Image Studio
            </h1>
            <p className="text-sm text-[#9ca3af] uppercase tracking-widest mt-1">
              Hệ thống tạo ảnh hàng loạt & Phân cảnh phim ngắn
            </p>
          </div>
        </div>

        {/* View list of projects or Create project form */}
        {viewMode === "list" ? (
          <div className="bg-[#0b0f1d]/40 border border-white/5 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-md flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#8b5cf6]" />
                <span>Chọn Dự Án Đã Có</span>
              </h2>
              <button
                onClick={() => setViewMode("create")}
                className="flex items-center gap-2 bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-xs px-4 py-2.5 rounded-xl text-white font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:brightness-110 active:scale-95"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Tạo Dự Án Mới</span>
              </button>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#9ca3af]">
                <Loader2 className="w-8 h-8 animate-spin text-[#8b5cf6]" />
                <span className="text-xs font-semibold uppercase tracking-wider animate-pulse">
                  Đang tải danh sách dự án...
                </span>
              </div>
            ) : projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-[#9ca3af]">
                <div className="w-14 h-14 bg-[#111827] border border-white/5 rounded-full flex items-center justify-center text-[#6b7280] mb-4">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-white mb-1">Chưa có dự án nào</h4>
                <p className="text-xs max-w-xs leading-relaxed mb-6 text-[#6b7280]">
                  Tạo dự án đầu tiên của bạn ngay bây giờ để bắt đầu xây dựng phân cảnh & kịch bản phim.
                </p>
                <button
                  onClick={() => setViewMode("create")}
                  className="bg-[#111827] hover:bg-[#1f2937] border border-white/5 hover:border-[#8b5cf6]/40 text-xs px-5 py-2.5 rounded-xl text-white font-semibold transition-colors"
                >
                  Tạo Dự Án Mới
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => router.push(`/project/${proj.id}/story`)}
                    className="group relative bg-[#111827]/40 hover:bg-[#111827]/80 border border-white/5 hover:border-[#8b5cf6]/40 rounded-2xl p-5 cursor-pointer text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between h-40"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-3">
                        <h3 className="font-heading font-bold text-base text-white group-hover:text-[#8b5cf6] transition-colors line-clamp-1">
                          {proj.name}
                        </h3>
                        <button
                          onClick={(e) => handleDeleteProject(proj.id, e)}
                          className="text-[#6b7280] hover:text-[#ef4444] p-1.5 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                          title="Xóa dự án"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#9ca3af] mt-1.5 line-clamp-2 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4 text-[10px] text-[#6b7280] font-semibold">
                      <span>{(proj.storyboard || []).length} Phân cảnh</span>
                      <span className="flex items-center gap-1 text-[#8b5cf6] group-hover:text-[#06b6d4] transition-colors">
                        Mở dự án <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#0b0f1d]/40 border border-white/5 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-md flex flex-col gap-6 max-w-xl mx-auto w-full animate-in zoom-in-95 duration-200">
            <h2 className="text-lg font-bold flex items-center gap-2 border-b border-white/5 pb-4 text-left">
              <FolderPlus className="w-5 h-5 text-[#8b5cf6]" />
              <span>Tạo Dự Án Làm Việc Mới</span>
            </h2>

            <form onSubmit={handleCreateProject} className="flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">
                  Tên Dự Án
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full bg-[#111827]/60 border border-white/5 hover:border-[#8b5cf6]/40 focus:border-[#8b5cf6] text-sm px-4 py-3 rounded-xl text-white outline-none transition-all"
                  placeholder="e.g. Quảng cáo robot lau nhà, Phim ngắn viễn tưởng..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">
                  Mô Tả Dự Án
                </label>
                <textarea
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  className="w-full h-24 bg-[#111827]/60 border border-white/5 hover:border-[#8b5cf6]/40 focus:border-[#8b5cf6] text-sm p-4 rounded-xl text-white outline-none resize-none transition-all"
                  placeholder="Nhập mục tiêu, phong cách hoặc mô tả ngắn gọn..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("list");
                    setProjectName("");
                    setProjectDesc("");
                  }}
                  className="bg-[#111827] hover:bg-[#1f2937] border border-white/5 text-xs px-5 py-3 rounded-xl text-white font-semibold transition-colors"
                >
                  Quay Lại
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !projectName.trim()}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-xs px-6 py-3 rounded-xl text-white font-bold transition-all disabled:opacity-50 active:scale-95 shadow-lg"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang tạo...</span>
                    </>
                  ) : (
                    <span>Bắt đầu dự án mới</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
