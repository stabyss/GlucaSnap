"use client";

import { useState, useRef } from "react";
import { Camera, History, Loader2, ArrowLeft, Edit3 } from "lucide-react";

type AppState = "home" | "scanning" | "analyzing" | "results";

interface MealAnalysisResult {
  food_items: string[];
  estimated_gi: number;
  category: "Red" | "Yellow" | "Green";
  advice_tips: string[];
}

export default function Home() {
  const [appState, setAppState] = useState<AppState>("home");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<MealAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userCorrection, setUserCorrection] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScanClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);
      setAppState("analyzing");
      setError(null);

     try {
        // Convert image to base64
        const reader = new FileReader();
        reader.onload = async (event) => {
         try {
            const base64Image = event.target?.result as string;
            
            // Call the analyze API
            const response = await fetch('/api/analyze', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                image: base64Image,
              }),
            });

            const data = await response.json();

            if (!response.ok) {
             throw new Error(data.error || '分析餐食失败');
            }

            setAnalysisResult(data);
            setAppState("results");
          } catch (err) {
            console.error('Analysis error:', err);
            setError(err instanceof Error ? err.message : '分析餐食失败');
            setAppState("home");
          }
        };
        
        reader.onerror = () => {
          setError('读取图片失败');
          setAppState("home");
        };

        reader.readAsDataURL(file);
      } catch (err) {
        console.error('Upload error:', err);
        setError('处理图片失败');
        setAppState("home");
      }
    }
  };

  const handleBack = () => {
    setAppState("home");
    setSelectedImage(null);
    setAnalysisResult(null);
    setError(null);
    setUserCorrection("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Hidden file input for camera/upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header */}
      <header className="p-6 border-b border-zinc-100">
        <h1 className="text-2xl font-bold text-zinc-900">血糖快照</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        {appState === "home" && (
          <HomeView onScanClick={handleScanClick} error={error} />
        )}

        {appState === "analyzing" && (
          <AnalyzingView 
            imageUrl={selectedImage} 
            onBack={handleBack}
          />
        )}

        {appState === "results" && analysisResult && (
          <ResultsView 
            result={analysisResult}
            imageUrl={selectedImage}
            userCorrection={userCorrection}
            onCorrectionChange={setUserCorrection}
            onBack={handleBack}
          />
        )}
      </main>

      {/* Footer with Medical Disclaimer */}
      <footer className="p-6 border-t border-zinc-100 bg-zinc-50">
        <p className="text-xs text-zinc-500 text-center leading-relaxed">
          本产品仅提供AI估算结果，不能替代医疗建议。请遵医嘱调整胰岛素用量。
        </p>
        <nav className="mt-4 flex justify-center">
          <a 
            href="/history" 
            className="flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <History className="w-4 h-4" />
            查看历史
          </a>
        </nav>
      </footer>
    </div>
  );
}

function HomeView({ onScanClick, error }: { onScanClick: () => void; error: string | null }) {
  return (
    <div className="flex flex-col items-center gap-8 text-center w-full max-w-md">
      {error && (
        <div className="w-full p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
        <Camera className="w-10 h-10 text-green-600" />
      </div>
      
      <div className="space-y-4">
        <h2 className="text-3xl font-semibold text-zinc-900">
          扫描您的餐食
        </h2>
        <p className="text-lg text-zinc-600 max-w-xs">
          拍摄食物照片，获取即时GI分析和健康建议。
        </p>
      </div>

      <button
        onClick={onScanClick}
        className="w-full max-w-sm py-5 px-8 bg-green-600 hover:bg-green-700 text-white text-xl font-semibold rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-3 min-h-[72px]"
      >
        <Camera className="w-7 h-7" />
        扫描餐食
      </button>
    </div>
  );
}

function AnalyzingView({ 
  imageUrl, 
  onBack 
}: { 
  imageUrl: string | null; 
  onBack: () => void 
}) {
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md">
      <button
        onClick={onBack}
        className="self-start flex items-center gap-2 text-zinc-600 hover:text-zinc-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-lg">返回</span>
      </button>

      {/* Image Preview */}
      {imageUrl && (
        <div className="w-full aspect-square relative rounded-2xl overflow-hidden bg-zinc-100">
          <img 
            src={imageUrl} 
            alt="Selected meal" 
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Loading State */}
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
        </div>
        <div className="text-center">
          <h3 className="text-2xl font-semibold text-zinc-900">
            正在分析您的餐食...
          </h3>
          <p className="text-lg text-zinc-600 mt-2">
            识别食物并计算GI影响
          </p>
        </div>
      </div>
    </div>
  );
}

function ResultsView({
  result,
  imageUrl,
  userCorrection,
  onCorrectionChange,
  onBack
}: {
  result: MealAnalysisResult;
  imageUrl: string | null;
  userCorrection: string;
  onCorrectionChange: (value: string) => void;
  onBack: () => void;
}) {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Green': return 'bg-green-100 text-green-700 border-green-300';
      case 'Yellow': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'Red': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-md">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-lg">扫描其他餐食</span>
      </button>

      {/* Image Preview */}
      {imageUrl && (
        <div className="w-full aspect-square relative rounded-2xl overflow-hidden bg-zinc-100">
          <img 
            src={imageUrl} 
            alt="Analyzed meal" 
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Results Card */}
      <div className="space-y-4">
        <div className={`p-4 rounded-xl border-2 ${getCategoryColor(result.category)}`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold">GI 分类</h3>
            <span className="text-3xl">
              {result.category === 'Green' && '🟢'}
              {result.category === 'Yellow' && '🟡'}
              {result.category === 'Red' && '🔴'}
            </span>
          </div>
          <p className="text-2xl font-bold">{result.category} 区域</p>
          <p className="text-sm opacity-80 mt-1">预计 GI 值：{result.estimated_gi}</p>
        </div>

        <div className="p-4 bg-zinc-50 rounded-xl">
          <h4 className="font-semibold text-zinc-900 mb-3">识别的食物:</h4>
          <ul className="space-y-1">
            {result.food_items.map((item, index) => (
              <li key={index} className="text-zinc-700">• {item}</li>
            ))}
          </ul>
        </div>

        {/* User Correction Input - NEW */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Edit3 className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">需要更正吗？</h4>
          </div>
          <p className="text-sm text-blue-700 mb-3">
            AI 可能识别错误。请告诉我们实际的食物成分或烹饪方式：
          </p>
          <textarea
            value={userCorrection}
            onChange={(e) => onCorrectionChange(e.target.value)}
            placeholder="例如：&quot;我用代糖代替了白糖&quot;，&quot;这是糙米不是白米&quot;，&quot;这是蒸的不是炸的&quot;..."
            className="w-full p-3 bg-white border border-blue-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={3}
          />
          <p className="text-xs text-blue-600 mt-2">
            💡 您的反馈将帮助我们提供更准确的建议
          </p>
        </div>

        <div className="p-4 bg-zinc-50 rounded-xl">
          <h4 className="font-semibold text-zinc-900 mb-3">建议:</h4>
          <ul className="space-y-2">
            {result.advice_tips.map((tip, index) => (
              <li key={index} className="text-zinc-700 flex gap-2">
                <span className="font-semibold">{index + 1}.</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
