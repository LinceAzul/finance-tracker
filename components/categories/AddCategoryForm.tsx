"use client";

import { useRef } from "react";
import { addCategory } from "@/lib/actions/categories";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function AddCategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    await addCategory(formData);
    formRef.current?.reset();
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="cat-label">Nombre</Label>
        <Input id="cat-label" name="label" required placeholder="Educación" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cat-icon">Icono (emoji)</Label>
        <Input
          id="cat-icon"
          name="icon"
          required
          placeholder="📚"
          maxLength={4}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cat-color">Color</Label>
        <Input
          id="cat-color"
          name="color"
          type="color"
          required
          defaultValue="#6366f1"
          className="h-10 w-full cursor-pointer"
        />
      </div>
      <Button type="submit" className="w-full">
        Crear categoría
      </Button>
    </form>
  );
}
