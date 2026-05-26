// src/app/components/WorkflowStepper.tsx
"use client";
import { BookOpen, Palette } from "lucide-react";
import { useProject } from "../project/[id]/layout"; // Adjust import path if needed

export default function WorkflowStepper() {
  const { storyMode, setStoryMode } = useProject();

  const steps = [
    { key: "outline", label: "Story", icon: <BookOpen className="w-5 h-5" /> },
    { key: "concept", label: "Concept", icon: <Palette className="w-5 h-5" /> }
  ];

  return (
    <nav className="flex flex-col gap-4 p-4 bg-black/30 backdrop-blur-lg rounded-lg border border-white/5 min-w-[180px]">
      {steps.map(s => (
        <button
          key={s.key}
          onClick={() => setStoryMode(s.key as any)}
          className={`flex items-center gap-3 px-3 py-2 rounded transition-colors 
            ${storyMode === s.key ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5"}`}
        >
          {s.icon}
          <span className="font-medium text-sm">{s.label}</span>
        </button>
      ))}
    </nav>
  );
}
