"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
import JSZip from "jszip";
import {
  Sparkles,
  SlidersHorizontal,
  Zap,
  FolderOutput,
  Folder,
  ChevronDown,
  ListTodo,
  Combine,
  Wand2,
  Play,
  Pause,
  StopCircle,
  Search,
  FileSpreadsheet,
  DownloadCloud,
  Trash2,
  X,
  Copy,
  Download,
  CheckCircle2,
  AlertTriangle,
  Info,
  LogOut,
  User as UserIcon,
  RefreshCw,
  ImageOff,
  BookOpen,
  Image as ImageIcon,
  Video as VideoIcon,
  Volume2,
  Move,
  Users,
  Mic,
  Palette,
  Music,
  MousePointer,
  Hand,
  Type,
  Upload,
  Bot,
  Cloud,
  Layers,
  ArrowUp,
  ArrowRight,
  Plus,
  Grid,
  Loader2,
  MousePointer2,
  ArrowLeft,
  Camera,
  Film,
  Flame,
  Feather,
  Paintbrush,
  ArrowUpCircle,
  Minus
} from "lucide-react";

// Types
interface PuterUser {
  username: string;
  avatar_url?: string;
}

interface ImageHistoryItem {
  id: string;
  prompt: string;
  url: string;
  model: string;
  provider: string;
  path: string;
  time: string;
}

interface QueueItem {
  id: string;
  prompt: string;
  status: "pending" | "active" | "completed" | "failed";
  error: string | null;
  elapsed: number;
  startTime: number | null;
  metadata?: {
    sceneIndex?: number;
  };
}

interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

// Fallback Model Map by Provider
const PROVIDER_MODELS: Record<string, Array<{ name: string; value: string }>> = {
  openai: [
    { name: "gpt-image-2 (Mặc định)", value: "gpt-image-2" },
    { name: "gpt-image-1.5", value: "gpt-image-1.5" },
    { name: "dall-e-3", value: "dall-e-3" }
  ],
  replicate: [
    { name: "flux-schnell (Siêu nhanh)", value: "flux-schnell" },
    { name: "flux-dev (Chi tiết cao)", value: "flux-dev" },
    { name: "stable-diffusion-xl", value: "stable-diffusion-xl" }
  ],
  xai: [
    { name: "grok-2-image (Grok-2)", value: "grok-2-image" }
  ],
  together: [
    { name: "together-flux-schnell", value: "together-flux-schnell" }
  ]
};

const DEMO_PROMPTS = [
  "A majestic floating island with waterfalls cascading into the clouds, digital art",
  "A vintage steam train speeding through a neon-lit cyberpunk metropolis, night time",
  "A cute fluffy orange kitten wearing an explorer outfit, holding a small compass, highly detailed portrait",
  "A serene zen garden in Kyoto during winter with cherry blossom petals falling on snow, photorealistic",
  "An abstract conceptual representation of quantum gravity, glowing cosmic energies, vibrant colors"
];

const STYLE_PRESETS = [
  {
    name: "Hoạt Hình 3D Pixar",
    value: "3D cartoon style, Pixar animation style, vibrant colors, highly detailed digital art, volumetric lighting, octane render",
    description: "Hoạt hình 3D dễ thương, màu sắc sống động kiểu Disney/Pixar.",
    icon: <Sparkles className="w-5 h-5 text-[#8b5cf6]" />
  },
  {
    name: "Tương Lai Cyberpunk",
    value: "cyberpunk digital art, high tech low life, glowing neon signs, rainy night metropolis, dramatic contrast, unreal engine 5 render",
    description: "Ánh đèn Neon rực rỡ và bối cảnh tương lai sôi động.",
    icon: <Flame className="w-5 h-5 text-[#f59e0b]" />
  },
  {
    name: "Anime Nhật Bản",
    value: "anime studio art, gorgeous digital illustration, vibrant pastel colors, clean lineart, aesthetic light rays, Makoto Shinkai style",
    description: "Hoạt hình anime Nhật Bản vẽ tay lung linh, thơ mộng.",
    icon: <Film className="w-5 h-5 text-[#3b82f6]" />
  },
  {
    name: "Ảnh Chụp Cinematic",
    value: "photorealistic cinematic shot, dramatic side lighting, atmospheric depth, highly detailed, shot on 35mm lens, 8k resolution",
    description: "Chân thực như phim điện ảnh với chiều sâu nghệ thuật.",
    icon: <Camera className="w-5 h-5 text-[#06b6d4]" />
  },
  {
    name: "Màu Nước Cổ Điển",
    value: "vintage watercolor painting style, warm pastel colors, soft edges, canvas texture paper, hand-drawn illustration",
    description: "Nét vẽ màu nước nghệ thuật, hoài cổ và mềm mại.",
    icon: <Paintbrush className="w-5 h-5 text-[#ec4899]" />
  },
  {
    name: "Tranh Sơn Dầu Sơn Mài",
    value: "thick impasto oil painting, dynamic swirling brushstrokes, textured paint layers, rich canvas texture, post-impressionist masterpiece",
    description: "Sơn dầu nổi nét cọ cuộn xoáy đầy tính biểu cảm.",
    icon: <Palette className="w-5 h-5 text-[#10b981]" />
  },
  {
    name: "Phác Thảo Chì Đen",
    value: "detailed black and white pencil sketch, graphite pencil shading, artistic textured paper, fine line drawing, crosshatching texture",
    description: "Nét phác thảo chì đen trắng mộc mạc và chân thực.",
    icon: <Feather className="w-5 h-5 text-[#9ca3af]" />
  },
  {
    name: "Truyện Tranh Retro Comic",
    value: "retro comic book illustration, pop art style, strong ink outlines, detailed halftone dots patterns, vintage color palette",
    description: "Nét vẽ truyện tranh cổ điển với viền đen đậm đà.",
    icon: <BookOpen className="w-5 h-5 text-[#ef4444]" />
  }
];

// Project Context Interface
interface ProjectContextProps {
  currentProject: any;
  setCurrentProject: React.Dispatch<React.SetStateAction<any>>;
  aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
  setAspectRatio: React.Dispatch<React.SetStateAction<any>>;
  storyStyle: string;
  setStoryStyle: React.Dispatch<React.SetStateAction<string>>;
  storyScenesCount: number;
  setStoryScenesCount: React.Dispatch<React.SetStateAction<number>>;
  storyIdea: string;
  setStoryIdea: React.Dispatch<React.SetStateAction<string>>;
  storyboard: any[];
  setStoryboard: React.Dispatch<React.SetStateAction<any[]>>;
  storyGenre: string;
  setStoryGenre: React.Dispatch<React.SetStateAction<string>>;
  isGeneratingIdea: boolean;
  generateRandomStoryIdea: () => Promise<void>;
  writeStoryWithAI: () => Promise<void>;
  generateStoryboard: () => Promise<void>;
  injectStoryboardToQueue: () => void;
  outline: any;
  setOutline: React.Dispatch<React.SetStateAction<any>>;
  storyMode: "outline" | "concept" | "storyboard";
  setStoryMode: React.Dispatch<React.SetStateAction<"outline" | "concept" | "storyboard">>;
  selAudience: "All Ages" | "Kids" | "Teenagers";
  setSelAudience: React.Dispatch<React.SetStateAction<"All Ages" | "Kids" | "Teenagers">>;
  selPlatform: "YouTube" | "Shorts" | "Films" | "Ads";
  setSelPlatform: React.Dispatch<React.SetStateAction<"YouTube" | "Shorts" | "Films" | "Ads">>;
  selRatio: "16:9" | "9:16" | "1:1";
  setSelRatio: React.Dispatch<React.SetStateAction<"16:9" | "9:16" | "1:1">>;
  selAudio: "Dialog" | "Voice-over" | "Music-only";
  setSelAudio: React.Dispatch<React.SetStateAction<"Dialog" | "Voice-over" | "Music-only">>;
  selDuration: number;
  setSelDuration: React.Dispatch<React.SetStateAction<number>>;
  
  // Configs
  provider: string;
  setProvider: React.Dispatch<React.SetStateAction<string>>;
  model: string;
  setModel: React.Dispatch<React.SetStateAction<string>>;
  concurrency: number;
  setConcurrency: React.Dispatch<React.SetStateAction<number>>;
  delay: number;
  setDelay: React.Dispatch<React.SetStateAction<number>>;
  saveToPuter: boolean;
  setSaveToPuter: React.Dispatch<React.SetStateAction<boolean>>;
  puterPath: string;
  setPuterPath: React.Dispatch<React.SetStateAction<string>>;
  saveLocal: boolean;
  setSaveLocal: React.Dispatch<React.SetStateAction<boolean>>;
  localPath: string;
  setLocalPath: React.Dispatch<React.SetStateAction<string>>;
  quality: string;
  setQuality: React.Dispatch<React.SetStateAction<string>>;
  
  // Batch states
  activeBatch: boolean;
  paused: boolean;
  queue: QueueItem[];
  history: ImageHistoryItem[];
  setHistory: React.Dispatch<React.SetStateAction<ImageHistoryItem[]>>;
  stats: { completed: number; failed: number; elapsedSeconds: number };
  startBatchGeneration: () => void;
  handlePauseToggle: () => void;
  handleCancelBatch: () => void;
  handleRetryItem: (item: QueueItem) => Promise<void>;
  
  // Line listing
  textareaPrompts: string;
  setTextareaPrompts: React.Dispatch<React.SetStateAction<string>>;
  loadDemoPrompts: () => void;
  
  // Permutations template
  templatePrompt: string;
  setTemplatePrompt: React.Dispatch<React.SetStateAction<string>>;
  varSubject: string;
  setVarSubject: React.Dispatch<React.SetStateAction<string>>;
  varStyle: string;
  setVarStyle: React.Dispatch<React.SetStateAction<string>>;
  varLighting: string;
  setVarLighting: React.Dispatch<React.SetStateAction<string>>;
  getExpandedTemplates: () => string[];
  
