import { CategoryClient } from "./_components/category-client";

export const metadata = {
    title: "Quản lý Danh mục | Dashboard",
    description: "Quản lý danh mục KPI và phân loại.",
};

export default function CategoryPage() {
    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <CategoryClient />
        </div>
    );
}
