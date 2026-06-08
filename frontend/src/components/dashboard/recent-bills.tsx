import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileImage, FileText, Image } from "lucide-react";
import { cn } from "@/lib/utils";

interface Bill {
  id: string;
  name: string;
  date: string;
  type: "JPG" | "PNG" | "PDF";
  bgClass: string;
  iconColor: string;
  attachment_url?: string;
}

const defaultBills: Bill[] = [
  {
    id: "1",
    name: "Lunch Bill",
    date: "Today, 01:15 PM",
    type: "JPG",
    bgClass: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    id: "2",
    name: "Mobile Recharge",
    date: "Yesterday, 09:45 AM",
    type: "PNG",
    bgClass: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    id: "3",
    name: "Electricity Bill",
    date: "21 May, 09:30 AM",
    type: "PDF",
    bgClass: "bg-red-50",
    iconColor: "text-red-500",
  },
  {
    id: "4",
    name: "Payment Screenshot",
    date: "20 May, 06:20 PM",
    type: "JPG",
    bgClass: "bg-green-50",
    iconColor: "text-green-500",
  },
];

const typeIcon: Record<string, React.ReactNode> = {
  JPG: <Image className="size-8" />,
  PNG: <FileImage className="size-8" />,
  PDF: <FileText className="size-8" />,
};

const typeBadge: Record<string, string> = {
  JPG: "bg-amber-100 text-amber-700",
  PNG: "bg-blue-100 text-blue-700",
  PDF: "bg-red-100 text-red-700",
};

function formatBillDate(dateStr: string, timeStr?: string | null): string {
  try {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const txDate = new Date(dateStr);
    
    const isToday = txDate.toDateString() === today.toDateString();
    const isYesterday = txDate.toDateString() === yesterday.toDateString();
    
    let timeFormatted = "";
    if (timeStr) {
      const parts = timeStr.split(":");
      if (parts.length >= 2) {
        let hour = parseInt(parts[0], 10);
        const min = parts[1];
        const ampm = hour >= 12 ? "PM" : "AM";
        hour = hour % 12;
        hour = hour ? hour : 12;
        const hourStr = hour < 10 ? `0${hour}` : `${hour}`;
        timeFormatted = `, ${hourStr}:${min} ${ampm}`;
      }
    }
    
    if (isToday) {
      return `Today${timeFormatted}`;
    } else if (isYesterday) {
      return `Yesterday${timeFormatted}`;
    } else {
      const day = txDate.getDate();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const month = monthNames[txDate.getMonth()];
      return `${day} ${month}${timeFormatted}`;
    }
  } catch (e) {
    return dateStr;
  }
}

export interface RecentBillsProps {
  data?: {
    id: number;
    name: string;
    date: string;
    time?: string | null;
    attachment_url: string;
  }[];
}

export function RecentBills({ data = [] }: RecentBillsProps) {
  const billsList: Bill[] = data.length > 0 ? data.map((item) => {
    const ext = item.attachment_url.split(".").pop()?.toUpperCase() ?? "JPG";
    const type: "JPG" | "PNG" | "PDF" = (ext === "PNG" || ext === "PDF") ? ext : "JPG";
    
    const bgClass = type === "JPG" ? "bg-amber-50" : type === "PNG" ? "bg-blue-50" : "bg-red-50";
    const iconColor = type === "JPG" ? "text-amber-500" : type === "PNG" ? "text-blue-500" : "text-red-500";

    return {
      id: String(item.id),
      name: item.name,
      date: formatBillDate(item.date, item.time),
      type,
      bgClass,
      iconColor,
      attachment_url: item.attachment_url,
    };
  }) : defaultBills;

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Recent Bills & Attachments
          </CardTitle>
          <button className="text-xs text-indigo-600 font-medium hover:underline">
            View All
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-4 gap-3">
          {billsList.map((bill) => (
            <div
              key={bill.id}
              className="group cursor-pointer"
              onClick={() => bill.attachment_url && window.open(bill.attachment_url, "_blank")}
            >
              {/* Thumbnail */}
              <div
                className={cn(
                  "h-24 rounded-xl flex items-center justify-center mb-2 transition-transform group-hover:scale-105",
                  bill.bgClass,
                  bill.iconColor
                )}
              >
                {typeIcon[bill.type]}
              </div>
              {/* Meta */}
              <p className="text-xs font-semibold truncate leading-tight">
                {bill.name}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                {bill.date}
              </p>
              <span
                className={cn(
                  "inline-block mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded",
                  typeBadge[bill.type]
                )}
              >
                {bill.type}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function RecentBillsSkeleton() {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Recent Bills & Attachments
          </CardTitle>
          <div className="h-4 bg-slate-100 rounded w-12 animate-pulse" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-3 bg-slate-100 rounded w-3/4 animate-pulse" />
              <div className="h-2.5 bg-slate-100 rounded w-1/2 animate-pulse" />
              <div className="h-4 bg-slate-100 rounded w-8 animate-pulse" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
