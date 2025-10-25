"use client";

import { motion } from "framer-motion";
import { Target, BarChart3, Users, TrendingUp, Shield, Zap, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Target,
    title: "Quản lý KPI thông minh",
    description:
      "Thiết lập, theo dõi và đánh giá KPI một cách dễ dàng với giao diện trực quan và AI hỗ trợ",
    color: "from-blue-500 to-cyan-500",
    benefits: ["AI phân tích", "Tự động hóa", "Dashboard realtime"],
  },
  {
    icon: BarChart3,
    title: "Báo cáo & Phân tích",
    description:
      "Dashboard tổng quan với biểu đồ chi tiết, export báo cáo PDF/Excel, insights thông minh",
    color: "from-purple-500 to-pink-500",
    benefits: ["Export đa dạng", "Biểu đồ tùy chỉnh", "AI insights"],
  },
  {
    icon: Users,
    title: "Quản lý đa cấp",
    description:
      "Phân quyền linh hoạt cho phòng ban, nhân viên với hệ thống phân cấp rõ ràng và bảo mật",
    color: "from-orange-500 to-red-500",
    benefits: ["Role-based access", "Multi-tenant", "Audit logs"],
  },
  {
    icon: TrendingUp,
    title: "Theo dõi tiến độ",
    description: "Cập nhật tiến độ real-time, nhận thông báo tức thì khi có thay đổi quan trọng",
    color: "from-green-500 to-emerald-500",
    benefits: ["Real-time sync", "Push notifications", "Email alerts"],
  },
  {
    icon: Shield,
    title: "Bảo mật cao cấp",
    description: "Dữ liệu được mã hóa end-to-end, tuân thủ GDPR, đảm bảo an toàn tuyệt đối",
    color: "from-indigo-500 to-blue-500",
    benefits: ["End-to-end encryption", "GDPR compliant", "2FA"],
  },
  {
    icon: Zap,
    title: "Hiệu suất cao",
    description: "Xử lý nhanh với Edge computing, CDN toàn cầu, tối ưu cho mọi thiết bị",
    color: "from-yellow-500 to-orange-500",
    benefits: ["Edge computing", "Global CDN", "PWA support"],
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export function FeaturesGrid() {
  return (
    <section className="relative px-4 py-20 sm:px-6 lg:px-8">
      {/* Background Gradient */}
      <div className="via-primary/5 absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-transparent" />

      <div className="mx-auto max-w-7xl">
        <motion.div
          className="mb-16 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div
            variants={fadeIn}
            className="border-primary/20 bg-primary/5 mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium"
          >
            <Zap className="text-primary h-4 w-4" />
            Tính năng
          </motion.div>
          <motion.h2 variants={fadeIn} className="mb-4 text-4xl font-bold sm:text-5xl">
            Tính năng{" "}
            <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Nổi bật
            </span>
          </motion.h2>
          <motion.p variants={fadeIn} className="text-muted-foreground mx-auto max-w-2xl text-lg">
            Tất cả những gì bạn cần để quản lý KPI hiệu quả trong một nền tảng duy nhất
          </motion.p>
        </motion.div>

        <motion.div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={fadeIn}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Card className="group border-border/50 bg-card/50 hover:border-primary/50 hover:shadow-primary/10 relative h-full overflow-hidden p-6 backdrop-blur-sm transition-all hover:shadow-2xl">
                {/* Gradient Background on Hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 transition-opacity group-hover:opacity-5`}
                />

                {/* Icon */}
                <div className="relative z-10 mb-4">
                  <div
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg transition-transform group-hover:scale-110 group-hover:shadow-xl`}
                  >
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="relative z-10 mb-2 text-xl font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground relative z-10 mb-4 text-sm">
                  {feature.description}
                </p>

                {/* Benefits List */}
                <ul className="relative z-10 space-y-2">
                  {feature.benefits.map((benefit, i) => (
                    <li key={i} className="text-muted-foreground flex items-center gap-2 text-xs">
                      <div
                        className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${feature.color}`}
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>

                {/* Arrow Icon */}
                <div className="absolute right-6 bottom-6 translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${feature.color}`}
                  >
                    <ArrowRight className="h-4 w-4 text-white" />
                  </div>
                </div>

                {/* Border Gradient Animation */}
                <div
                  className={`absolute inset-0 rounded-lg bg-gradient-to-br ${feature.color} opacity-0 blur-xl transition-opacity group-hover:opacity-20`}
                />
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