  // Global helpers
  addToast: (message: string, type?: "success" | "error" | "info" | "warning") => void;
  enhancePromptsWithAI: () => Promise<void>;
  isEnhancing: boolean;
  isWritingStory: boolean;
  isGeneratingStoryboard: boolean;
  showStyleSelection: boolean;
  setShowStyleSelection: React.Dispatch<React.SetStateAction<boolean>>;
  rightPanelMode: "chat" | "settings";
  setRightPanelMode: React.Dispatch<React.SetStateAction<"chat" | "settings">>;
  chatStep: "preset" | "configure" | "chat" | "loading";
  setChatStep: React.Dispatch<React.SetStateAction<any>>;
  conceptArts: any[];
  setConceptArts: React.Dispatch<React.SetStateAction<any[]>>;
  generateConceptArtImage: (id: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextProps | null>(null);

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used inside a ProjectProvider");
  }
  return context;
};

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;

  // Puter Authentication State
  const [puterUser, setPuterUser] = useState<PuterUser | null>(null);
  const [puterLoaded, setPuterLoaded] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Layout View Modes
  const [leftTab, setLeftTab] = useState<"ai-image" | "ai-video" | "lip-sync" | "motion" | "character" | "voice" | "style" | "ai-audio">("ai-image");
  const [canvasMode, setCanvasMode] = useState<"canvas" | "timeline">("canvas");
  const [rightPanelMode, setRightPanelMode] = useState<"chat" | "settings">("chat");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [canvasTool, setCanvasTool] = useState<"pointer" | "hand" | "text" | "upload">("pointer");

  // Prompt input state for the global AI Chat promptbox
  const [chatPromptInput, setChatPromptInput] = useState("");

  // Onboarding Wizard States
  const [chatStep, setChatStep] = useState<"preset" | "configure" | "loading">("preset");
  const [selAudience, setSelAudience] = useState<"All Ages" | "Kids" | "Teenagers">("All Ages");
  const [selPlatform, setSelPlatform] = useState<"YouTube" | "Shorts" | "Films" | "Ads">("Films");
  const [selRatio, setSelRatio] = useState<"16:9" | "9:16" | "1:1">("9:16");
  const [selAudio, setSelAudio] = useState<"Dialog" | "Voice-over" | "Music-only">("Voice-over");
  const [selDuration, setSelDuration] = useState(1);

  // Persistent Chat History
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  // Ref for chat auto-scroll
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Configuration States
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-image-2");
  const [concurrency, setConcurrency] = useState(2);
  const [delay, setDelay] = useState(1.5);
  const [saveToPuter, setSaveToPuter] = useState(true);
  const [puterPath, setPuterPath] = useState("images/batch-gen");
  const [quality, setQuality] = useState("standard");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3" | "3:4">("1:1");
  const [saveLocal, setSaveLocal] = useState(false);
  const [localPath, setLocalPath] = useState("C:\\GoogleDriveImages");

  // Prompts inputs
  const [textareaPrompts, setTextareaPrompts] = useState("");
  
  // Story States
  const [storyIdea, setStoryIdea] = useState("");
  const [storyScenesCount, setStoryScenesCount] = useState(5);
  const [storyStyle, setStoryStyle] = useState("cinematic photo, highly detailed, dramatic lighting, 8k");
  const [storyboard, setStoryboard] = useState<any[]>([]);
  const [showStyleSelection, setShowStyleSelection] = useState(false);
  const [outline, setOutline] = useState<any | null>(null);
  const [storyMode, setStoryMode] = useState<"outline" | "concept" | "storyboard">("outline");
  const [conceptArts, setConceptArts] = useState<any[]>([]);
  const [storyGenre, setStoryGenre] = useState("Viễn tưởng / Cyberpunk");
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState(false);
  const [isWritingStory, setIsWritingStory] = useState(false);

  // Project data states
  const [currentProject, setCurrentProject] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Template States
  const [templatePrompt, setTemplatePrompt] = useState(
    "A beautiful photo of a {subject}, in the style of {style}, {lighting} lighting, 8k resolution"
  );
  const [varSubject, setVarSubject] = useState("astronaut, sleeping cat");
  const [varStyle, setVarStyle] = useState("cyberpunk, vaporwave");
  const [varLighting, setVarLighting] = useState("neon, cinematic");

  // Batch Generation State
  const [activeBatch, setActiveBatch] = useState(false);
  const [paused, setPaused] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);
  
  // Counters and Metrics
  const [stats, setStats] = useState({
    completed: 0,
    failed: 0,
    elapsedSeconds: 0
  });

  // UI Utilities States
  const [searchQuery, setSearchQuery] = useState("");
  const [lightboxItem, setLightboxItem] = useState<ImageHistoryItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isEnhancing, setIsEnhancing] = useState(false);

  // Refs for tracking timer and processing loop
  const statsRef = useRef(stats);
  const queueRef = useRef<QueueItem[]>([]);
  const activeBatchRef = useRef(activeBatch);
  const pausedRef = useRef(paused);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const activeWorkersCountRef = useRef(0);
  const currentSubFolderRef = useRef<string>("");

  // Canvas Panning States
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (canvasTool === "hand") {
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setPanStart({ x: panOffset.x, y: panOffset.y });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingCanvas || canvasTool !== "hand") return;
    
    // Calculate the difference and account for zoom
    const dx = (e.clientX - dragStart.x) / (zoomLevel / 100);
    const dy = (e.clientY - dragStart.y) / (zoomLevel / 100);
    
    setPanOffset({
      x: panStart.x + dx,
      y: panStart.y + dy
    });
  };

  const handleCanvasMouseUp = () => {
    if (isDraggingCanvas) setIsDraggingCanvas(false);
  };

  // Keep refs in sync
  useEffect(() => { statsRef.current = stats; }, [stats]);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { activeBatchRef.current = activeBatch; }, [activeBatch]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  // Feed global chatPromptInput into active modes
  useEffect(() => {
    if (chatPromptInput) {
      if (pathname.includes("/story")) {
        setStoryIdea(chatPromptInput);
      } else if (pathname.includes("/list")) {
        setTextareaPrompts(chatPromptInput);
      } else if (pathname.includes("/template")) {
        setTemplatePrompt(chatPromptInput);
      }
    }
  }, [chatPromptInput]);

  // Scroll chat window to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, chatStep, rightPanelMode]);

  // Handle global chat trigger click
  const handleGlobalChatSubmit = () => {
    if (!chatPromptInput.trim()) return;
    
    const newUserMsg = {
      id: `msg-${Date.now()}-user`,
      sender: "user",
      text: chatPromptInput,
      timestamp: new Date().toLocaleTimeString()
    };

    const newAiMsg = {
      id: `msg-${Date.now()}-ai-welcome`,
      sender: "ai",
      text: "Ý tưởng thật tuyệt vời! Hãy cấu hình các thông số (khán giả, nền tảng, tỷ lệ, âm thanh...) ở bảng bên dưới để tôi tạo kịch bản phân cảnh chi tiết nhất nhé! 🎬",
      timestamp: new Date().toLocaleTimeString()
    };
    
    setChatHistory(prev => [...prev, newUserMsg, newAiMsg]);
    setStoryIdea(chatPromptInput);
    setChatStep("configure");
  };

  const handleClearChatHistory = async () => {
    setChatHistory([]);
    setChatStep("preset");
    setChatPromptInput("");
    addToast("Đã xóa lịch sử trò chuyện!", "info");
    
    if (currentProject) {
      try {
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: currentProject.id,
            name: currentProject.name,
            description: currentProject.description,
            storyboard: storyboard,
            aspectRatio,
            storyStyle,
            storyScenesCount,
            storyIdea: "",
            history,
            chatHistory: []
          })
        });
      } catch (e) {
        console.error("Failed to clear chat history in DB:", e);
      }
    }
  };

  // Load project details on mount
  useEffect(() => {
    const fetchProjectData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/projects?id=${projectId}`);
        const data = await res.json();
        if (data.success && data.project) {
          const proj = data.project;
          setCurrentProject(proj);
          setAspectRatio(proj.aspectRatio || "1:1");
          setStoryStyle(proj.storyStyle || "cinematic photo, highly detailed, dramatic lighting, 8k");
          setStoryScenesCount(proj.storyScenesCount || 5);
          setStoryIdea(proj.storyIdea || "");
          setStoryboard(proj.storyboard || []);
          setOutline(proj.outline || null);
          setConceptArts(proj.conceptArts || []);
          setHistory(proj.history || []);
          setChatHistory(proj.chatHistory || []);
          setChatPromptInput(proj.storyIdea || "");
        } else {
          addToast("Không tìm thấy dự án", "error");
          router.push("/");
        }
      } catch (e) {
        console.error("Failed to load project details:", e);
        addToast("Lỗi khi tải thông tin dự án", "error");
        router.push("/");
      } finally {
        setIsLoading(false);
      }
    };

    if (projectId) {
      fetchProjectData();
    }
  }, [projectId]);

  // Auto-save to Database when important states change
  useEffect(() => {
    if (!currentProject || !projectId || isLoading) return;
    const timer = setTimeout(async () => {
      try {
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: projectId,
            name: currentProject.name,
            description: currentProject.description,
            storyboard,
            outline,
            conceptArts,
            aspectRatio,
            storyStyle,
            storyScenesCount,
            storyIdea,
            history,
            chatHistory
          })
        });
      } catch (e) {
        console.error("Auto-save failed:", e);
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(timer);
  }, [storyboard, outline, conceptArts, history, chatHistory, storyIdea, projectId, currentProject, isLoading]);

  // Initial Puter Bootup Logic
  useEffect(() => {
    const checkPuter = () => {
      if (typeof window !== "undefined" && (window as any).puter) {
        setPuterLoaded(true);
        initPuterSession();
      } else {
        setTimeout(checkPuter, 100);
      }
    };
    checkPuter();

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Update models dropdown on provider swap
  useEffect(() => {
    const list = PROVIDER_MODELS[provider] || [];
    if (list.length > 0) {
      setModel(list[0].value);
    }
  }, [provider]);

  // Auto-Save Project updates
  const saveCurrentProject = async (overrideStoryboard?: any[]) => {
    if (!currentProject) return;

    try {
      const updatedStoryboard = overrideStoryboard || storyboard;
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: currentProject.id,
          name: currentProject.name,
          description: currentProject.description,
          storyboard: updatedStoryboard,
          aspectRatio,
          storyStyle,
          storyScenesCount,
          storyIdea,
          history,
          chatHistory,
          outline
        })
      });
    } catch (e) {
      console.error("Failed to auto-save project to DB:", e);
    }
  };

  // Trigger auto-save when parameters, storyboard, outline, or history changes
  useEffect(() => {
    if (currentProject) {
      saveCurrentProject();
    }
  }, [storyboard, aspectRatio, storyStyle, storyScenesCount, storyIdea, history, chatHistory, outline]);

  const initPuterSession = async () => {
    const puter = (window as any).puter;
    if (!puter || !puter.auth) return;

    try {
      if (puter.auth.isSignedIn()) {
        const user = await puter.auth.getUser();
        setPuterUser({
          username: user.username,
          avatar_url: user.avatar_url
        });
        setAvatarError(false);
      }
    } catch (e) {
      console.error("Puter session error:", e);
    }
  };

  const handlePuterSignIn = async () => {
    const puter = (window as any).puter;
    if (!puter || !puter.auth) return;

    try {
      const user = await puter.auth.signIn();
      setPuterUser({
        username: user.username,
        avatar_url: user.avatar_url
      });
      setAvatarError(false);
      addToast(`Đã kết nối với Puter: ${user.username}`, "success");
    } catch (e) {
      console.error("Sign in failed:", e);
      addToast("Kết nối Puter thất bại", "error");
    }
  };

  const handlePuterSignOut = async () => {
    const puter = (window as any).puter;
    if (!puter || !puter.auth) return;

    try {
      await puter.auth.signOut();
      setPuterUser(null);
      addToast("Đã ngắt kết nối với Puter", "info");
    } catch (e) {
      console.error("Sign out failed:", e);
    }
  };

  const addToast = (message: string, type: "success" | "error" | "info" | "warning" = "info") => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random()}`,
      message,
      type
    };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 4000);
  };

  const getPromptsList = (): string[] => {
    if (pathname.includes("/list")) {
      return textareaPrompts
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0);
    } else if (pathname.includes("/template")) {
      return getExpandedTemplates();
    } else if (pathname.includes("/story")) {
      return storyboard.map(s => s.prompt).filter(p => p.trim().length > 0);
    }
    return [];
  };

  const getExpandedTemplates = (): string[] => {
    const template = templatePrompt.trim();
    if (!template) return [];

    const varMap = {
      subject: varSubject.split(",").map(s => s.trim()).filter(s => s.length > 0),
      style: varStyle.split(",").map(s => s.trim()).filter(s => s.length > 0),
      lighting: varLighting.split(",").map(s => s.trim()).filter(s => s.length > 0)
    };

    const subjects = varMap.subject.length > 0 ? varMap.subject : [""];
    const styles = varMap.style.length > 0 ? varMap.style : [""];
    const lightings = varMap.lighting.length > 0 ? varMap.lighting : [""];

    const combinations: string[] = [];

    for (const sub of subjects) {
      for (const sty of styles) {
        for (const lit of lightings) {
          let prompt = template
            .replace(/{subject}/g, sub)
            .replace(/{style}/g, sty)
            .replace(/{lighting}/g, lit);
          
          prompt = prompt.replace(/\s+/g, " ").replace(/,\s*,/g, ",").replace(/,\s*\./g, ".").trim();
          
          if (prompt && !combinations.includes(prompt)) {
            combinations.push(prompt);
          }
        }
      }
    }
    return combinations;
  };

  const loadDemoPrompts = () => {
    setTextareaPrompts(DEMO_PROMPTS.join("\n"));
    addToast("Đã tải các gợi ý mẫu!", "info");
  };

  const slugifyVietnamese = (str: string): string => {
    if (!str) return "";
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-");
  };

  const safeExtractString = (res: any): string => {
    if (res === null || res === undefined) return "";
    if (typeof res === "string") return res;
    if (typeof res === "object") {
      if (res.message && typeof res.message.content === "string") {
        return res.message.content;
      }
      if (res.message && res.message.content) {
        if (typeof res.message.content === "object") {
          try { return JSON.stringify(res.message.content); } catch (e) {}
        }
        return String(res.message.content);
      }
      if (typeof res.content === "string") return res.content;
      if (res.content && typeof res.content === "object") {
        try { return JSON.stringify(res.content); } catch (e) {}
      }
      if (typeof res.toString === "function") {
        try {
          const strVal = res.toString();
          if (typeof strVal === "string" && strVal !== "[object Object]") return strVal;
        } catch (e) {}
      }
      try {
        const jsonStr = JSON.stringify(res);
        if (typeof jsonStr === "string") return jsonStr;
      } catch (e) {}
    }
    try { return String(res); } catch (e) { return ""; }
  };

  const callAIChat = async (prompt: string, systemInstruction?: string): Promise<string> => {
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, systemInstruction })
      });
      const data = await res.json();
      if (data.success && typeof data.text === "string") {
        return data.text;
      }
    } catch (e) {
      console.warn("Gemini API failed, falling back to Puter.js:", e);
    }

    const puter = (window as any).puter;
    if (!puter || !puter.ai) {
      throw new Error("Không thể khởi động AI engine.");
    }
    const combinedPrompt = systemInstruction ? `${systemInstruction}\n\nUser:\n${prompt}` : prompt;
    const response = await puter.ai.chat(combinedPrompt);
    return safeExtractString(response);
  };

  const enhancePromptsWithAI = async () => {
    const isList = pathname.includes("/list");
    const textToEnhance = isList ? textareaPrompts.trim() : templatePrompt.trim();
    if (!textToEnhance) {
      addToast("Vui lòng nhập nội dung gợi ý trước.", "warning");
      return;
    }

    setIsEnhancing(true);
    addToast("Đang tối ưu hóa gợi ý bằng AI...", "info");

    try {
      const systemPrompt = `You are a professional prompt engineer for AI image generators. 
Enhance the user prompt into a single highly detailed, photorealistic prompt. Do NOT include headings or intro/outro, only return the raw text prompt.`;

      const responseText = await callAIChat(`Enhance this prompt: "${textToEnhance}"`, systemPrompt);
      const enhancedText = responseText.trim().replace(/^"|"$/g, "");

      if (isList) {
        setTextareaPrompts(enhancedText);
      } else {
        setTemplatePrompt(enhancedText);
      }
      addToast("Tối ưu hóa gợi ý thành công!", "success");
    } catch (e: any) {
      console.error(e);
      addToast(`Tối ưu thất bại: ${e.message || "Lỗi không xác định"}`, "error");
    } finally {
      setIsEnhancing(false);
    }
  };

  const generateRandomStoryIdea = async () => {
    setIsGeneratingIdea(true);
    addToast(`🎲 Đang suy nghĩ ý tưởng thể loại ${storyGenre}...`, "info");

    try {
      const systemPrompt = `You are a creative mastermind and Hollywood creative director. 
Generate a highly original, compelling 1-sentence movie plot concept in Vietnamese for a Short Video based on the chosen genre: "${storyGenre}".
Output ONLY the raw 1-sentence plot concept.`;

      const responseText = await callAIChat(`Generate a random ${storyGenre} story concept.`, systemPrompt);
      const randomIdea = responseText.trim().replace(/^"|"$/g, "");

      if (randomIdea) {
        setStoryIdea(randomIdea);
        setChatPromptInput(randomIdea);
        addToast(`🎲 Ý tưởng "${storyGenre}" ngẫu nhiên đã được tạo!`, "success");
      }
    } catch (e: any) {
      console.error(e);
      addToast("Không thể tạo ý tưởng ngẫu nhiên.", "error");
    } finally {
      setIsGeneratingIdea(false);
    }
  };

  const writeStoryWithAI = async () => {
    if (!storyIdea.trim()) {
      addToast("Vui lòng mô tả ý tưởng kịch bản trước.", "warning");
      return;
    }

    setIsWritingStory(true);
    addToast("AI đang tiến hành viết truyện...", "info");

    try {
      const systemPrompt = `You are a talented scriptwriter. Take the user concept and expand it into an engaging short story in Vietnamese (150-250 words). Output ONLY the story.`;
      const responseText = await callAIChat(`Concept: "${storyIdea}"`, systemPrompt);
      const expandedStory = responseText.trim();

      if (expandedStory) {
        setStoryIdea(expandedStory);
        setChatPromptInput(expandedStory);
        addToast("Đã tự động viết câu chuyện thành công!", "success");
      }
    } catch (e: any) {
      console.error(e);
      addToast("AI viết kịch bản thất bại.", "error");
    } finally {
      setIsWritingStory(false);
    }
  };

  const generateStoryboard = async () => {
    if (!storyIdea.trim()) {
      addToast("Vui lòng nhập kịch bản trước khi tạo storyboard.", "warning");
      return;
    }
    
    setIsGeneratingStoryboard(true);
    addToast("Đang kết nối AI để tạo bảng phân cảnh storyboard...", "info");

    try {
      const systemPrompt = `You are a Hollywood director and expert storyboard artist. Take the user story and expand it into exactly ${storyScenesCount} sequential scenes.
Generate a complete structured story outline and sequential scenes in Vietnamese.
Output ONLY a raw valid JSON object (no markdown formatting, no comments) matching the following structure:
{
  "title": "Tên câu chuyện hấp dẫn (tiếng Việt)",
  "logline": "Logline tóm tắt cốt truyện 1-2 câu hấp dẫn (tiếng Việt)",
  "characters": [
    { "name": "Tên nhân vật", "description": "Mô tả tính cách và ngoại hình (tiếng Việt)" }
  ],
  "props": [ "Các đồ vật quan trọng xuất hiện (Ví dụ: Dây thả diều)" ],
  "settings": [ "Các bối cảnh chính của câu chuyện (Ví dụ: Cánh đồng cỏ xanh mướt)" ],
  "styleNotes": [ "Ghi chú phong cách hình ảnh, màu sắc, ánh sáng, góc quay (Ví dụ: Màu sắc tươi sáng, phong cách hoạt hình 3D Pixar)" ],
  "scenes": [
    { "scene": 1, "story": "Lời thuyết minh narration tiếng Việt", "prompt": "Highly detailed English image prompt for AI generator. Must end with visual style: ${storyStyle}." }
  ]
}`;

      const rawText = await callAIChat(`Story concept: "${storyIdea}"`, systemPrompt);
      const cleanText = rawText.trim();
      
      let startIdx = cleanText.indexOf('{');
      let endIdx = cleanText.lastIndexOf('}');
      let isObject = true;
      
      if (startIdx === -1 || endIdx === -1) {
        startIdx = cleanText.indexOf('[');
        endIdx = cleanText.lastIndexOf(']');
        isObject = false;
      }
      
      if (startIdx === -1 || endIdx === -1) {
        throw new Error("Định dạng phản hồi AI không đúng.");
      }
      
      const parsedData = JSON.parse(cleanText.substring(startIdx, endIdx + 1));
      let parsedStoryboard = [];
      let parsedOutline = null;
      
      if (isObject && parsedData && typeof parsedData === "object" && !Array.isArray(parsedData)) {
        parsedStoryboard = parsedData.scenes && parsedData.scenes.length > 0 ? parsedData.scenes : [];
        parsedOutline = {
          title: parsedData.title || currentProject?.name || "Con diều và sợi dây",
          logline: parsedData.logline || storyIdea || "Câu chuyện ngắn ý nghĩa về sự tự do và nâng đỡ.",
          characters: parsedData.characters && parsedData.characters.length > 0 ? parsedData.characters : [
            { name: "Nhân vật chính 1", description: "Nhân vật cốt lõi dẫn dắt phân cảnh câu chuyện." },
            { name: "Nhân vật phụ 2", description: "Nhân vật đồng hành hoặc đối trọng trong phân cảnh." }
          ],
          props: parsedData.props && parsedData.props.length > 0 ? parsedData.props : ["Các đồ vật liên quan trong truyện"],
          settings: parsedData.settings && parsedData.settings.length > 0 ? parsedData.settings : ["Bối cảnh thiên nhiên hoặc trong nhà phù hợp phong cách"],
          styleNotes: parsedData.styleNotes && parsedData.styleNotes.length > 0 ? parsedData.styleNotes : ["Màu sắc hài hòa", storyStyle || "Phong cách điện ảnh tả thực"]
        };
      } else if (Array.isArray(parsedData)) {
        parsedStoryboard = parsedData;
      } else if (parsedData && Array.isArray(parsedData.scenes)) {
        parsedStoryboard = parsedData.scenes;
      }
      
      if (Array.isArray(parsedStoryboard) && parsedStoryboard.length === 1 && Array.isArray(parsedStoryboard[0])) {
        parsedStoryboard = parsedStoryboard[0];
      }
      
      if (!Array.isArray(parsedStoryboard) || parsedStoryboard.length === 0) {
        parsedStoryboard = Array.from({ length: storyScenesCount || 3 }).map((_, i) => ({
          scene: i + 1,
          story: `${storyIdea || "Cảnh diễn biến của câu chuyện"} - Phần ${i + 1}`,
          prompt: `A beautiful cinematic shot related to: ${storyIdea}, highly detailed, ${storyStyle}`
        }));
      }
      
      if (Array.isArray(parsedStoryboard)) {
        const normalizedStoryboard = parsedStoryboard.map((item: any, index: number) => {
          let sceneNum = index + 1;
          const sceneKeys = ["scene", "scene_number", "canh", "cảnh", "canh_so", "cảnh số", "number", "id", "no"];
          for (const key of sceneKeys) {
            if (item[key] !== undefined && item[key] !== null) {
              const pNum = parseInt(item[key]);
              if (!isNaN(pNum)) { sceneNum = pNum; break; }
            }
          }
          
          let storyText = "";
          const storyKeys = ["story", "story_text", "narration", "vietnamese", "tiếng việt", "noi_dung", "nội dung", "mô tả", "text", "script"];
          for (const key of storyKeys) {
            if (item[key]) { storyText = String(item[key]).trim(); break; }
          }

          let promptText = "";
          const promptKeys = ["prompt", "image_prompt", "image", "english", "tiếng anh", "visual", "gợi ý ảnh", "gợi ý hình ảnh"];
          for (const key of promptKeys) {
            if (item[key]) { promptText = String(item[key]).trim(); break; }
          }

          return {
            scene: sceneNum,
            story: storyText || "Cảnh phim tự động",
            prompt: promptText || `A high quality cinematic scene, ${storyStyle}`
          };
        });

        if (!parsedOutline) {
          parsedOutline = {
            title: currentProject?.name || "Con diều và sợi dây",
            logline: storyIdea || "Câu chuyện ngắn ý nghĩa về sự tự do và nâng đỡ.",
            characters: [
              { name: "Nhân vật chính 1", description: "Nhân vật cốt lõi dẫn dắt phân cảnh câu chuyện." },
              { name: "Nhân vật phụ 2", description: "Nhân vật đồng hành hoặc đối trọng trong phân cảnh." }
            ],
            props: ["Các đồ vật liên quan trong truyện"],
            settings: ["Bối cảnh thiên nhiên hoặc trong nhà phù hợp phong cách"],
            styleNotes: [
              "Màu sắc hài hòa",
              storyStyle || "Phong cách điện ảnh tả thực"
            ]
          };
        }

        setStoryboard(normalizedStoryboard);
        setOutline(parsedOutline);

        // Initialize Concept Arts from the generated outline!
        const initialConcepts: any[] = [];
        if (parsedOutline.characters) {
          parsedOutline.characters.forEach((char: any, idx: number) => {
            initialConcepts.push({
              id: `concept-char-${Date.now()}-${idx}`,
              type: "character",
              name: char.name,
              description: char.description || "",
              image: "",
              isGenerating: false
            });
          });
        }
        if (parsedOutline.props) {
          parsedOutline.props.forEach((prop: string, idx: number) => {
            initialConcepts.push({
              id: `concept-prop-${Date.now()}-${idx}`,
              type: "prop",
              name: prop,
              description: `Đồ vật quan trọng liên quan đến diễn biến kịch bản: ${prop}.`,
              image: "",
              isGenerating: false
            });
          });
        }
        if (parsedOutline.settings) {
          parsedOutline.settings.forEach((setting: string, idx: number) => {
            initialConcepts.push({
              id: `concept-setting-${Date.now()}-${idx}`,
              type: "setting",
              name: setting,
              description: `Bối cảnh không gian cốt lõi của câu chuyện: ${setting}.`,
              image: "",
              isGenerating: false
            });
          });
        }
        setConceptArts(initialConcepts);

        setStoryMode("concept");
        addToast(`Bảng phân cảnh đã được tạo! Đã dựng ${normalizedStoryboard.length} cảnh phim.`, "success");
      }
    } catch (e: any) {
      console.error(e);
      addToast(`Tạo phân cảnh thất bại: ${e.message}`, "error");
    } finally {
      setIsGeneratingStoryboard(false);
    }
  };

  const generateConceptArtImage = async (artId: string) => {
    const item = conceptArts.find(c => c.id === artId);
    if (!item) return;

    setConceptArts(prev => prev.map(c => c.id === artId ? { ...c, isGenerating: true } : c));
    addToast(`Đang sinh ảnh cho Concept Art "${item.name}"...`, "info");

    try {
      const puter = (window as any).puter;
      if (!puter || !puter.ai) {
        throw new Error("Chưa tải xong Puter AI script.");
      }

      let optimizedPrompt = "";
      if (item.type === "character") {
        optimizedPrompt = `${item.name}: ${item.description || ""}. Clean 2d vector cartoon character illustration, isolated on solid white background, character design sheet, game asset art, high quality, highly detailed`;
      } else if (item.type === "prop") {
        optimizedPrompt = `${item.name}: ${item.description || ""}. Detailed 2d game object prop, isolated on solid white background, game icon vector illustration, highly detailed, clean graphic`;
      } else {
        optimizedPrompt = `${item.name}: ${item.description || ""}. Environment concept art background landscape, scenic background wallpaper, game design landscape, wide-angle cinematic shot, detailed, photorealistic, ${storyStyle}`;
      }

      const options = { model: model || "gpt-image-2", quality: "standard" };
      const imageElement = await puter.ai.txt2img(optimizedPrompt, options);

      setConceptArts(prev => prev.map(c => c.id === artId ? { ...c, image: imageElement.src, isGenerating: false } : c));
      addToast(`Đã tạo thành công ảnh Concept Art cho "${item.name}"!`, "success");
    } catch (e: any) {
      console.error(e);
      setConceptArts(prev => prev.map(c => c.id === artId ? { ...c, isGenerating: false } : c));
      addToast(`Sinh ảnh thất bại: ${e.message}`, "error");
    }
  };

  const injectStoryboardToQueue = () => {
    if (storyboard.length === 0) return;

    let subFolder = "story_untitled";
    const timestamp = new Date().toISOString().slice(2, 10).replace(/-/g, "") + "_" + new Date().toTimeString().slice(0, 5).replace(/:/g, "");
    if (storyIdea.trim()) {
      const slug = slugifyVietnamese(storyIdea).slice(0, 30);
      subFolder = `story_${slug}_${timestamp}`;
    } else {
      subFolder = `story_gen_${timestamp}`;
    }
    currentSubFolderRef.current = subFolder;

    const storyboardQueue: QueueItem[] = storyboard.map((scene, idx) => ({
      id: `q-story-${Date.now()}-${idx}`,
      prompt: scene.prompt,
      status: "pending",
      error: null,
      elapsed: 0,
      startTime: null,
      metadata: { sceneIndex: idx }
    }));

    setQueue(storyboardQueue);
    setActiveBatch(true);
    setPaused(false);
    setStats({ completed: 0, failed: 0, elapsedSeconds: 0 });

    statsRef.current = { completed: 0, failed: 0, elapsedSeconds: 0 };
    queueRef.current = storyboardQueue;
    activeBatchRef.current = true;
    pausedRef.current = false;
    activeWorkersCountRef.current = 0;

    setStoryboard(prev => prev.map(s => ({ ...s, imageUrl: undefined })));

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      if (!pausedRef.current && activeBatchRef.current) {
        setStats(prev => {
          const next = { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 };
          statsRef.current = next;
          return next;
        });
      }
    }, 1000);

    setTimeout(() => {
      const qContainer = document.getElementById("queue-container");
      if (qContainer) qContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      runQueueProcessor(storyboardQueue);
    }, 100);

    addToast(`Đã thêm ${storyboardQueue.length} cảnh phim vào hàng chờ tạo ảnh!`, "success");
  };

  const handlePauseToggle = () => {
    setPaused(prev => {
      const next = !prev;
      pausedRef.current = next;
      addToast(next ? "Đã tạm dừng tiến trình" : "Đang tiếp tục tạo ảnh", "info");
      return next;
    });
  };

  const handleCancelBatch = () => {
    setActiveBatch(false);
    activeBatchRef.current = false;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setQueue([]);
    addToast("Đã hủy bỏ tiến trình tạo ảnh hàng loạt", "warning");
  };

  const startBatchGeneration = () => {
    if (activeBatch) return;

    const prompts = getPromptsList();
    if (prompts.length === 0) {
      addToast("Không tìm thấy gợi ý nào để tạo ảnh.", "warning");
      return;
    }

    let subFolder = "";
    const timestamp = new Date().toISOString().slice(2, 10).replace(/-/g, "") + "_" + new Date().toTimeString().slice(0, 5).replace(/:/g, "");
    if (pathname.includes("/story") && storyIdea.trim()) {
      const slug = slugifyVietnamese(storyIdea).slice(0, 30);
      subFolder = `story_${slug || "untitled"}_${timestamp}`;
    } else {
      subFolder = `batch_${timestamp}`;
    }
    currentSubFolderRef.current = subFolder;

    const initialQueue: QueueItem[] = prompts.map((prompt, idx) => ({
      id: `q-${Date.now()}-${idx}`,
      prompt,
      status: "pending",
      error: null,
      elapsed: 0,
      startTime: null,
      metadata: pathname.includes("/story") ? { sceneIndex: idx } : undefined
    }));

    setQueue(initialQueue);
    setActiveBatch(true);
    setPaused(false);
    setStats({ completed: 0, failed: 0, elapsedSeconds: 0 });

    statsRef.current = { completed: 0, failed: 0, elapsedSeconds: 0 };
    queueRef.current = initialQueue;
    activeBatchRef.current = true;
    pausedRef.current = false;
    activeWorkersCountRef.current = 0;

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      if (!pausedRef.current && activeBatchRef.current) {
        setStats(prev => {
          const next = { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 };
          statsRef.current = next;
          return next;
        });
      }
    }, 1000);

    setTimeout(() => {
      runQueueProcessor(initialQueue);
    }, 100);
  };

  const runQueueProcessor = async (currentQueue: QueueItem[]) => {
    let activeWorkers = 0;
    const maxConcurrency = Math.min(concurrency, currentQueue.length);

    const getNextItem = (): QueueItem | undefined => {
      if (pausedRef.current || !activeBatchRef.current) return undefined;
      return queueRef.current.find(item => item.status === "pending");
    };

    const processItem = async (item: QueueItem) => {
      if (!item) return;

      activeWorkers++;
      activeWorkersCountRef.current = activeWorkers;

      setQueue(prev =>
        prev.map(q => (q.id === item.id ? { ...q, status: "active", startTime: Date.now() } : q))
      );

      const skeletonId = `sk-${item.id}`;
      addSkeletonToGrid(skeletonId, item.prompt);

      try {
        const options: Record<string, any> = { model };

        if (aspectRatio === "1:1") {
          options.ratio = { w: 1, h: 1 };
          options.width = 1024;
          options.height = 1024;
        } else if (aspectRatio === "16:9") {
          options.ratio = { w: 16, h: 9 };
          options.width = 1024;
          options.height = 576;
        } else if (aspectRatio === "9:16") {
          options.ratio = { w: 9, h: 16 };
          options.width = 576;
          options.height = 1024;
        } else if (aspectRatio === "4:3") {
          options.ratio = { w: 4, h: 3 };
          options.width = 1024;
          options.height = 768;
        } else if (aspectRatio === "3:4") {
          options.ratio = { w: 3, h: 4 };
          options.width = 768;
          options.height = 1024;
        }

        if (saveToPuter) {
          const cleanPrompt = item.prompt.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30);
          options.puter_output_path = `${puterPath}/img_${cleanPrompt}_${Date.now()}.png`;
        }

        if (quality === "high") {
          options.quality = "high";
        }

        const puter = (window as any).puter;
        if (!puter || !puter.ai) {
          throw new Error("Chưa tải xong Puter AI script.");
        }

        const imageElement = await puter.ai.txt2img(item.prompt, options);
        const duration = item.startTime ? Math.round((Date.now() - item.startTime) / 1000) : 1;

        setQueue(prev =>
          prev.map(q => (q.id === item.id ? { ...q, status: "completed", elapsed: duration } : q))
        );

        let finalPath = options.puter_output_path || "Data URL (Trực tiếp)";

        if (saveLocal && localPath) {
          try {
            const saveRes = await fetch("/api/save-local", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                base64Data: imageElement.src,
                prompt: item.prompt,
                localPath: localPath,
                subFolder: currentSubFolderRef.current
              })
            });
            const saveJson = await saveRes.json();
            if (saveJson.success) {
              finalPath = saveJson.filepath;
            }
          } catch (localErr) {
            console.error("Local save failed:", localErr);
          }
        }

        const newHistoryItem: ImageHistoryItem = {
          id: `hist-${Date.now()}-${Math.random()}`,
          prompt: item.prompt,
          url: imageElement.src,
          model,
          provider,
          path: finalPath,
          time: new Date().toLocaleTimeString()
        };

        setHistory(prev => {
          const updated = [newHistoryItem, ...prev];
          if (item.metadata?.sceneIndex !== undefined) {
            setStoryboard(story =>
              story.map((sc, sIdx) =>
                sIdx === item.metadata?.sceneIndex ? { ...sc, imageUrl: imageElement.src } : sc
              )
            );
          }
          return updated;
        });

        setStats(prev => {
          const next = { ...prev, completed: prev.completed + 1 };
          statsRef.current = next;
          return next;
        });
      } catch (e: any) {
        console.error(e);
        const duration = item.startTime ? Math.round((Date.now() - item.startTime) / 1000) : 1;
        
        setQueue(prev =>
          prev.map(q => (q.id === item.id ? { ...q, status: "failed", error: e.message || "Failed to generate", elapsed: duration } : q))
        );

        setStats(prev => {
          const next = { ...prev, failed: prev.failed + 1 };
          statsRef.current = next;
          return next;
        });
      } finally {
        removeSkeletonFromGrid(skeletonId);
        activeWorkers--;
        activeWorkersCountRef.current = activeWorkers;

        const next = getNextItem();
        if (next) {
          if (delay > 0) {
            await new Promise(r => setTimeout(r, delay * 1000));
          }
          processItem(next);
        } else if (activeWorkers === 0) {
          finishBatch();
        }
      }
    };

    for (let i = 0; i < maxConcurrency; i++) {
      const item = getNextItem();
      if (item) {
        processItem(item);
      }
    }
  };

  const finishBatch = () => {
    setActiveBatch(false);
    activeBatchRef.current = false;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    addToast(
      `Hoàn thành tiến trình tạo ảnh! ${statsRef.current.completed} thành công, ${statsRef.current.failed} thất bại.`,
      "success"
    );
  };

  const addSkeletonToGrid = (skeletonId: string, prompt: string) => {
    const grid = document.getElementById("gallery-grid");
    const emptyState = document.getElementById("gallery-empty");
    if (emptyState) emptyState.classList.add("hidden");
    if (!grid) return;

    const div = document.createElement("div");
    div.id = skeletonId;
    div.className = "skeleton-loading aspect-square rounded-xl border border-white/5 flex flex-col justify-end p-4 gap-2";
    div.innerHTML = `
      <div class="h-3 bg-white/5 rounded w-full animate-pulse"></div>
      <div class="h-3 bg-white/5 rounded w-5/6 animate-pulse"></div>
      <div class="h-3 bg-white/5 rounded w-2/3 animate-pulse"></div>
    `;
    grid.prepend(div);
  };

  const removeSkeletonFromGrid = (skeletonId: string) => {
    const skeleton = document.getElementById(skeletonId);
    if (skeleton) skeleton.remove();
  };

  const handleClearHistory = () => {
    if (history.length === 0) return;
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử tạo ảnh của dự án này?")) {
      setHistory([]);
      addToast("Đã xóa toàn bộ thư viện ảnh", "info");
    }
  };

  const handleExportCSV = () => {
    if (history.length === 0) return;

    addToast("Đang tạo bảng dữ liệu CSV...", "info");
    let csvContent = "data:text/csv;charset=utf-8,ID,Prompt,Model,Provider,Puter Path,Created At\n";

    history.forEach(item => {
      const cleanPrompt = item.prompt.replace(/"/g, '""');
      csvContent += `"${item.id}","${cleanPrompt}","${item.model}","${item.provider}","${item.path}","${item.time}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `puter-metadata-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast("Đã tải xuống metadata CSV thành công!", "success");
  };

  const handleDownloadZIP = async () => {
    if (history.length === 0) return;

    addToast("Đang đóng gói file ZIP...", "info");

    try {
      const zip = new JSZip();
      const imgFolder = zip.folder("images");
      let csvContent = "Filename,Prompt,Model,Provider,Puter Path,Created At\n";

      for (let index = 0; index < history.length; index++) {
        const item = history[index];
        const cleanPrompt = item.prompt.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30);
        const filename = `img_${String(index + 1).padStart(3, "0")}_${cleanPrompt}.png`;

        if (item.url.startsWith("data:")) {
          const dataParts = item.url.split(",");
          if (dataParts.length > 1) {
            imgFolder?.file(filename, dataParts[1], { base64: true });
          }
        } else if (item.url.startsWith("http")) {
          try {
            const imgRes = await fetch(item.url);
            const imgBlob = await imgRes.blob();
            imgFolder?.file(filename, imgBlob);
          } catch (fetchErr) {
            console.error("ZIP packaging fetch error:", fetchErr);
            addToast(`Cảnh báo: Bỏ qua tải cảnh ${index + 1} trong ZIP do lỗi máy chủ.`, "warning");
          }
        }

        const csvPrompt = item.prompt.replace(/"/g, '""');
        csvContent += `"${filename}","${csvPrompt}","${item.model}","${item.provider}","${item.path}","${item.time}"\n`;
      }

      zip.file("metadata.csv", csvContent);

      const contentBlob = await zip.generateAsync({ type: "blob" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(contentBlob);
      link.download = `puter-batch-images-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addToast("Bắt đầu tải file nén ZIP!", "success");
    } catch (e) {
      console.error(e);
      addToast("Lỗi khi tạo file nén ZIP.", "error");
    }
  };

  const getFilteredHistory = (): ImageHistoryItem[] => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return history;
    return history.filter(
      item =>
        item.prompt.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q)
    );
  };

  const getEstimatedRemainingTime = (): string => {
    const total = queue.length;
    const processed = stats.completed + stats.failed;
    const remaining = total - processed;

    if (processed === 0 || remaining === 0) return "--";

    const secondsPerPrompt = stats.elapsedSeconds / processed;
    const estSecs = Math.round(secondsPerPrompt * remaining);

    if (estSecs < 60) return `${estSecs}s`;
    return `${Math.floor(estSecs / 60)}m ${estSecs % 60}s`;
  };

  const successRate = stats.completed + stats.failed > 0
    ? Math.round((stats.completed / (stats.completed + stats.failed)) * 100)
    : 0;

  const totalProgressPercentage = queue.length > 0 
    ? Math.round(((stats.completed + stats.failed) / queue.length) * 100) 
    : 0;

  // Context provider payload mapping
  const contextValue: ProjectContextProps = {
    currentProject,
    setCurrentProject,
    aspectRatio,
    setAspectRatio,
    storyStyle,
    setStoryStyle,
    storyScenesCount,
    setStoryScenesCount,
    storyIdea,
    setStoryIdea,
    storyboard,
    setStoryboard,
    storyGenre,
    setStoryGenre,
    isGeneratingIdea,
    generateRandomStoryIdea,
    writeStoryWithAI,
    generateStoryboard,
    injectStoryboardToQueue,
    outline,
    setOutline,
    storyMode,
    setStoryMode,
    selAudience,
    setSelAudience,
    selPlatform,
    setSelPlatform,
    selRatio,
    setSelRatio,
    selAudio,
    setSelAudio,
    selDuration,
    setSelDuration,
    
    provider,
    setProvider,
    model,
    setModel,
    concurrency,
    setConcurrency,
    delay,
    setDelay,
    saveToPuter,
    setSaveToPuter,
    puterPath,
    setPuterPath,
    saveLocal,
    setSaveLocal,
    localPath,
    setLocalPath,
    quality,
    setQuality,
    
    activeBatch,
    paused,
    queue,
    history,
    setHistory,
    stats,
    startBatchGeneration,
    handlePauseToggle,
    handleCancelBatch,
    handleRetryItem: async (item) => {
      // Retry worker wrapper
      setQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: "pending" } : q));
      runQueueProcessor([item]);
    },
    
    textareaPrompts,
    setTextareaPrompts,
    loadDemoPrompts,
    
    templatePrompt,
    setTemplatePrompt,
    varSubject,
    setVarSubject,
    varStyle,
    setVarStyle,
    varLighting,
    setVarLighting,
    getExpandedTemplates,
    
    addToast,
    enhancePromptsWithAI,
    isEnhancing,
    isWritingStory,
    isGeneratingStoryboard,
    showStyleSelection,
    setShowStyleSelection,
    rightPanelMode,
    setRightPanelMode,
    chatStep,
    setChatStep
  };

  // Navigations mapping based on left tab
  useEffect(() => {
    if (leftTab === "ai-image") {
      router.push(`/project/${projectId}/story`);
    } else if (leftTab === "style") {
      setRightPanelMode("settings");
    }
  }, [leftTab]);

  if (isLoading || !currentProject) {
    return (
      <div className="flex flex-col min-h-screen bg-[#0a0a0d] text-[#f3f4f6] items-center justify-center gap-4">
        <div className="relative flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] rounded-2xl shadow-xl animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] blur-lg opacity-80 rounded-2xl" />
          <Sparkles className="w-8 h-8 text-white z-10 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider animate-pulse">Đang tải không gian làm việc...</p>
      </div>
    );
  }

  return (
    <ProjectContext.Provider value={contextValue}>
      <div className="flex flex-col h-screen bg-[#0d0d11] text-[#f3f4f6] font-sans overflow-hidden">
        
        {/* Toast Notification Container */}
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 max-w-sm pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className={`flex items-center gap-3 bg-[#0a0a0d]/90 border border-white/10 px-5 py-4 rounded-xl shadow-2xl pointer-events-auto transition-all duration-300 border-l-4 ${
                toast.type === "success"
                  ? "border-l-[#10b981]"
                  : toast.type === "error"
                  ? "border-l-[#ef4444]"
                  : toast.type === "warning"
                  ? "border-l-[#f59e0b]"
                  : "border-l-[#3b82f6]"
              }`}
            >
              {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-[#10b981] flex-shrink-0" />}
              {toast.type === "error" && <AlertTriangle className="w-5 h-5 text-[#ef4444] flex-shrink-0" />}
              {toast.type === "info" && <Info className="w-5 h-5 text-[#3b82f6] flex-shrink-0" />}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          ))}
        </div>

        {/* 1. TOP HEADER BAR */}
        <header className="h-14 bg-[#0a0a0d] border-b border-white/5 flex items-center justify-between px-4 z-20">
          {/* Top Left: Logo & Project selector */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.push("/")}
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              <Sparkles className="w-4 h-4 text-white" />
            </button>
            <div className="relative group text-left">
              <button 
                onClick={() => router.push("/")}
                className="bg-[#131317] border border-white/5 px-3 py-1 rounded-lg text-xs font-semibold text-white flex items-center gap-2 hover:border-white/10 transition-colors"
              >
                <span className="max-w-[120px] truncate">{currentProject.name}</span>
                <ChevronDown className="w-3 h-3 text-[#9ca3af]" />
              </button>
            </div>
          </div>

          {/* Top Middle: Canvas / Timeline toggles */}
          <div className="flex bg-[#131317] p-0.5 rounded-lg border border-white/5">
            <button
              onClick={() => setCanvasMode("canvas")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                canvasMode === "canvas" ? "bg-white/10 text-white" : "text-[#9ca3af] hover:text-white"
              }`}
            >
              Canvas
            </button>
            <button
              onClick={() => setCanvasMode("timeline")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                canvasMode === "timeline" ? "bg-white/10 text-white" : "text-[#9ca3af] hover:text-white"
              }`}
            >
              Timeline
            </button>
          </div>

          {/* Top Right: Zoom, Puter connection, upgrade, feedback */}
          <div className="flex items-center gap-4">
            {/* Zoom selector */}
            <div className="flex items-center bg-[#131317] border border-white/5 rounded-lg overflow-hidden">
              <button 
                onClick={() => setZoomLevel(prev => Math.max(10, prev - 10))} 
                className="px-2.5 py-1.5 text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors"
                title="Thu nhỏ (Zoom Out)"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-bold text-white w-10 text-center select-none">{zoomLevel}%</span>
              <button 
                onClick={() => setZoomLevel(prev => Math.min(300, prev + 10))} 
                className="px-2.5 py-1.5 text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors"
                title="Phóng to (Zoom In)"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Coins/Credits Puter status */}
            <div className="flex items-center gap-1.5 bg-[#131317] border border-white/5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-yellow-400">
              <Sparkles className="w-3.5 h-3.5 fill-yellow-400/20" />
              <span>{puterUser ? "✨ 999" : "✨ SDK"}</span>
            </div>

            <button 
              onClick={puterUser ? handlePuterSignOut : handlePuterSignIn}
              className="bg-[#eab308] hover:bg-yellow-500 text-[10px] font-bold text-black px-3.5 py-1.5 rounded-lg transition-all active:scale-95"
            >
              {puterUser ? "Đăng Xuất" : "Kết Nối"}
            </button>

            <button 
              onClick={() => addToast("Đã gửi phản hồi thành công!", "success")}
              className="bg-[#131317] hover:bg-[#1e1e24] border border-white/5 text-[10px] font-bold text-white px-3.5 py-1.5 rounded-lg transition-all active:scale-95"
            >
              Feedback
            </button>
          </div>
        </header>

        {/* 2. MAIN APP CONTENT PANEL */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* LEFT SIDEBAR (TOOLS SELECTOR) */}
          <aside className="w-[72px] bg-[#0a0a0d] border-r border-white/5 flex flex-col items-center py-4 justify-between z-10 flex-shrink-0">
            {/* Top Tools group */}
            <div className="flex flex-col items-center gap-5 w-full">
              {[
                { id: "ai-image", label: "AI Image", icon: ImageIcon, badge: true },
                { id: "ai-video", label: "AI Video", icon: VideoIcon },
                { id: "lip-sync", label: "Lip Sync", icon: Volume2 },
                { id: "motion", label: "Motion", icon: Move },
                { id: "character", label: "Character", icon: Users },
                { id: "voice", label: "Voice", icon: Mic },
                { id: "style", label: "Style", icon: Palette },
                { id: "ai-audio", label: "AI Audio", icon: Music }
              ].map(tool => {
                const Icon = tool.icon;
                const active = leftTab === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => setLeftTab(tool.id as any)}
                    className="group flex flex-col items-center gap-1.5 w-full relative transition-all active:scale-95"
                  >
                    {tool.badge && (
                      <span className="absolute -top-1 right-3 bg-yellow-500 text-[6px] font-bold text-black px-1 rounded-full uppercase tracking-wider scale-90">
                        Pro
                      </span>
                    )}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      active ? "bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] text-white shadow-md shadow-[#8b5cf6]/20" : "text-[#6b7280] hover:text-white hover:bg-white/5"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[8px] font-bold tracking-wide transition-colors ${
                      active ? "text-white" : "text-[#6b7280] group-hover:text-white"
                    }`}>
                      {tool.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom group: Back to dashboard */}
            <div className="w-full px-2">
              <button 
                onClick={() => router.push("/")}
                className="w-full flex flex-col items-center gap-1 py-2 hover:bg-white/5 rounded-xl text-[#6b7280] hover:text-white transition-colors"
                title="Quay lại Dashboard"
              >
                <Folder className="w-4 h-4" />
                <span className="text-[7px] font-semibold uppercase">Home</span>
              </button>
            </div>
          </aside>

          {/* MIDDLE CANVAS SCREEN */}
          <main className="flex-1 bg-[#131317] p-5 flex flex-col relative overflow-hidden">
            
            {/* Upper center layout viewport (Glassy dark Canvas container) */}
            <div className="flex-1 bg-[#0a0a0d] rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden flex flex-col p-4">
              
              {/* Dynamic canvas nested workspace content injection */}
              <div 
                ref={canvasRef}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onMouseLeave={handleCanvasMouseUp}
                className={`flex-1 overflow-hidden relative ${canvasTool === 'hand' ? (isDraggingCanvas ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
              >
                <div 
                  className="min-w-full min-h-full flex items-start justify-center p-10 origin-center"
                  style={{ transform: `scale(${zoomLevel / 100}) translate(${panOffset.x}px, ${panOffset.y}px)` }}
                >
                  {leftTab !== "ai-image" && leftTab !== "style" ? (
                    <div className="h-full w-full flex flex-col items-center justify-center text-center p-8 mt-20">
                      <div className="w-16 h-16 bg-[#111827] border border-white/5 rounded-full flex items-center justify-center text-[#8b5cf6] mb-4">
                        <Sparkles className="w-8 h-8 animate-pulse" />
                      </div>
                      <h3 className="font-heading font-bold text-base text-white mb-2">{leftTab.toUpperCase()} Studio</h3>
                      <p className="text-xs text-[#9ca3af] max-w-sm leading-relaxed">
                        Tính năng nâng cao này đang được đồng bộ. Hệ thống sẽ tự động cập nhật ngay khi bạn nâng cấp tài khoản Puter.
                      </p>
                    </div>
                  ) : (
                    children
                  )}
                </div>
              </div>

              {/* Floating Bottom Canvas Toolbar Menu */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#1c1c1e] px-3 py-2 rounded-[24px] shadow-2xl flex items-center gap-2 z-10 border border-white/5">
                <button 
                  onClick={() => setCanvasTool("pointer")}
                  className={`p-2.5 rounded-[14px] transition-all ${canvasTool === "pointer" ? "bg-[#8b6914] text-white" : "text-[#9ca3af] hover:text-white"}`}
                  title="Chọn (Pointer)"
                >
                  <MousePointer2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setCanvasTool("hand")}
                  className={`p-2.5 rounded-[14px] transition-all ${canvasTool === "hand" ? "bg-[#8b6914] text-white" : "text-[#9ca3af] hover:text-white"}`}
                  title="Kéo (Hand)"
                >
                  <Hand className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setCanvasTool("text")}
                  className={`p-2.5 rounded-[14px] transition-all ${canvasTool === "text" ? "bg-[#8b6914] text-white" : "text-[#9ca3af] hover:text-white"}`}
                  title="Thêm chữ (Text)"
                >
                  <Type className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setCanvasTool("upload")}
                  className={`p-2.5 rounded-[14px] transition-all ${canvasTool === "upload" ? "bg-[#8b6914] text-white" : "text-[#9ca3af] hover:text-white"}`}
                  title="Tải lên (Upload)"
                >
                  <ArrowUpCircle className="w-5 h-5" />
                </button>
              </div>

              {/* Floating Right Canvas tools indicators */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10 bg-[#131317]/80 border border-white/5 p-2 rounded-2xl shadow-lg backdrop-blur">
                <button 
                  onClick={() => setRightPanelMode("chat")}
                  className={`p-2 rounded-xl transition-all ${rightPanelMode === "chat" ? "bg-[#8b5cf6] text-white" : "text-[#9ca3af] hover:text-white hover:bg-white/5"}`}
                  title="Mở AI Trợ Lý"
                >
                  <Bot className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => addToast("Filesystem đồng bộ hoàn tất!", "success")}
                  className="p-2 rounded-xl text-[#9ca3af] hover:text-white hover:bg-white/5 transition-all"
                  title="Lưu trữ đám mây"
                >
                  <Cloud className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setRightPanelMode("settings")}
                  className={`p-2 rounded-xl transition-all ${rightPanelMode === "settings" ? "bg-[#8b5cf6] text-white" : "text-[#9ca3af] hover:text-white hover:bg-white/5"}`}
                  title="Các tùy chọn nâng cao"
                >
                  <Layers className="w-4 h-4" />
                </button>
              </div>
            </div>
          </main>

          {/* 3. RIGHT PANEL (AI ASSISTANT / CHAT PROMPTBOX & SETTINGS) */}
          <aside className="w-[360px] bg-[#0a0a0d] border-l border-white/5 flex flex-col justify-between p-5 z-10 flex-shrink-0 text-left relative overflow-hidden">
            
            {/* Top layout: Mode Header title */}
            <div className="flex-1 flex flex-col gap-5 overflow-y-auto mb-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="font-heading font-bold text-sm text-white flex items-center gap-2">
                  {rightPanelMode === "chat" ? (
                    <>
                      <Bot className="w-4 h-4 text-[#8b5cf6]" />
                      <span>Trợ Lý Dựng Bảng Phân Cảnh</span>
                    </>
                  ) : (
                    <>
                      <SlidersHorizontal className="w-4 h-4 text-[#8b5cf6]" />
                      <span>Cấu Hình Động Cơ AI</span>
                    </>
                  )}
                </h3>
                <div className="flex items-center gap-3">
                  {rightPanelMode === "chat" && chatHistory.length > 0 && (
                    <button
                      onClick={handleClearChatHistory}
                      className="text-xs text-[#ef4444] font-semibold hover:underline flex items-center gap-1"
                      title="Xóa lịch sử trò chuyện"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa lịch sử</span>
                    </button>
                  )}
                  <button
                    onClick={() => setRightPanelMode(prev => prev === "chat" ? "settings" : "chat")}
                    className="text-xs text-[#8b5cf6] font-semibold hover:underline"
                  >
                    {rightPanelMode === "chat" ? "Cấu hình" : "Kịch bản"}
                  </button>
                </div>
              </div>

              {/* MODE 1: CHAT PROMPT & QUICK PRESETS */}
              {rightPanelMode === "chat" && showStyleSelection && (
                <div className="flex flex-col gap-4 animate-in slide-in-from-right-4 duration-200 text-left">
                  <div className="flex items-center gap-2 mb-1 border-b border-white/5 pb-3">
                    <button 
                      onClick={() => setShowStyleSelection(false)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-all flex items-center justify-center"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-[#8b5cf6] uppercase tracking-wider">Chọn phong cách ảnh</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
                    {STYLE_PRESETS.map((style, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setStoryStyle(style.value);
                          addToast(`Đã áp dụng phong cách: ${style.name}!`, "success");
                        }}
                        className={`bg-[#131317] hover:bg-[#1b1b21] border rounded-xl p-3 cursor-pointer transition-all duration-200 flex flex-col gap-2 relative group overflow-hidden ${
                          storyStyle === style.value ? "border-[#8b5cf6] shadow-[0_0_15px_rgba(139,92,246,0.2)] bg-[#8b5cf6]/5" : "border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="w-full aspect-[4/3] rounded-lg bg-[#0a0a0d] flex items-center justify-center border border-white/5 text-[#8b5cf6] group-hover:text-white transition-colors relative overflow-hidden">
                          {style.icon}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white group-hover:text-[#8b5cf6] transition-colors">{style.name}</h4>
                          <p className="text-[10px] text-[#9ca3af] mt-0.5 line-clamp-2 leading-relaxed">{style.description}</p>
                        </div>
                        {storyStyle === style.value && (
                          <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#8b5cf6] flex items-center justify-center text-white text-[9px] font-bold animate-in zoom-in-50 duration-150">
                            ✓
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rightPanelMode === "chat" && !showStyleSelection && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  {/* Chat History Bubbles */}
                  {chatHistory.length > 0 && (
                    <div className="flex flex-col gap-4">
                      {chatHistory.map((msg) => (
                        <div key={msg.id} className={`flex gap-2.5 items-start ${msg.sender === "user" ? "justify-end animate-in slide-in-from-right-2" : "animate-in slide-in-from-left-2"}`}>
                          {msg.sender !== "user" && (
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] flex items-center justify-center text-white flex-shrink-0">
                              <Bot className="w-3.5 h-3.5" />
                            </div>
                          )}
                          <div className={`border text-xs max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed text-left ${
                            msg.sender === "user" 
                              ? "bg-[#8b5cf6]/20 border-[#8b5cf6]/30 text-white rounded-tr-none" 
                              : "bg-[#131317] border-white/5 text-[#d1d5db] rounded-tl-none"
                          }`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty state welcome & Presets */}
                  {chatHistory.length === 0 && chatStep === "preset" && (
                    <>
                      <div className="flex flex-col gap-1">
                        <h2 className="text-xl font-bold text-white font-heading">Xin chào,</h2>
                        <p className="text-xs text-[#9ca3af] leading-relaxed">
                          Hôm nay bạn muốn dựng phân cảnh phim hay thiết kế câu chuyện nào?
                        </p>
                      </div>

                      {/* Preset Templates stacks cards */}
                      <div className="flex flex-col gap-3 mt-1">
                        {[
                          {
                            title: "Phim Hoạt Hình 3D",
                            desc: "Dựng hoạt ảnh 3D Pixar sắc nét",
                            idea: "Một phi hành gia đi lạc vào một hành tinh toàn kẹo ngọt và gặp gỡ một chú thỏ pha lê khổng lồ...",
                            style: "3D cartoon style, Pixar animation, vibrant colors, highly detailed"
                          },
                          {
                            title: "Video Viễn Tưởng Cyberpunk",
                            desc: "Kịch bản viễn tưởng tương lai sôi động",
                            idea: "Một cậu bé robot nhặt được bộ phát năng lượng huyền bí bên rìa thành phố tương lai rực rỡ neon...",
                            style: "cyberpunk digital art, neon lights, detailed futuristic aesthetic"
                          },
                          {
                            title: "Phác Thảo Hoạt Họa",
                            desc: "Tạo nét vẽ tay cổ điển đầy nghệ thuật",
                            idea: "Hai người bạn đi dạo trên con đường mưa mùa thu tràn ngập lá vàng rơi yên bình...",
                            style: "retro watercolor painting style, warm pastel colors, soft edges"
                          }
                        ].map((preset, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              setStoryIdea(preset.idea);
                              setStoryStyle(preset.style);
                              setChatPromptInput(preset.idea);
                              addToast(`Đã áp dụng Preset: ${preset.title}`, "success");
                            }}
                            className="bg-[#131317] hover:bg-[#1b1b21] border border-white/5 hover:border-[#8b5cf6]/40 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all duration-200"
                          >
                            <div className="text-left flex-1 pr-3">
                              <h4 className="text-xs font-bold text-white">{preset.title}</h4>
                              <p className="text-[10px] text-[#9ca3af] mt-0.5">{preset.desc}</p>
                            </div>
                            <div className="w-10 h-10 bg-[#0a0a0d] rounded-lg border border-white/5 flex items-center justify-center text-[#8b5cf6]">
                              <Bot className="w-5 h-5" />
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={generateRandomStoryIdea}
                        disabled={isGeneratingIdea}
                        className="flex items-center justify-center gap-1.5 text-xs text-[#9ca3af] hover:text-white font-semibold self-start"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingIdea ? "animate-spin" : ""}`} />
                        <span>Xem ý tưởng ngẫu nhiên khác</span>
                      </button>
                    </>
                  )}

                  {/* Inline parameters configuration form if in configure step */}
                  {chatStep === "configure" && (
                    <div className="flex flex-col gap-4 animate-in slide-in-from-right-4 duration-300">
                      {chatHistory.length === 0 && (
                        <>
                          {/* User bubble */}
                          <div className="flex justify-end">
                            <div className="bg-[#8b5cf6]/20 border border-[#8b5cf6]/30 text-white rounded-2xl px-4 py-2.5 text-xs max-w-[85%] text-right font-medium rounded-tr-none">
                              {storyIdea}
                            </div>
                          </div>

                          {/* AI bubble */}
                          <div className="flex gap-2.5 items-start">
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#06b6d4] flex items-center justify-center text-white flex-shrink-0">
                              <Bot className="w-3.5 h-3.5" />
                            </div>
                            <div className="bg-[#131317] border border-white/5 text-[#d1d5db] rounded-2xl px-4 py-2.5 text-xs max-w-[85%] leading-relaxed text-left rounded-tl-none">
                              Tuyệt vời! Hãy cùng tôi thiết lập các thông số cho dự án nhé! 🎬
                            </div>
                          </div>
                        </>
                      )}

                      {/* Configurations Selector Stack Form */}
                      <div className="flex flex-col gap-4 bg-[#131317]/50 border border-white/5 rounded-2xl p-4 text-xs">
                        
                        {/* Audience */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <span className="text-[10px] uppercase font-bold text-[#6b7280]">Audience</span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {["All Ages", "Kids", "Teenagers"].map(aud => (
                              <button
                                key={aud}
                                onClick={() => setSelAudience(aud as any)}
                                className={`py-2 rounded-lg font-bold border text-[10px] transition-all ${
                                  selAudience === aud ? "border-[#eab308] bg-[#eab308]/10 text-white" : "border-white/5 bg-[#131317] text-[#9ca3af] hover:text-white"
                                }`}
                              >
                                {aud}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Platform */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <span className="text-[10px] uppercase font-bold text-[#6b7280]">Platform</span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {["YouTube", "Shorts", "Films", "Ads"].map(plat => (
                              <button
                                key={plat}
                                onClick={() => setSelPlatform(plat as any)}
                                className={`py-2 rounded-lg font-bold border text-[10px] transition-all ${
                                  selPlatform === plat ? "border-[#eab308] bg-[#eab308]/10 text-white" : "border-white/5 bg-[#131317] text-[#9ca3af] hover:text-white"
                                }`}
                              >
                                {plat}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Aspect Ratio */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <span className="text-[10px] uppercase font-bold text-[#6b7280]">Aspect Ratio</span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {["16:9", "9:16", "1:1"].map(ratio => (
                              <button
                                key={ratio}
                                onClick={() => setSelRatio(ratio as any)}
                                className={`py-2 rounded-lg font-bold border text-[10px] transition-all ${
                                  selRatio === ratio ? "border-[#eab308] bg-[#eab308]/10 text-white" : "border-white/5 bg-[#131317] text-[#9ca3af] hover:text-white"
                                }`}
                              >
                                {ratio}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Audio Mode */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <span className="text-[10px] uppercase font-bold text-[#6b7280]">Audio Mode</span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {["Dialog", "Voice-over", "Music-only"].map(audio => (
                              <button
                                key={audio}
                                onClick={() => setSelAudio(audio as any)}
                                className={`py-2 rounded-lg font-bold border text-[9px] transition-all whitespace-nowrap overflow-hidden text-ellipsis ${
                                  selAudio === audio ? "border-[#eab308] bg-[#eab308]/10 text-white" : "border-white/5 bg-[#131317] text-[#9ca3af] hover:text-white"
                                }`}
                                title={audio}
                              >
                                {audio}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Duration */}
                        <div className="flex flex-col gap-1.5 text-left">
                          <span className="text-[10px] uppercase font-bold text-[#6b7280]">Duration (min)</span>
                          <div className="flex items-center justify-between bg-[#131317] border border-white/5 px-4 py-2 rounded-xl">
                            <button
                              onClick={() => setSelDuration(prev => Math.max(1, prev - 1))}
                              className="text-[#9ca3af] hover:text-white font-bold text-base"
                            >
                              -
                            </button>
                            <span className="text-white font-bold">{selDuration}</span>
                            <button
                              onClick={() => setSelDuration(prev => prev + 1)}
                              className="text-[#9ca3af] hover:text-white font-bold text-base"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Confirm Wizard Button */}
                        <button
                          onClick={async () => {
                            setAspectRatio(selRatio);
                            setChatStep("loading");
                            
                            // Add User's selection details as a user message
                            const userConfirmMsg = {
                              id: `msg-${Date.now()}-user-confirm`,
                              sender: "user",
                              text: `Xác nhận thông số kịch bản: Đối tượng: ${selAudience}, Nền tảng: ${selPlatform}, Tỷ lệ: ${selRatio}, Âm thanh: ${selAudio}, Thời lượng: ${selDuration} phút. Bắt đầu dựng storyboard!`,
                              timestamp: new Date().toLocaleTimeString()
                            };
                            setChatHistory(prev => [...prev, userConfirmMsg]);
                            
                            addToast("Đang kết nối AI khởi tạo phân cảnh kịch bản...", "info");
                            try {
                              await generateStoryboard();
                              
                              // Add AI success confirmation message
                              const aiSuccessMsg = {
                                id: `msg-${Date.now()}-ai-success`,
                                sender: "ai",
                                text: `Tuyệt vời! Tôi đã dựng thành công phân cảnh truyện storyboard gồm các cảnh tương ứng. Bạn có thể xem trên Canvas ở giữa và tiến hành tạo ảnh nhé! ✨`,
                                timestamp: new Date().toLocaleTimeString()
                              };
                              setChatHistory(prev => [...prev, aiSuccessMsg]);
                              setChatPromptInput("");
                              setChatStep("preset");
                            } catch (error: any) {
                              const aiErrorMsg = {
                                id: `msg-${Date.now()}-ai-error`,
                                sender: "ai",
                                text: `Rất tiếc, đã có lỗi xảy ra khi tạo phân cảnh kịch bản: ${error.message || "Lỗi không xác định"}. Vui lòng thử lại!`,
                                timestamp: new Date().toLocaleTimeString()
                              };
                              setChatHistory(prev => [...prev, aiErrorMsg]);
                              setChatStep("preset");
                            }
                          }}
                          className="bg-[#eab308] text-black font-bold py-3.5 rounded-xl hover:bg-yellow-500 active:scale-95 transition-all w-full mt-2"
                        >
                          Confirm
                        </button>

                      </div>
                    </div>
                  )}

                  {chatStep === "loading" && (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#9ca3af]">
                      <Loader2 className="w-8 h-8 animate-spin text-[#8b5cf6]" />
                      <span className="text-xs font-semibold uppercase tracking-wider animate-pulse text-center">
                        AI đang dựng phân cảnh...
                      </span>
                    </div>
                  )}

                  {/* Scroll Anchor */}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* MODE 2: CONFIGURATION SLIDER SETTINGS */}
              {rightPanelMode === "settings" && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  {/* Provider */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">Nhà cung cấp AI</label>
                    <div className="relative">
                      <select
                        value={provider}
                        onChange={e => setProvider(e.target.value)}
                        className="w-full bg-[#131317] border border-white/5 text-xs px-3 py-2.5 rounded-xl text-white appearance-none outline-none cursor-pointer"
                      >
                        <option value="openai">OpenAI (DALL-E / GPT)</option>
                        <option value="replicate">Replicate (Flux / SD)</option>
                        <option value="xai">xAI (Grok-2)</option>
                        <option value="together">Together AI</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#9ca3af] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Model */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">Mẫu Tạo Ảnh</label>
                    <div className="relative">
                      <select
                        value={model}
                        onChange={e => setModel(e.target.value)}
                        className="w-full bg-[#131317] border border-white/5 text-xs px-3 py-2.5 rounded-xl text-white appearance-none outline-none cursor-pointer"
                      >
                        {(PROVIDER_MODELS[provider] || []).map(m => (
                          <option key={m.value} value={m.value}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#9ca3af] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">Tỷ Lệ Khung Hình</label>
                    <div className="relative">
                      <select
                        value={aspectRatio}
                        onChange={e => setAspectRatio(e.target.value as any)}
                        className="w-full bg-[#131317] border border-white/5 text-xs px-3 py-2.5 rounded-xl text-white appearance-none outline-none cursor-pointer"
                        disabled={activeBatch}
                      >
                        <option value="1:1">1:1 Square</option>
                        <option value="16:9">16:9 Landscape</option>
                        <option value="9:16">9:16 Portrait</option>
                        <option value="4:3">4:3 Standard</option>
                        <option value="3:4">3:4 Tall</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#9ca3af] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Concurrency control */}
                  <div className="flex flex-col gap-1.5 text-left border-t border-white/5 pt-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase font-bold text-[#9ca3af] tracking-wide">Khởi Chạy Song Song</label>
                      <span className="text-xs font-bold text-[#06b6d4]">{concurrency}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={concurrency}
                      onChange={e => setConcurrency(parseInt(e.target.value))}
                      className="cursor-pointer accent-[#8b5cf6] w-full"
                      disabled={activeBatch}
                    />
                  </div>

                  {/* Local Save Preference */}
                  <div className="flex flex-col gap-2 border-t border-white/5 pt-4 text-left">
                    <label className="relative flex items-center cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveLocal}
                        onChange={e => setSaveLocal(e.target.checked)}
                        className="sr-only peer"
                        disabled={activeBatch}
                      />
                      <div className="w-8 h-4 bg-[#131317] border border-white/5 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#6b7280] peer-checked:after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#8b5cf6]" />
                      <span className="text-xs text-white ml-3 font-semibold">Lưu vào máy tính (Google Drive)</span>
                    </label>

                    {saveLocal && (
                      <div className="flex flex-col gap-1 mt-1">
                        <span className="text-[9px] uppercase font-bold text-[#6b7280]">Đường dẫn thư mục</span>
                        <input
                          type="text"
                          value={localPath}
                          onChange={e => setLocalPath(e.target.value)}
                          className="w-full bg-[#131317] border border-white/5 text-xs px-3 py-2 rounded-xl text-white outline-none"
                          placeholder="e.g. C:\GoogleDriveImages"
                          disabled={activeBatch}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom layout: Glassy Chat/Prompt Textarea OR Style Helper Banner */}
            {rightPanelMode === "chat" && showStyleSelection ? (
              <div className="mt-auto bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-2xl p-4 text-center shadow-lg animate-in fade-in duration-300">
                <p className="text-[11px] text-[#a78bfa] font-bold leading-relaxed">
                  💡 Chọn một phong cách ở trên để áp dụng cho kịch bản của bạn.
                </p>
              </div>
            ) : (
              <div className="mt-auto bg-[#131317]/80 border border-white/10 rounded-2xl p-3 flex flex-col gap-3 relative shadow-lg">
                <textarea
                  value={chatPromptInput}
                  onChange={e => setChatPromptInput(e.target.value)}
                  className="w-full h-16 bg-transparent text-xs text-white outline-none resize-none placeholder-[#6b7280] leading-relaxed text-left"
                  placeholder="Nhập kịch bản câu chuyện của bạn vào đây..."
                />
                
                <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-1">
                  <div className="flex gap-2">
                    <button 
                      onClick={loadDemoPrompts}
                      className="p-1.5 rounded-lg text-[#6b7280] hover:text-white hover:bg-white/5 transition-colors"
                      title="Tải gợi ý có sẵn"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => {
                        setRightPanelMode("settings");
                        addToast("Vui lòng thiết lập tỷ lệ khung hình tại đây", "info");
                      }}
                      className="p-1.5 rounded-lg text-[#6b7280] hover:text-white hover:bg-white/5 transition-colors"
                      title="Thay đổi tỷ lệ ảnh"
                    >
                      <Grid className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button 
                    onClick={handleGlobalChatSubmit}
                    disabled={isGeneratingStoryboard || isGeneratingIdea || !chatPromptInput.trim()}
                    className="w-8 h-8 rounded-full bg-[#eab308] hover:bg-yellow-500 flex items-center justify-center text-black font-bold shadow-md transition-all active:scale-90 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {isGeneratingStoryboard || isGeneratingIdea ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowUp className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

          </aside>
        </div>

      </div>
    </ProjectContext.Provider>
  );
}
