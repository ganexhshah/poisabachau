import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ArrowUpRight, ArrowLeftRight, ArrowUpDown, ChevronRight } from "lucide-react";

interface ActionItem {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  type?: string;
}

const actions: ActionItem[] = [
  {
    title: "Add Expense Category",
    subtitle: "Create a new expense category",
    icon: <Plus className="size-4" />,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    type: "expense",
  },
  {
    title: "Add Income Category",
    subtitle: "Create a new income category",
    icon: <ArrowUpRight className="size-4" />,
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    type: "income",
  },
  {
    title: "Add Transfer Category",
    subtitle: "Create a new transfer category",
    icon: <ArrowLeftRight className="size-4" />,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    type: "saving",
  },
  {
    title: "Reorder Categories",
    subtitle: "Rearrange category order",
    icon: <ArrowUpDown className="size-4" />,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
];

interface QuickActionsProps {
  onAction: (type: string) => void;
}

export function QuickActions({ onAction }: QuickActionsProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        {actions.map((item) => (
          <div
            key={item.title}
            onClick={() => {
              if (item.type) {
                onAction(item.type);
              } else {
                alert("Reorder feature coming soon!");
              }
            }}
            className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`size-8 rounded-full flex items-center justify-center shrink-0 ${item.iconBg} ${item.iconColor}`}>
                {item.icon}
              </div>
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">{item.title}</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{item.subtitle}</p>
              </div>
            </div>
            <ChevronRight className="size-4 text-muted-foreground shrink-0" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
