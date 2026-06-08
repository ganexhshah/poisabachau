import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, UserMinus } from "lucide-react";

interface CreditOverviewProps {
  creditGiven?: number;
  creditTaken?: number;
}

export function CreditOverview({ creditGiven = 5500, creditTaken = 2000 }: CreditOverviewProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">Credit Overview</CardTitle>
          <button className="text-xs text-indigo-600 font-medium hover:underline">
            View All
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-3">
          {/* You Gave */}
          <div className="rounded-xl bg-green-50 border border-green-100 p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="size-9 rounded-full bg-green-100 flex items-center justify-center">
                <UserPlus className="size-4 text-green-600" />
              </div>
              <p className="text-sm font-semibold text-green-700">
                You Gave
                <span className="block text-[10px] font-normal text-muted-foreground">
                  (To Others)
                </span>
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-sm font-bold">₹{creditGiven.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Pending</span>
                <span className="text-sm font-semibold text-orange-500">₹{creditGiven.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* You Took */}
          <div className="rounded-xl bg-red-50 border border-red-100 p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="size-9 rounded-full bg-red-100 flex items-center justify-center">
                <UserMinus className="size-4 text-red-500" />
              </div>
              <p className="text-sm font-semibold text-red-600">
                You Took
                <span className="block text-[10px] font-normal text-muted-foreground">
                  (From Others)
                </span>
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-sm font-bold">₹{creditTaken.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Pending</span>
                <span className="text-sm font-semibold text-red-500">₹{creditTaken.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CreditOverviewSkeleton() {
  return (
    <Card className="shadow-sm animate-pulse">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="h-3 bg-slate-200 rounded w-10" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="size-9 rounded-full bg-slate-200 shrink-0" />
                <div className="space-y-1 flex-1">
                  <div className="h-3 bg-slate-200 rounded w-2/3" />
                  <div className="h-2 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex justify-between">
                  <div className="h-3 bg-slate-200 rounded w-8" />
                  <div className="h-3.5 bg-slate-200 rounded w-12" />
                </div>
                <div className="flex justify-between">
                  <div className="h-3 bg-slate-200 rounded w-10" />
                  <div className="h-3.5 bg-slate-200 rounded w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

