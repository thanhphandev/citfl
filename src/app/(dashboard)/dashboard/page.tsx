import React from "react";

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Tổng quan</h1>
        <p className="text-muted-foreground">Chào mừng bạn đến với hệ thống quản lý KPI CITFL</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Tổng KPI", value: "24", change: "+12%", trend: "up" },
          { title: "Hoàn thành", value: "18", change: "+8%", trend: "up" },
          { title: "Đang thực hiện", value: "5", change: "-2%", trend: "down" },
          { title: "Quá hạn", value: "1", change: "0%", trend: "neutral" },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-card rounded-lg border p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold">{stat.value}</h3>
                <span
                  className={`text-sm font-medium ${
                    stat.trend === "up"
                      ? "text-green-600 dark:text-green-500"
                      : stat.trend === "down"
                        ? "text-red-600 dark:text-red-500"
                        : "text-muted-foreground"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-card rounded-lg border shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-xl font-semibold">Hoạt động gần đây</h2>
        </div>
        <div className="p-6">
          <p className="text-muted-foreground">Nội dung hoạt động sẽ được hiển thị ở đây...</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
