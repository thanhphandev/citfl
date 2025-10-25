"use client"

import { useState } from "react"
import { redirect} from "next/navigation"
import { AnimatePresence } from "framer-motion"
import {
  useSession,
} from "@/lib/auth-client"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ShieldCheck,
  UserIcon,
} from "lucide-react"
import ProfileTab from "./_components/profile-tab"
import SecurityTab from "./_components/security-tab"


export default function ProfilePage() {
  const {isPending, data: session} = useSession()
  const [activeTab, setActiveTab] = useState("profile")
  
  const tabItems = [
    { value: "profile", label: "Thông tin cá nhân", icon: UserIcon },
    { value: "security", label: "Bảo mật", icon: ShieldCheck },
  ]

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (!session?.user) {
    redirect('/login')
  }
  
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Thông tin cá nhân</h1>
        <p className="text-muted-foreground text-sm">
          Cập nhật hồ sơ, quản lý bảo mật và các tài khoản liên kết của bạn.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="overflow-x-auto">
          {tabItems.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-2 px-4 py-2">
                <Icon className="size-4" />
                {tab.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        <AnimatePresence mode="wait">
          {activeTab === "profile" && (
            <ProfileTab user={session?.user} />
          )}

          {activeTab === "security" && (
            <SecurityTab user={session?.user} />
          )}
          
        </AnimatePresence>
      </Tabs>
    </div>
  )
}
