import { Metadata } from "next";
import { MyKPIClient } from "./_components/my-kpi-client";

export const metadata: Metadata = {
    title: "KPI của tôi | Dashboard",
    description: "Xem và báo cáo tiến độ KPI được giao.",
};

export default function MyKPIPage() {
    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <MyKPIClient />
        </div>
    );
}
