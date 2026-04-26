"use client";

import { useState } from "react";
import { Category } from "@/types";
import { Button } from "@/components/ui/button";
import { deleteCategory } from "@/lib/actions/categories";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    try {
      await deleteCategory(category.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al eliminar");
    }
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{category.icon}</span>
        <div>
          <p className="font-medium text-sm">{category.label}</p>
          {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="w-4 h-4 rounded-full border border-border"
          style={{ backgroundColor: category.color }}
        />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={handleDelete}
        >
          ×
        </Button>
      </div>
    </div>
  );
}
