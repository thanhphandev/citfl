import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import React from 'react'

const DepartmentPage = () => {
  return (
    <div className=''>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Quản lý Phòng Ban</h1>
          <p className="text-muted-foreground mt-1">Danh sách tất cả phòng ban</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Tạo phòng ban mới
        </Button>
      </div>
        
    </div>
  )
}

export default DepartmentPage