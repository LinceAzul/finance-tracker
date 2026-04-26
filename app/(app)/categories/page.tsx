import { getCategories } from "@/lib/actions/categories";
import { CategoryList } from "@/components/categories/CategoryList";
import { AddCategoryForm } from "@/components/categories/AddCategoryForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Categorías</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tus categorías</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryList categories={categories} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nueva categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <AddCategoryForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
