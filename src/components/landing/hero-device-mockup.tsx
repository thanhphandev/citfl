"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Target,
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Zap,
} from "lucide-react";

export function HeroDeviceMockup() {
  return (
    <motion.div
      className="relative mx-auto mt-16 max-w-6xl lg:mt-20"
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.5 }}
    >
      {/* Desktop Browser Window */}
      <div className="relative">
        {/* Glow Effect */}
        <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl" />

        <motion.div
          className="border-border/50 from-card/95 via-card/90 to-muted/50 relative overflow-hidden rounded-2xl border bg-gradient-to-br shadow-2xl backdrop-blur-xl"
          whileHover={{
            rotateX: 1,
            rotateY: -1,
            scale: 1.01,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={{
            transformStyle: "preserve-3d",
            perspective: "1500px",
          }}
        >
          {/* Browser Chrome with 3D depth */}
          <div
            className="border-border/50 from-muted/80 via-muted/60 to-muted/80 flex items-center gap-2 border-b bg-gradient-to-r px-4 py-3 backdrop-blur-sm"
            style={{ transform: "translateZ(20px)" }}
          >
            <div className="flex gap-1.5">
              <motion.div
                className="h-3 w-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50"
                whileHover={{ scale: 1.2, boxShadow: "0 0 20px rgba(239, 68, 68, 0.8)" }}
              />
              <motion.div
                className="h-3 w-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50"
                whileHover={{ scale: 1.2, boxShadow: "0 0 20px rgba(234, 179, 8, 0.8)" }}
              />
              <motion.div
                className="h-3 w-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"
                whileHover={{ scale: 1.2, boxShadow: "0 0 20px rgba(34, 197, 94, 0.8)" }}
              />
            </div>
            <div className="bg-background/80 ml-4 flex flex-1 items-center gap-2 rounded-lg px-4 py-1.5 shadow-inner">
              <motion.div
                className="h-3 w-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-muted-foreground text-xs font-medium">
                citfl-management.app
              </span>
              <div className="bg-primary/10 ml-auto flex items-center gap-1 rounded-md px-2 py-0.5">
                <Zap className="text-primary h-3 w-3" />
                <span className="text-primary text-xs font-bold">Live</span>
              </div>
            </div>
          </div>

          {/* Dashboard Content with Layered 3D */}
          <div className="p-6 lg:p-8" style={{ transform: "translateZ(30px)" }}>
            {/* Header Stats Row with 3D Cards */}
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  icon: Target,
                  label: "Tổng KPI",
                  value: "248",
                  change: "+12%",
                  color: "from-blue-500 to-cyan-500",
                },
                {
                  icon: TrendingUp,
                  label: "Đạt mục tiêu",
                  value: "87%",
                  change: "+5%",
                  color: "from-green-500 to-emerald-500",
                },
                {
                  icon: Users,
                  label: "Nhân viên",
                  value: "156",
                  change: "+8",
                  color: "from-purple-500 to-pink-500",
                },
                {
                  icon: Activity,
                  label: "Hoạt động",
                  value: "1.2k",
                  change: "+18%",
                  color: "from-orange-500 to-red-500",
                },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, z: -50 }}
                  animate={{ opacity: 1, y: 0, z: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{
                    y: -12,
                    z: 60,
                    rotateX: 5,
                    rotateY: -5,
                    scale: 1.05,
                  }}
                  className="group border-border/50 bg-card/80 hover:border-primary/50 relative overflow-hidden rounded-2xl border p-4 backdrop-blur-sm transition-all hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)]"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: `translateZ(${20 + index * 5}px)`,
                  }}
                >
                  {/* Animated Background Gradient */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 transition-opacity group-hover:opacity-10`}
                  />

                  {/* Icon with 3D effect */}
                  <motion.div
                    className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}
                    style={{ transform: "translateZ(15px)" }}
                    whileHover={{
                      scale: 1.1,
                      rotateZ: 5,
                      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <stat.icon className="h-5 w-5 text-white drop-shadow-lg" />
                  </motion.div>

                  {/* Content with depth */}
                  <div style={{ transform: "translateZ(10px)" }}>
                    <div className="mb-1 text-2xl font-bold lg:text-3xl">{stat.value}</div>
                    <div className="text-muted-foreground mb-2 text-xs">{stat.label}</div>

                    {/* Change Indicator */}
                    <div className="flex items-center gap-1 text-xs font-medium text-green-500">
                      <ArrowUpRight className="h-3 w-3" />
                      <span>{stat.change}</span>
                    </div>
                  </div>

                  {/* Glow effect on hover */}
                  <div
                    className={`absolute -inset-1 rounded-2xl bg-gradient-to-br ${stat.color} opacity-0 blur-xl transition-opacity group-hover:opacity-30`}
                  />

                  {/* Shine effect */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 transition-opacity group-hover:opacity-100" />
                </motion.div>
              ))}
            </div>

            {/* Main Chart Section with Enhanced 3D */}
            <motion.div
              initial={{ opacity: 0, y: 20, z: -30 }}
              animate={{ opacity: 1, y: 0, z: 0 }}
              transition={{ delay: 1.1 }}
              whileHover={{
                y: -8,
                z: 40,
                rotateX: 3,
                scale: 1.01,
              }}
              className="border-border/50 from-card/80 via-card/60 to-muted/40 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-sm"
              style={{
                transformStyle: "preserve-3d",
                transform: "translateZ(25px)",
              }}
            >
              {/* Animated gradient border */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 transition-opacity hover:opacity-100" />

              {/* Chart Header with depth */}
              <div
                className="relative z-10 mb-6 flex items-center justify-between"
                style={{ transform: "translateZ(15px)" }}
              >
                <div>
                  <h3 className="text-lg font-semibold">Hiệu suất tháng này</h3>
                  <p className="text-muted-foreground text-sm">Theo dõi tiến độ KPI real-time</p>
                </div>
                <motion.div
                  className="border-border/50 bg-background/80 flex items-center gap-2 rounded-lg border px-3 py-1.5 shadow-lg backdrop-blur-sm"
                  animate={{
                    boxShadow: [
                      "0 4px 6px rgba(0,0,0,0.1)",
                      "0 4px 20px rgba(34,197,94,0.3)",
                      "0 4px 6px rgba(0,0,0,0.1)",
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <motion.div
                    className="h-2 w-2 rounded-full bg-green-500"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-xs font-medium">Live Update</span>
                </motion.div>
              </div>

              {/* Animated Chart with 3D bars */}
              <div
                className="relative h-48 lg:h-64"
                style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
              >
                <div className="absolute inset-0 flex items-end justify-between gap-2">
                  {[65, 78, 82, 75, 88, 92, 85, 90, 95, 88, 93, 97].map((height, i) => (
                    <div key={i} className="group relative flex flex-1 flex-col items-center">
                      {/* 3D Bar with depth */}
                      <motion.div
                        className="relative w-full rounded-t-lg bg-gradient-to-t from-blue-500 via-purple-500 to-pink-500 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                        initial={{ height: 0, z: -20 }}
                        animate={{ height: `${height}%`, z: 0 }}
                        transition={{
                          delay: 1.2 + i * 0.05,
                          duration: 0.6,
                          ease: "easeOut",
                        }}
                        whileHover={{
                          scale: 1.1,
                          z: 30,
                          rotateX: 5,
                          boxShadow: "0 0 40px rgba(168, 85, 247, 0.8)",
                        }}
                        style={{
                          transformStyle: "preserve-3d",
                          transformOrigin: "bottom",
                        }}
                      >
                        {/* Bar front face */}
                        <div className="absolute inset-0 rounded-t-lg bg-gradient-to-t from-pink-400 via-purple-400 to-blue-400 opacity-0 transition-opacity group-hover:opacity-100" />

                        {/* Bar top face (3D effect) */}
                        <div
                          className="absolute -top-1 right-0 left-0 h-1 rounded-t-lg bg-gradient-to-r from-pink-300 via-purple-300 to-blue-300"
                          style={{ transform: "rotateX(90deg) translateZ(-0.5px)" }}
                        />

                        {/* Value Tooltip with 3D */}
                        <motion.div
                          className="bg-foreground text-background absolute -top-10 left-1/2 -translate-x-1/2 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap opacity-0 shadow-2xl transition-opacity group-hover:opacity-100"
                          style={{ transform: "translateZ(40px)" }}
                          whileHover={{ scale: 1.1 }}
                        >
                          {height}%
                          <div className="bg-foreground absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rotate-45" />
                        </motion.div>
                      </motion.div>

                      {/* Month Label with depth */}
                      <div
                        className="text-muted-foreground mt-2 text-xs font-medium"
                        style={{ transform: "translateZ(5px)" }}
                      >
                        T{i + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart Footer Stats with 3D cards */}
              <div
                className="border-border/50 relative z-10 mt-6 grid grid-cols-3 gap-4 border-t pt-4"
                style={{ transform: "translateZ(10px)" }}
              >
                {[
                  {
                    icon: CheckCircle2,
                    label: "Hoàn thành",
                    value: "248/285",
                    color: "text-green-500",
                    bg: "bg-green-500/10",
                  },
                  {
                    icon: Clock,
                    label: "Đang xử lý",
                    value: "37",
                    color: "text-yellow-500",
                    bg: "bg-yellow-500/10",
                  },
                  {
                    icon: TrendingUp,
                    label: "Tăng trưởng",
                    value: "+24%",
                    color: "text-blue-500",
                    bg: "bg-blue-500/10",
                  },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="border-border/30 bg-background/60 hover:border-primary/50 flex items-center gap-3 rounded-xl border p-3 backdrop-blur-sm transition-all hover:shadow-lg"
                    whileHover={{
                      y: -4,
                      z: 20,
                      scale: 1.05,
                    }}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <motion.div
                      className={`rounded-lg ${item.bg} p-2 shadow-md ${item.color}`}
                      whileHover={{ rotate: 360, scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      <item.icon className="h-4 w-4" />
                    </motion.div>
                    <div>
                      <div className="text-muted-foreground text-xs">{item.label}</div>
                      <div className="font-semibold">{item.value}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Multi-layer Shimmer Effect */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tl from-cyan-500/5 via-fuchsia-500/5 to-orange-500/5" />

          {/* Animated scan line */}
          <motion.div
            className="via-primary pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
            animate={{
              top: ["0%", "100%"],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </motion.div>

        {/* Floating Mobile Preview with Enhanced 3D */}
        <motion.div
          className="absolute -right-8 -bottom-16 hidden w-56 lg:-right-12 lg:-bottom-20 lg:block lg:w-64 xl:-right-16 xl:w-72"
          initial={{ opacity: 0, x: 100, y: 100, rotateY: -45 }}
          animate={{ opacity: 1, x: 0, y: 0, rotateY: 0 }}
          transition={{ duration: 1.2, delay: 1.5, type: "spring" }}
          whileHover={{
            rotateY: 12,
            rotateX: -10,
            scale: 1.08,
            z: 100,
          }}
          style={{
            transformStyle: "preserve-3d",
            perspective: "2000px",
            transform: "translateZ(80px) rotateY(-8deg)",
          }}
        >
          {/* Multi-layer Phone Glow */}
          <div className="absolute -inset-3 animate-pulse rounded-[3.5rem] bg-gradient-to-br from-blue-500/40 via-purple-500/40 to-pink-500/40 blur-3xl" />
          <div className="absolute -inset-2 animate-pulse rounded-[3rem] bg-gradient-to-br from-cyan-500/30 via-fuchsia-500/30 to-orange-500/30 blur-2xl [animation-delay:0.5s]" />

          <div
            className="border-foreground/95 bg-background relative overflow-hidden rounded-[2.5rem] border-[12px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)]"
            style={{ transform: "translateZ(40px)" }}
          >
            {/* Dynamic Island / Notch */}
            <div className="bg-foreground/95 absolute top-0 left-1/2 z-20 h-7 w-36 -translate-x-1/2 rounded-b-3xl" />

            {/* Phone Screen */}
            <div className="from-background to-muted/30 relative h-[520px] overflow-hidden bg-gradient-to-br">
              {/* Status Bar */}
              <div className="relative z-10 flex items-center justify-between px-6 pt-10 text-xs">
                <span className="font-medium">9:41</span>
                <div className="flex items-center gap-1">
                  <div className="h-1 w-1 rounded-full bg-green-500" />
                  <div className="h-1 w-1 rounded-full bg-green-500" />
                  <div className="h-1 w-1 rounded-full bg-green-500" />
                  <div className="h-1 w-1 rounded-full bg-green-500" />
                  <Activity className="ml-1 h-3 w-3" />
                </div>
              </div>

              {/* Mobile Content */}
              <div className="p-4">
                {/* Header */}
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-bold">Dashboard</h4>
                    <p className="text-muted-foreground text-xs">Hôm nay</p>
                  </div>
                  <div className="rounded-full bg-gradient-to-br from-blue-500 to-purple-500 p-2">
                    <Target className="h-4 w-4 text-white" />
                  </div>
                </div>

                {/* Mobile Stats Grid */}
                <div className="mb-4 grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "KPI Active",
                      value: "24",
                      color: "from-blue-500 to-cyan-500",
                      icon: Target,
                    },
                    {
                      label: "Hoàn thành",
                      value: "87%",
                      color: "from-green-500 to-emerald-500",
                      icon: TrendingUp,
                    },
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.color} p-4 text-white shadow-lg`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.7 + index * 0.1 }}
                    >
                      <stat.icon className="mb-2 h-5 w-5 opacity-80" />
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-xs opacity-90">{stat.label}</div>

                      {/* Shine Effect */}
                      <div className="absolute top-0 right-0 h-16 w-16 rounded-full bg-white/20 blur-xl" />
                    </motion.div>
                  ))}
                </div>

                {/* Mobile Chart */}
                <div className="border-border/50 bg-card/50 rounded-2xl border p-4 backdrop-blur-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium">Tuần này</span>
                    <span className="text-xs text-green-500">+12%</span>
                  </div>
                  <div className="flex h-24 items-end justify-between gap-1.5">
                    {[60, 75, 82, 70, 88, 92, 85].map((height, i) => (
                      <motion.div
                        key={i}
                        className="from-primary to-primary/50 flex-1 rounded-t-md bg-gradient-to-t"
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: 1.9 + i * 0.05 }}
                      />
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="mt-4 space-y-2">
                  {[
                    { label: "KPI mới được thêm", time: "2 phút trước" },
                    { label: "Báo cáo tuần đã sẵn sàng", time: "1 giờ trước" },
                  ].map((activity, index) => (
                    <motion.div
                      key={index}
                      className="border-border/50 bg-card/50 flex items-center gap-3 rounded-xl border p-3 backdrop-blur-sm"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 2.1 + index * 0.1 }}
                    >
                      <div className="bg-primary/10 rounded-lg p-2">
                        <Activity className="text-primary h-3 w-3" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-medium">{activity.label}</div>
                        <div className="text-muted-foreground text-xs">{activity.time}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Phone Screen Glow */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5" />
            </div>
          </div>

          {/* Phone Shadow */}
          <div className="bg-foreground/30 absolute -bottom-6 left-1/2 h-12 w-3/4 -translate-x-1/2 rounded-full blur-3xl" />
        </motion.div>

        {/* Floating Metric Cards with Enhanced 3D */}
        <motion.div
          className="absolute top-1/4 -left-8 hidden lg:block xl:-left-12"
          initial={{ opacity: 0, x: -100, z: -50 }}
          animate={{ opacity: 1, x: 0, z: 0 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 100 }}
          whileHover={{
            x: -5,
            z: 80,
            rotateY: 15,
            scale: 1.1,
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: "translateZ(60px)",
          }}
        >
          <motion.div
            className="bg-card/95 rounded-2xl border-2 border-green-500/20 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            animate={{
              y: [0, -15, 0],
              rotateZ: [0, 2, 0, -2, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Glow effect */}
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-green-500/30 to-emerald-500/30 opacity-50 blur-xl" />

            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <motion.div
                  className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 p-2.5 shadow-lg"
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                  style={{ transform: "translateZ(20px)" }}
                >
                  <TrendingUp className="h-5 w-5 text-white drop-shadow-lg" />
                </motion.div>
                <span className="text-muted-foreground text-xs font-semibold">Tăng trưởng</span>
              </div>
              <div
                className="text-4xl font-black text-green-500 drop-shadow-lg"
                style={{ transform: "translateZ(15px)" }}
              >
                +24%
              </div>
              <div className="text-muted-foreground mt-1 text-xs font-medium">
                So với tháng trước
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute top-1/3 -right-8 hidden lg:block xl:-right-12"
          initial={{ opacity: 0, x: 100, z: -50 }}
          animate={{ opacity: 1, x: 0, z: 0 }}
          transition={{ delay: 1.4, type: "spring", stiffness: 100 }}
          whileHover={{
            x: 5,
            z: 80,
            rotateY: -15,
            scale: 1.1,
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: "translateZ(60px)",
          }}
        >
          <motion.div
            className="bg-card/95 rounded-2xl border-2 border-blue-500/20 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            animate={{
              y: [0, 15, 0],
              rotateZ: [0, -2, 0, 2, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          >
            {/* Glow effect */}
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-blue-500/30 to-cyan-500/30 opacity-50 blur-xl" />

            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <motion.div
                  className="rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-2.5 shadow-lg"
                  whileHover={{ rotate: -360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                  style={{ transform: "translateZ(20px)" }}
                >
                  <Users className="h-5 w-5 text-white drop-shadow-lg" />
                </motion.div>
                <span className="text-muted-foreground text-xs font-semibold">Hiệu suất</span>
              </div>
              <div className="flex items-baseline gap-1" style={{ transform: "translateZ(15px)" }}>
                <div className="text-4xl font-black text-blue-500 drop-shadow-lg">92</div>
                <div className="text-muted-foreground text-2xl font-bold">%</div>
              </div>
              <div className="text-muted-foreground mt-1 text-xs font-medium">Trung bình team</div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Global 3D Animation Styles */}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) translateZ(0px);
          }
          50% {
            transform: translateY(-20px) translateZ(10px);
          }
        }

        @keyframes glow {
          0%,
          100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </motion.div>
  );
}
