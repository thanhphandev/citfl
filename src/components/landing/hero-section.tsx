"use client";

import { easeOut, motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Target,
  BarChart3,
  Zap,
  Activity,
  Award,
  Gauge,
  LineChart,
  PieChart,
  Brain,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easeOut,
    },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const floatAnimation = {
  y: [0, -15, 0],
  transition: {
    duration: 4,
    repeat: Infinity,
    ease: easeOut,
  },
};

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden px-4 pt-20 pb-16 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[url('/grid.jpg')] [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] bg-center" />

      {/* Main Content */}
      <div className="relative mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          {/* Left Column - Text Content */}
          <motion.div
            className="text-center lg:text-left"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* University Badge */}
            <motion.div variants={fadeIn} className="mb-8 inline-flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-indigo-600/20 bg-gradient-to-r from-indigo-600/10 to-purple-600/10 px-4 py-2">
                <div className="flex -space-x-1">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                  <div className="animation-delay-200 h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                  <div className="animation-delay-400 h-2 w-2 animate-pulse rounded-full bg-purple-500" />
                </div>
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-sm font-semibold text-transparent">
                  An Giang University
                </span>
              </div>
            </motion.div>

            {/* Main Heading */}
            <motion.div variants={fadeIn} className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
                <span className="block text-gray-900 dark:text-white">Hệ thống đánh giá</span>
                <span className="mt-2 block">
                  <span className="relative">
                    <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-30 blur-2xl" />
                    <span className="relative bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                      KPI thông minh
                    </span>
                  </span>
                </span>
              </h1>

              <p className="max-w-2xl text-xl text-gray-600 dark:text-gray-300">
                Giải pháp toàn diện cho việc quản lý, theo dõi và đánh giá hiệu suất làm việc tại
                AGU với
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {" "}
                  AI tích hợp
                </span>
                .
              </p>
            </motion.div>

            {/* Feature List */}
            <motion.div variants={fadeIn} className="mt-8 space-y-3">
              {[
                "Theo dõi KPI real-time cho từng phòng ban",
                "Báo cáo tự động và insights thông minh",
                "Tích hợp đầy đủ với Google Services",
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  </div>
                  <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                </div>
              ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeIn}
              className="mt-10 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start"
            >
              <Button
                size="lg"
                asChild
                className="group relative h-14 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 font-semibold text-white shadow-xl transition-all duration-300 hover:from-indigo-700 hover:to-purple-700 hover:shadow-2xl"
              >
                <Link href="/dashboard">
                  <Gauge className="mr-2 h-5 w-5" />
                  Truy cập Dashboard
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                asChild
                className="h-14 rounded-xl border-2 border-gray-300 px-8 font-semibold transition-all duration-300 hover:border-indigo-600 dark:border-gray-600 dark:hover:border-indigo-500"
              >
                <Link href="/demo">
                  <Activity className="mr-2 h-5 w-5" />
                  Xem Demo
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Column - Interactive Visual */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="relative">
              {/* Main Dashboard Card */}
              <motion.div
                animate={floatAnimation}
                className="relative rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-800"
              >
                {/* Dashboard Header */}
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">AGU Dashboard</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Real-time Analytics
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div className="h-3 w-3 animate-pulse rounded-full bg-green-500" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                  </div>
                </div>

                {/* KPI Metrics Grid */}
                <div className="mb-6 grid grid-cols-2 gap-4">
                  {[
                    {
                      icon: TrendingUp,
                      label: "Tăng trưởng",
                      value: "+32%",
                      color: "from-green-500 to-emerald-500",
                    },
                    {
                      icon: Target,
                      label: "Mục tiêu",
                      value: "87%",
                      color: "from-blue-500 to-indigo-500",
                    },
                    {
                      icon: Users,
                      label: "Nhân sự",
                      value: "224",
                      color: "from-purple-500 to-pink-500",
                    },
                    {
                      icon: Award,
                      label: "Đạt chuẩn",
                      value: "96%",
                      color: "from-amber-500 to-orange-500",
                    },
                  ].map((metric, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <metric.icon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <span
                          className={`bg-gradient-to-r text-lg font-bold ${metric.color} bg-clip-text text-transparent`}
                        >
                          {metric.value}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{metric.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Performance Chart */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Hiệu suất tổng thể</span>
                    <span className="font-semibold text-gray-900 dark:text-white">92%</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { dept: "CNTT", value: 95, color: "from-indigo-500 to-blue-500" },
                      { dept: "Hành chánh", value: 88, color: "from-purple-500 to-pink-500" },
                      { dept: "Đào tạo", value: 92, color: "from-emerald-500 to-green-500" },
                      { dept: "Nghiên cứu", value: 85, color: "from-amber-500 to-orange-500" },
                    ].map((item, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600 dark:text-gray-400">{item.dept}</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {item.value}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                          <motion.div
                            className={`h-full bg-gradient-to-r ${item.color} rounded-full`}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.value}%` }}
                            transition={{
                              delay: 1.2 + index * 0.1,
                              duration: 0.8,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Floating Cards */}
              <motion.div
                className="absolute -top-6 -right-6 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-800"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.5 }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
                    <Brain className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      AI Insights
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">12 recommendations</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-6 -left-6 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-800"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.7 }}
              >
                <div className="flex items-center gap-3">
                  <LineChart className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      +18% tháng này
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">So với tháng trước</p>
                  </div>
                </div>
              </motion.div>

              {/* Decorative Elements */}
              <div className="absolute -inset-10 -z-10">
                <div className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-indigo-400/20 to-purple-400/20 blur-3xl" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        .animation-delay-400 {
          animation-delay: 400ms;
        }
      `}</style>
    </section>
  );
}
