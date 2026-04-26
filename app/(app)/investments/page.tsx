import { Card, CardContent } from "@/components/ui/card";

export default function InvestmentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Inversiones</h1>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <span className="text-6xl">💼</span>
          <h2 className="text-xl font-semibold">Próximamente</h2>
          <p className="text-muted-foreground max-w-sm text-sm">
            La sección de inversiones está en desarrollo. Aquí podrás gestionar
            tu cartera y hacer seguimiento de tus activos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
