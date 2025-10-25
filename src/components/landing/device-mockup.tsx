"use client";

import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Users, Target } from "lucide-react";

export function DeviceMockup() {
  return (
    <section className="relative px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          {/* Desktop Preview with 3D Effect */}
          <div className="relative mx-auto max-w-5xl">
            <motion.div
              className="border-border/50 from-card via-card to-muted/30 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-8 shadow-2xl"
              style={{
                transformStyle: "preserve-3d",
                perspective: "1000px",
              }}
              whileHover={{
                rotateX: 2,
                rotateY: -2,
                scale: 1.02,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              {/* Browser Header */}
              <div className="mb-4 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                </div>
                <div className="bg-muted text-muted-foreground ml-4 flex-1 rounded-md px-3 py-1.5 text-xs">
                  https://kpi-citfl.agu.edu.vn/dashboard
                </div>
              </div>

              {/* Dashboard Preview */}
              <div className="border-border/50 bg-background rounded-lg border p-6">
                {/* Stats Grid */}
                <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    {
                      icon: Target,
                      label: "Tổng KPI",
                      value: "248",
                      color: "from-blue-500 to-cyan-500",
                    },
                    {
                      icon: TrendingUp,
                      label: "Đạt mục tiêu",
                      value: "87%",
                      color: "from-green-500 to-emerald-500",
                    },
                    {
                      icon: Users,
                      label: "Nhân viên",
                      value: "156",
                      color: "from-purple-500 to-pink-500",
                    },
                    {
                      icon: BarChart3,
                      label: "Phòng ban",
                      value: "12",
                      color: "from-orange-500 to-red-500",
                    },
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="group border-border/50 bg-card hover:border-primary/50 relative overflow-hidden rounded-lg border p-4 transition-all hover:shadow-lg"
                    >
                      <div
                        className={`mb-2 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${stat.color}`}
                      >
                        <stat.icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-muted-foreground text-xs">{stat.label}</div>

                      {/* Animated gradient overlay */}
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 transition-opacity group-hover:opacity-5`}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Chart Preview */}
                <div className="border-border/50 bg-muted/30 relative h-48 overflow-hidden rounded-lg border p-4">
                  <div className="mb-2 text-sm font-medium">Hiệu suất theo tháng</div>
                  <div className="flex h-32 items-end justify-between gap-2">
                    {[65, 78, 82, 75, 88, 92, 85, 90, 95, 88, 93, 97].map((height, i) => (
                      <motion.div
                        key={i}
                        className="relative flex-1 rounded-t-md bg-gradient-to-t from-blue-500 to-purple-500"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${height}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05, duration: 0.5 }}
                      >
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-t from-purple-400 to-pink-400 opacity-0"
                          whileHover={{ opacity: 1 }}
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3D Glow Effect */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5" />
            </motion.div>

            {/* Mobile Preview - Floating */}
            <motion.div
              className="absolute -right-4 -bottom-12 w-48 sm:-right-8 sm:-bottom-8 sm:w-64"
              initial={{ opacity: 0, x: 50, y: 50 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              whileHover={{
                rotateY: 5,
                rotateX: -5,
                scale: 1.05,
              }}
              style={{
                transformStyle: "preserve-3d",
                perspective: "1000px",
              }}
            >
              <div className="border-foreground/90 bg-background relative overflow-hidden rounded-[2.5rem] border-8 shadow-2xl">
                {/* Phone Notch */}
                <div className="bg-foreground/90 absolute top-0 left-1/2 z-10 h-6 w-32 -translate-x-1/2 rounded-b-2xl" />

                {/* Phone Screen */}
                <div className="from-background to-muted/30 relative h-[480px] overflow-hidden bg-gradient-to-br">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between px-6 pt-8 text-xs">
                    <span>9:41</span>
                    <div className="flex gap-1">
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                    </div>
                  </div>

                  {/* Mobile Dashboard Content */}
                  <div className="p-4">
                    <div className="mb-4 text-lg font-bold">Dashboard</div>

                    {/* Mobile Stats */}
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      {[
                        { label: "KPI Active", value: "24", color: "from-blue-500 to-cyan-500" },
                        {
                          label: "Hoàn thành",
                          value: "87%",
                          color: "from-green-500 to-emerald-500",
                        },
                      ].map((stat, index) => (
                        <motion.div
                          key={index}
                          className={`rounded-xl bg-gradient-to-br ${stat.color} p-3 text-white shadow-lg`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.5 + index * 0.1 }}
                        >
                          <div className="text-2xl font-bold">{stat.value}</div>
                          <div className="text-xs opacity-90">{stat.label}</div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Mobile Chart */}
                    <div className="border-border/50 bg-card rounded-xl border p-3">
                      <div className="mb-2 text-xs font-medium">Tuần này</div>
                      <div className="flex h-20 items-end justify-between gap-1">
                        {[60, 75, 82, 70, 88, 92, 85].map((height, i) => (
                          <motion.div
                            key={i}
                            className="from-primary to-primary/50 flex-1 rounded-t bg-gradient-to-t"
                            initial={{ height: 0 }}
                            whileInView={{ height: `${height}%` }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.6 + i * 0.05 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phone Glow */}
                <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10" />
              </div>

              {/* Phone Shadow */}
              <div className="bg-foreground/20 absolute -bottom-4 left-1/2 h-8 w-3/4 -translate-x-1/2 rounded-full blur-2xl" />
            </motion.div>
          </div>

          {/* Floating Elements */}
          <motion.div
            className="absolute top-1/4 -left-8 hidden lg:block"
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="border-border/50 bg-card/80 rounded-2xl border p-4 shadow-xl backdrop-blur-sm">
              <div className="text-muted-foreground mb-2 text-xs font-medium">Tăng trưởng</div>
              <div className="text-2xl font-bold text-green-500">+24%</div>
            </div>
          </motion.div>

          <motion.div
            className="absolute top-1/3 -right-8 hidden lg:block"
            animate={{
              y: [0, 20, 0],
              rotate: [0, -5, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          >
            <div className="border-border/50 bg-card/80 rounded-2xl border p-4 shadow-xl backdrop-blur-sm">
              <div className="text-muted-foreground mb-2 text-xs font-medium">Hiệu suất</div>
              <div className="flex items-center gap-2">
                <TrendingUp className="text-primary h-5 w-5" />
                <div className="text-2xl font-bold">92%</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
