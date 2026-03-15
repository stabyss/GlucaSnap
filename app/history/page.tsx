"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Edit3, Loader2, X } from "lucide-react";
import { supabase, getMealPhotoUrl } from "@/lib/supabase";
import Link from "next/link";

interface FoodItem {
  name: string;
  gi_score: number;
  category: string;
}

interface Meal {
  id: string;
  image_url: string;
  food_items: FoodItem[];
  gi_score: number;
  gi_category: string;
  tips: string[];
  is_corrected: boolean;
  created_at: string;
}

export default function HistoryPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);

  useEffect(() => {
    fetchMeals();
  }, []);

  async function fetchMeals() {
    try {
      setLoading(true);
      const result = await supabase
        .from("meals")
        .select("*")
        .order("created_at", { ascending: false }) as any;
      
      const { data, error } = result;

      if (error) throw error;

      setMeals(data || []);
    } catch (err) {
      console.error("Error fetching meals:", err);
      setError("加载历史记录失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCorrection(
    mealId: string,
    newGiCategory: string,
    newFoodItems: FoodItem[]
  ) {
    try {
      // Calculate new GI score based on food items
      const avgGi =
        newFoodItems.reduce((sum, item) => sum + item.gi_score, 0) /
        newFoodItems.length;

      // Map category string to proper format
      const categoryMap: Record<string, string> = {
        Green: "low",
        Yellow: "medium",
        Red: "high",
      };

      const { error } = await supabase
        .from("meals")
        .update({
          gi_category: categoryMap[newGiCategory] || newGiCategory,
          gi_score: Math.round(avgGi),
          food_items: newFoodItems,
          is_corrected: true,
          final_data: {
            gi_category: categoryMap[newGiCategory] || newGiCategory,
            gi_score: Math.round(avgGi),
            food_items: newFoodItems,
            corrected_at: new Date().toISOString(),
          },
        })
        .eq("id", mealId);

      if (error) throw error;

      // Refresh the list
      await fetchMeals();
      setEditingMeal(null);
    } catch (err) {
      console.error("Error saving correction:", err);
      setError("保存修改失败");
    }
  }

  function getCategoryColor(giCategory: string) {
    const cat = giCategory?.toLowerCase() || "";
    if (cat === "low" || cat === "green") {
      return "bg-green-100 text-green-700 border-green-300";
    } else if (cat === "medium" || cat === "yellow") {
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    } else if (cat === "high" || cat === "red") {
      return "bg-red-100 text-red-700 border-red-300";
    }
    return "bg-gray-100 text-gray-700 border-gray-300";
  }

  function getCategoryEmoji(giCategory: string) {
    const cat = giCategory?.toLowerCase() || "";
    if (cat === "low" || cat === "green") return "🟢";
    if (cat === "medium" || cat === "yellow") return "🟡";
    if (cat === "high" || cat === "red") return "🔴";
    return "⚪";
  }

  function getCategoryName(giCategory: string) {
    const cat = giCategory?.toLowerCase() || "";
    if (cat === "low" || cat === "green") return "绿灯";
    if (cat === "medium" || cat === "yellow") return "黄灯";
    if (cat === "high" || cat === "red") return "红灯";
    return "未知";
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="p-6 border-b border-zinc-100">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-lg">返回</span>
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 mt-4">历史记录</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-green-600 animate-spin mb-4" />
            <p className="text-zinc-600">加载中...</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!loading && !error && meals.length === 0 && (
          <div className="text-center py-16">
            <p className="text-zinc-600 text-lg">暂无历史记录</p>
            <Link
              href="/"
              className="inline-block mt-4 text-green-600 hover:text-green-700 font-medium"
            >
              扫描您的第一餐
            </Link>
          </div>
        )}

        {/* Meal Cards Grid */}
        {!loading && meals.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meals.map((meal) => (
              <div
                key={meal.id}
                className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Image */}
                <div className="aspect-square relative bg-zinc-100">
                  {meal.image_url ? (
                    <img
                      src={getMealPhotoUrl(meal.image_url)}
                      alt="餐食图片"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400">
                      无图片
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-4 space-y-3">
                  {/* GI Score & Category */}
                  <div
                    className={`p-3 rounded-xl border-2 ${getCategoryColor(
                      meal.gi_category
                    )}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold">
                        GI: {meal.gi_score}
                      </span>
                      <span className="text-2xl">
                        {getCategoryEmoji(meal.gi_category)}
                      </span>
                    </div>
                    <p className="text-sm font-medium mt-1">
                      {getCategoryName(meal.gi_category)} 区域
                    </p>
                    {meal.is_corrected && (
                      <p className="text-xs mt-1 opacity-75">已手动校正</p>
                    )}
                  </div>

                  {/* Food Items */}
                  <div>
                    <h4 className="font-semibold text-zinc-900 text-sm mb-2">
                      识别的食物:
                    </h4>
                    <ul className="space-y-1">
                      {(meal.food_items || []).map((item, idx) => (
                        <li
                          key={idx}
                          className="text-zinc-700 text-sm flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full" />
                          {item.name}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Date */}
                  <p className="text-xs text-zinc-500">
                    {formatDate(meal.created_at)}
                  </p>

                  {/* Edit Button */}
                  <button
                    onClick={() => setEditingMeal(meal)}
                    className="w-full py-2 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm font-medium"
                  >
                    <Edit3 className="w-4 h-4" />
                    校正
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-6 border-t border-zinc-100 bg-zinc-50">
        <p className="text-xs text-zinc-500 text-center leading-relaxed">
          本产品仅提供AI估算结果，不能替代医疗建议。请遵医嘱调整胰岛素用量。
        </p>
      </footer>

      {/* Correction Modal */}
      {editingMeal && (
        <CorrectionModal
          meal={editingMeal}
          onClose={() => setEditingMeal(null)}
          onSave={handleSaveCorrection}
          getCategoryColor={getCategoryColor}
        />
      )}
    </div>
  );
}

function CorrectionModal({
  meal,
  onClose,
  onSave,
  getCategoryColor,
}: {
  meal: Meal;
  onClose: () => void;
  onSave: (
    mealId: string,
    newGiCategory: string,
    newFoodItems: FoodItem[]
  ) => Promise<void>;
  getCategoryColor: (cat: string) => string;
}) {
  const [giCategory, setGiCategory] = useState(
    meal.gi_category === "low"
      ? "Green"
      : meal.gi_category === "medium"
        ? "Yellow"
        : meal.gi_category === "high"
          ? "Red"
          : "Green"
  );
  const [foodItems, setFoodItems] = useState<FoodItem[]>(meal.food_items || []);
  const [saving, setSaving] = useState(false);
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodGi, setNewFoodGi] = useState("55");

  const categories = [
    { value: "Green", label: "🟢 绿灯 - 低GI", color: "bg-green-100" },
    { value: "Yellow", label: "🟡 黄灯 - 中GI", color: "bg-yellow-100" },
    { value: "Red", label: "🔴 红灯 - 高GI", color: "bg-red-100" },
  ];

  function handleAddFood() {
    if (!newFoodName.trim()) return;
    const gi = parseInt(newFoodGi) || 55;
    setFoodItems([
      ...foodItems,
      {
        name: newFoodName.trim(),
        gi_score: gi,
        category: gi <= 55 ? "low" : gi <= 70 ? "medium" : "high",
      },
    ]);
    setNewFoodName("");
    setNewFoodGi("55");
  }

  function handleRemoveFood(index: number) {
    setFoodItems(foodItems.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    await onSave(meal.id, giCategory, foodItems);
    setSaving(false);
  }

  // Auto-update GI category based on average GI
  const avgGi =
    foodItems.length > 0
      ? Math.round(
          foodItems.reduce((sum, item) => sum + item.gi_score, 0) /
            foodItems.length
        )
      : 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">校正餐食信息</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 space-y-6">
          {/* Current Image */}
          <div className="aspect-video relative rounded-xl overflow-hidden bg-zinc-100">
            {meal.image_url && (
              <img
                src={getMealPhotoUrl(meal.image_url)}
                alt="餐食图片"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* GI Category Selection */}
          <div>
            <label className="block font-semibold text-zinc-900 mb-3">
              GI 分类
            </label>
            <div className="space-y-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setGiCategory(cat.value)}
                  className={`w-full p-3 rounded-xl border-2 transition-all ${
                    giCategory === cat.value
                      ? getCategoryColor(cat.value) + " border-current"
                      : "bg-white border-zinc-200 text-zinc-700"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Food Items */}
          <div>
            <label className="block font-semibold text-zinc-900 mb-3">
              食物列表
            </label>

            {/* Current Food Items */}
            <div className="space-y-2 mb-4">
              {foodItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl"
                >
                  <span className="text-zinc-700">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-500">GI: {item.gi_score}</span>
                    <button
                      onClick={() => handleRemoveFood(idx)}
                      className="p-1 hover:bg-zinc-200 rounded-full transition-colors"
                    >
                      <X className="w-4 h-4 text-zinc-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Food */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newFoodName}
                onChange={(e) => setNewFoodName(e.target.value)}
                placeholder="食物名称"
                className="flex-1 p-3 border border-zinc-200 rounded-xl text-zinc-900 placeholder:text-zinc-400"
              />
              <input
                type="number"
                value={newFoodGi}
                onChange={(e) => setNewFoodGi(e.target.value)}
                placeholder="GI"
                className="w-20 p-3 border border-zinc-200 rounded-xl text-zinc-900 placeholder:text-zinc-400"
              />
              <button
                onClick={handleAddFood}
                className="px-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
              >
                添加
              </button>
            </div>
          </div>

          {/* Average GI Display */}
          <div className="p-4 bg-zinc-100 rounded-xl">
            <p className="text-zinc-600 text-center">
              平均 GI:{" "}
              <span className="font-bold text-zinc-900">{avgGi}</span>
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-medium transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving || foodItems.length === 0}
            className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 disabled:bg-zinc-300 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                保存中...
              </>
            ) : (
              "保存"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
