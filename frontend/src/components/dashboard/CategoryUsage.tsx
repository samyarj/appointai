import React from "react";
import { Link } from "react-router-dom";
import type { Category } from "../../types";
import { Tag, ArrowUpRight } from "lucide-react";

interface CategoryUsageProps {
  categories: Category[];
  stats: {
    categories: {
      mostUsed: { name: string };
    };
  };
}

export const CategoryUsage: React.FC<CategoryUsageProps> = ({
  categories,
  stats,
}) => {
  const maxUsage = Math.max(1, ...categories.map(c => c.usage_count || 0));

  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl p-6 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-500/10 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#141413] dark:text-[#f4f4f1]">
              Category Breakdown
            </h3>
            <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
              Distribution across events &amp; tasks
            </p>
          </div>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
        >
          Manage <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {categories.length > 0 ? (
        <div className="space-y-3.5 flex-1">
          {categories.slice(0, 5).map(category => {
            const count = category.usage_count || 0;
            const pct = Math.round((count / maxUsage) * 100);
            const color = category.color || "#2d5bff";
            return (
              <div key={category.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#141413] dark:text-[#f4f4f1]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    {category.name}
                  </span>
                  <span className="font-mono-num text-[#68665f] dark:text-[#9c9b94]">
                    {count} {count === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="w-full bg-[#f1efe9] dark:bg-[#202227] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${count > 0 ? Math.max(6, pct) : 0}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 py-8 text-center text-xs text-[#68665f] dark:text-[#9c9b94]">
          No categories created yet.
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34] flex items-center justify-between text-xs">
        <span className="text-[#68665f] dark:text-[#9c9b94]">Most Used</span>
        <span className="font-semibold text-[#141413] dark:text-[#f4f4f1]">
          {stats.categories.mostUsed.name}
        </span>
      </div>
    </div>
  );
};
