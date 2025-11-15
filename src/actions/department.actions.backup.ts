'use server';

import { withPermission } from "@/lib/auth-helper";
import { DepartmentFormValues, departmentSchema } from "@/lib/validations/department.schema";
import { Department, type IDepartment } from "@/models/Department";
import { IUser, User } from "@/models/User";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/lib/auth-helper";
import { ClientSafeError } from "@/lib/errors";

export async function getDepartments(): Promise<ActionResponse<IDepartment[]>> {
  return withPermission({ department: ["read"] }, async () => {
    const departments = await Department.find()
      .populate<{parentId: IDepartment}>("parentId", "name")
      .populate<{headId: IUser}>("headId", "name")
      .sort({ createdAt: -1 })
      .lean();
    
    return JSON.parse(JSON.stringify(departments));
  });
}

/**
 * Retrieve a list of department names.
 * @returns list of department names
 */
export async function getDepartmentsList() : Promise<ActionResponse<IDepartment[]>>{
    return withPermission({ department: ["read"]}, async() => {
        const departments = await Department.find({}, "name")
            .sort({ createdAt: -1})
            .lean();
        return JSON.parse(JSON.stringify(departments));
    })
}


/**
 * Create a new department.
 * @param data - The department data.
 * @returns The created department.
 */
export async function createDepartment(data: DepartmentFormValues): Promise<ActionResponse<IDepartment>>{
    return withPermission({ department: ["create"]}, async() => {
        const validation = departmentSchema.safeParse(data);
        if(!validation.success){
            throw new ClientSafeError("Dữ liệu đầu vào không hợp lệ");
        }

    const { parentId, headId, ...rest} = validation.data;
        let ancestors: mongoose.Types.ObjectId[] = [];

        if(parentId){
            const parent = await Department.findById(parentId).select("ancestors");
            if(!parent){
                throw new ClientSafeError("Đơn vị phòng ban cấp trên không tồn tại");
            }
            ancestors = [...parent.ancestors, parent._id];
        }

    const newDepartment = new Department({
      ...rest,
      parentId: parentId || null,
      headId: headId || null,
      ancestors,
    });

        await newDepartment.save();

        revalidatePath("/manage/departments");
    return JSON.parse(JSON.stringify(newDepartment));
    })
}


export async function updateDepartment(
  id: string,
  data: DepartmentFormValues
): Promise<ActionResponse<IDepartment>> {
  return withPermission({ department: ["update"] }, async () => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ClientSafeError("ID không hợp lệ");
    }

    const validation = departmentSchema.safeParse(data);
    if (!validation.success) {
      throw new ClientSafeError("Dữ liệu đầu vào không hợp lệ");
    }

    const { parentId, headId, ...rest } = validation.data;
    const department = await Department.findById(id);

    if (!department) {
      throw new Error("Không tìm thấy phòng ban");
    }

    // Logic xử lý khi parentId thay đổi
    const parentChanged =
      String(parentId || null) !== String(department.parentId || null);

    let newAncestors: mongoose.Types.ObjectId[] = department.ancestors;

    if (parentChanged) {
      if (parentId) {
        // Cấm chọn chính nó hoặc con cháu của nó làm cha
        if (String(parentId) === String(department._id)) {
          throw new ClientSafeError("Không thể chọn chính nó làm Đơn vị cấp trên");
        }
        type ParentAncestors = { _id: mongoose.Types.ObjectId; ancestors: mongoose.Types.ObjectId[] };
        const newParent = (await Department.findById(parentId)
          .select("ancestors")
          .lean()) as ParentAncestors | null;
        if (!newParent) {
          throw new Error("Đơn vị cấp trên mới không tồn tại");
        }
        // Kiểm tra nếu newParent là con cháu của department
        if (
          newParent.ancestors.some((ancestorId: mongoose.Types.ObjectId) =>
            String(ancestorId) === String(department._id)
          )
        ) {
          throw new ClientSafeError("Không thể di chuyển phòng ban vào con cháu của nó");
        }
        newAncestors = [...newParent.ancestors, newParent._id];
      } else {
        newAncestors = []; // Trở thành root
      }
    }

    // Cập nhật phòng ban hiện tại
    const updatedDepartment = await Department.findByIdAndUpdate(
      id,
      {
        ...rest,
        parentId: parentId || null,
        headId: headId || null,
        ancestors: newAncestors,
      },
      { new: true }
    );

    // Nếu parent thay đổi, cập nhật tất cả con cháu
    if (parentChanged) {
      const descendants = await Department.find({
        ancestors: department._id,
      });

      if (descendants.length > 0) {
        const bulkOps = descendants.map((desc) => {
          // Tìm vị trí của path cũ
          const oldPathIndex = desc.ancestors.indexOf(department._id);
          const oldAncestors = desc.ancestors.slice(oldPathIndex);
          
          // Tạo path mới
          const newPath = [...newAncestors, department._id, ...oldAncestors.slice(1)];
          
          return {
            updateOne: {
              filter: { _id: desc._id },
              update: { $set: { ancestors: newPath } },
            },
          };
        });

        await Department.bulkWrite(bulkOps);
      }
    }

    revalidatePath("/manage/departments");
    return JSON.parse(JSON.stringify(updatedDepartment));
  });
}

/**
 * 
 * @param id 
 * @returns remove a department by id
 */
export async function deleteDepartment(
  id: string
): Promise<ActionResponse<boolean>> {
  return withPermission({ department: ["delete"] }, async () => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ClientSafeError("ID không hợp lệ");
    }

    // 1. Kiểm tra nếu có phòng ban con
    const childCount = await Department.countDocuments({ parentId: id });
    if (childCount > 0) {
      throw new ClientSafeError(
        "Không thể xóa. Vui lòng di chuyển các phòng ban con trước."
      );
    }

    // 2. Kiểm tra nếu có nhân viên
    const userCount = await User.countDocuments({ departmentId: id });
    if (userCount > 0) {
      throw new Error(
        "Không thể xóa. Vẫn còn nhân viên trong phòng ban này."
      );
    }

    await Department.findByIdAndDelete(id);
    revalidatePath("/manage/departments");
    return true;
  });
}