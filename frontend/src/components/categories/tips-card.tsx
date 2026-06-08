import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Check } from "lucide-react";

export function TipsCard() {
  return (
    <Card className="shadow-sm bg-slate-50/50 border border-border">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
          <Lightbulb className="size-4 text-indigo-600" />
          <span>Tips</span>
        </div>
        <ul className="space-y-2 text-xs">
          <li className="flex items-start gap-2">
            <Check className="size-4 text-green-600 shrink-0 mt-0.5" />
            <span className="text-muted-foreground font-medium">Use categories to track your spending better.</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="size-4 text-green-600 shrink-0 mt-0.5" />
            <span className="text-muted-foreground font-medium">You can edit or delete categories anytime.</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="size-4 text-green-600 shrink-0 mt-0.5" />
            <span className="text-muted-foreground font-medium">Inactive categories won't appear in dropdowns.</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
