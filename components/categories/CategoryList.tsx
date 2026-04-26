import { Category } from "@/types";
import { CategoryCard } from "./CategoryCard";

interface CategoryListProps {
  categories: Category[];
}

export function CategoryList({ categories }: CategoryListProps) {
  if (categories.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No hay categorías. Crea la primera.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {categories.map((cat) => (
        <CategoryCard key={cat.id} category={cat} />
      ))}
    </div>
  );
}
