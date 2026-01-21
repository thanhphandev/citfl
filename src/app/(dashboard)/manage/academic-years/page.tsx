import { AcademicYearClient } from "./_components/academic-year-client";

export const metadata = {
    title: "Quản lý Niên khóa | Dashboard",
    description: "Quản lý các niên khóa hoạt động.",
};

export default function AcademicYearPage() {
    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <AcademicYearClient />
        </div>
    );
}
