import { KPITemplateClient } from "./_components/kpi-template-client";

export const metadata = {
    title: "Quản lý Mẫu KPI | Dashboard",
    description: "Quản lý thư viện mẫu KPI.",
};

export default function KPITemplatePage() {
    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <KPITemplateClient />
        </div>
    );
}
