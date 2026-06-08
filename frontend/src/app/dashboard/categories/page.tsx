"use client";

import { useEffect, useState } from "react";
import {
  LayoutGrid,
  TrendingDown,
  TrendingUp,
  ArrowLeftRight,
} from "lucide-react";
import { SummaryStatCard } from "@/components/dashboard/summary-stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { CategoriesTable } from "@/components/categories/categories-table";
import { CategorySummaryChart } from "@/components/categories/category-summary-chart";
import { QuickActions } from "@/components/categories/quick-actions";
import { TipsCard } from "@/components/categories/tips-card";
import { AddCategoryDialog } from "@/components/categories/add-category-dialog";
import { categories as categoriesApi, Category } from "@/lib/api";

export default function CategoriesPage() {
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogDefaultType, setDialogDefaultType] = useState("expense");

  const fetchCategories = async () => {
    try {
      const data = await categoriesApi.list();
      setCategoriesList(data);
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleOpenDialog = (type: string) => {
    setDialogDefaultType(type);
    setIsDialogOpen(true);
  };

  // Compute stat counts dynamically
  const expenseCount = categoriesList.filter(c => c.type === "expense").length;
  const incomeCount = categoriesList.filter(c => c.type === "income").length;
  const transferCount = categoriesList.filter(c => c.type === "saving" || c.type === "credit" || c.type === "transfer").length;
  const totalCount = categoriesList.length;

  const categoriesStats = [
    {
      title: "Total Categories",
      value: String(totalCount),
      subtitle: "Distribution",
      subtitleValue: `${expenseCount} Exp • ${incomeCount} Inc • ${transferCount} Trf`,
      changePercent: 0,
      changePositive: true,
      icon: <LayoutGrid className="size-5" />,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Expense Categories",
      value: String(expenseCount),
      subtitle: "Target",
      subtitleValue: "Track expenses",
      changePercent: 0,
      changePositive: true,
      icon: <TrendingDown className="size-5" />,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    {
      title: "Income Categories",
      value: String(incomeCount),
      subtitle: "Target",
      subtitleValue: "Track income",
      changePercent: 0,
      changePositive: true,
      icon: <TrendingUp className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Transfer Categories",
      value: String(transferCount),
      subtitle: "Target",
      subtitleValue: "Internal transfers",
      changePercent: 0,
      changePositive: true,
      icon: <ArrowLeftRight className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <>
      <PageHeader
        title="Categories"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Category"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
        onCtaClick={() => handleOpenDialog("expense")}
      />
      
      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {categoriesStats.map((stat) => (
            <SummaryStatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Categories Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Categories Table */}
          <div className="lg:col-span-2">
            <CategoriesTable
              categoriesList={categoriesList}
              isLoading={isLoading}
              onRefresh={handleRefresh}
            />
          </div>

          {/* Right: Charts and Quick Actions */}
          <div className="lg:col-span-1 space-y-4">
            <CategorySummaryChart categoriesList={categoriesList} />
            <QuickActions onAction={handleOpenDialog} />
            <TipsCard />
          </div>
        </div>
      </div>

      <AddCategoryDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={handleRefresh}
        defaultType={dialogDefaultType}
      />
    </>
  );
}
