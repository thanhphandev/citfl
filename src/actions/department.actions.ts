'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { DepartmentFormValues, departmentSchema } from "@/lib/validations/department.schema";
import { Department, IDepartment } from "@/models/Department";
import { User } from "@/models/User";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import type {
  DepartmentListItem,
  DepartmentClientSafe,
  UserListItem
} from '@/types/department';

/**
 * Type-safe department population result
 */
type PopulatedDepartment = Omit<IDepartment, 'parentId' | 'headId'> & {
  parentId: { _id: mongoose.Types.ObjectId; name: string } | null;
  headId: { _id: mongoose.Types.ObjectId; name: string; email?: string } | null;
};

/**
 * Transform populated department to client-safe format
 */
function toClientSafe(dept: PopulatedDepartment): DepartmentClientSafe {
  return {
    _id: String(dept._id),
    name: dept.name,
    code: dept.code,
    description: dept.description,
    parentId: dept.parentId ? String(dept.parentId._id) : null,
    parentName: dept.parentId?.name,
    headId: dept.headId ? String(dept.headId._id) : null,
    headName: dept.headId?.name,
    createdAt: dept.createdAt.toISOString(),
    updatedAt: dept.updatedAt.toISOString(),
  };
}

/**
 * Log error securely on server without exposing sensitive details
 */
function logServerError(operation: string, error: unknown, context?: Record<string, unknown>): void {
  console.error(`[Department Action Error] ${operation}`, {
    error: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    context,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Get all departments with populated references
 * @returns List of departments with parent and head information
 */
export async function getDepartments(): Promise<ActionResponse<DepartmentClientSafe[]>> {
  return withPermission({ department: ["read"] }, async () => {
    try {
      const departments = await Department.find()
        .populate<{ parentId: { _id: mongoose.Types.ObjectId; name: string } | null }>(
          "parentId",
          "name"
        )
        .populate<{ headId: { _id: mongoose.Types.ObjectId; name: string } | null }>(
          "headId",
          "name"
        )
        .sort({ createdAt: -1 })
        .lean<PopulatedDepartment[]>()
        .exec();

      const safeDepartments = departments.map((dept) => 
        toClientSafe(dept as unknown as PopulatedDepartment)
      );

      return safeDepartments;
    } catch (error) {
      logServerError('getDepartments', error);
      throw new ClientSafeError('Không thể tải danh sách phòng ban. Vui lòng thử lại sau.');
    }
  });
}

/**
 * Get department list for dropdowns (minimal data)
 * @returns List of department names and IDs
 */
export async function getDepartmentsList(): Promise<ActionResponse<DepartmentListItem[]>> {
  return withPermission({ department: ["read"] }, async () => {
    try {
      const departments = await Department.find({}, "name code")
        .sort({ name: 1 })
        .lean()
        .exec();

      const list: DepartmentListItem[] = departments.map((dept) => ({
        _id: String(dept._id),
        name: dept.name,
        code: dept.code,
      }));

      return list;
    } catch (error) {
      logServerError('getDepartmentsList', error);
      throw new ClientSafeError('Không thể tải danh sách phòng ban.');
    }
  });
}

/**
 * Get user list for head selection
 * @returns List of users with minimal info
 */
export async function getUsersList(): Promise<ActionResponse<UserListItem[]>> {
  return withPermission({ department: ["read"] }, async () => {
    try {
      const users = await User.find({}, "name email")
        .sort({ name: 1 })
        .lean()
        .exec();

      const list: UserListItem[] = users.map((user) => ({
        _id: String(user._id),
        name: user.name,
        email: user.email,
      }));

      return list;
    } catch (error) {
      logServerError('getUsersList', error);
      throw new ClientSafeError('Không thể tải danh sách người dùng.');
    }
  });
}

/**
 * Validate and compute ancestors for a department
 */
async function computeAncestors(
  parentId: string | undefined | null,
  currentDeptId?: string
): Promise<mongoose.Types.ObjectId[]> {
  if (!parentId) {
    return [];
  }

  if (!mongoose.Types.ObjectId.isValid(parentId)) {
    throw new ClientSafeError('ID đơn vị cấp trên không hợp lệ');
  }

  if (currentDeptId && String(parentId) === String(currentDeptId)) {
    throw new ClientSafeError('Không thể chọn chính nó làm đơn vị cấp trên');
  }

  const parent = await Department.findById(parentId)
    .select('ancestors _id')
    .lean<{ _id: mongoose.Types.ObjectId; ancestors: mongoose.Types.ObjectId[] }>()
    .exec();

  if (!parent) {
    throw new ClientSafeError('Đơn vị cấp trên không tồn tại');
  }

  if (currentDeptId && parent.ancestors) {
    const isCircular = parent.ancestors.some(
      (ancestorId: mongoose.Types.ObjectId) => String(ancestorId) === String(currentDeptId)
    );
    if (isCircular) {
      throw new ClientSafeError('Không thể di chuyển phòng ban vào con cháu của nó');
    }
  }

  return [...(parent.ancestors || []), parent._id];
}


/**
 * Update ancestors for all descendants when parent changes
 */
async function updateDescendantsAncestors(
  departmentId: mongoose.Types.ObjectId,
  newAncestors: mongoose.Types.ObjectId[]
): Promise<void> {
  const descendants = await Department.find({
    ancestors: departmentId,
  })
    .lean<Array<{ _id: mongoose.Types.ObjectId; ancestors: mongoose.Types.ObjectId[] }>>()
    .exec();

  if (descendants.length === 0) {
    return;
  }

  const bulkOps = descendants.map((desc) => {
    const oldPathIndex = desc.ancestors.findIndex(
      (ancestorId: mongoose.Types.ObjectId) => String(ancestorId) === String(departmentId)
    );

    if (oldPathIndex === -1) {
      return null;
    }

    const oldAncestors = desc.ancestors.slice(oldPathIndex);
    const newPath = [...newAncestors, departmentId, ...oldAncestors.slice(1)];

    return {
      updateOne: {
        filter: { _id: desc._id },
        update: { $set: { ancestors: newPath } },
      },
    };
  });

  const validOps = bulkOps.filter((op): op is NonNullable<typeof op> => op !== null);

  if (validOps.length > 0) {
    await Department.bulkWrite(validOps);
  }
}

/**
 * Create a new department
 * @param data - Department form data
 * @returns Created department
 */
export async function createDepartment(
  data: DepartmentFormValues
): Promise<ActionResponse<DepartmentClientSafe>> {
  return withPermission({ department: ["create"] }, async () => {
    try {
      const validation = departmentSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map((e: { message: string }) => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { parentId, headId, ...rest } = validation.data;

      const existingCode = await Department.findOne({ code: rest.code }).lean().exec();
      if (existingCode) {
        throw new ClientSafeError(`Mã phòng ban "${rest.code}" đã tồn tại`);
      }

      if (headId && mongoose.Types.ObjectId.isValid(headId)) {
        const userExists = await User.findById(headId).lean().exec();
        if (!userExists) {
          throw new ClientSafeError('Trưởng phòng được chọn không tồn tại');
        }
      }

      const ancestors = await computeAncestors(parentId || null);

      const newDepartment = new Department({
        ...rest,
        parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
        headId: headId ? new mongoose.Types.ObjectId(headId) : null,
        ancestors,
      });

      await newDepartment.save();

      const populated = await Department.findById(newDepartment._id)
        .populate<{ parentId: { _id: mongoose.Types.ObjectId; name: string } | null }>('parentId', 'name')
        .populate<{ headId: { _id: mongoose.Types.ObjectId; name: string } | null }>('headId', 'name')
        .lean<PopulatedDepartment>()
        .exec();

      if (!populated) {
        throw new Error('Failed to retrieve created department');
      }

      revalidatePath('/manage/departments');
      return toClientSafe(populated as unknown as PopulatedDepartment);
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('createDepartment', error, { data });
      throw new ClientSafeError('Không thể tạo phòng ban. Vui lòng thử lại.');
    }
  });
}


/**
 * Update an existing department
 * @param id - Department ID
 * @param data - Updated department data
 * @returns Updated department
 */
export async function updateDepartment(
  id: string,
  data: DepartmentFormValues
): Promise<ActionResponse<DepartmentClientSafe>> {
  return withPermission({ department: ["update"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID phòng ban không hợp lệ');
      }

      const validation = departmentSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map((e: { message: string }) => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { parentId, headId, ...rest } = validation.data;

      const department = await Department.findById(id)
        .lean<{ _id: mongoose.Types.ObjectId; parentId: mongoose.Types.ObjectId | null; ancestors: mongoose.Types.ObjectId[] }>()
        .exec();
      if (!department) {
        throw new ClientSafeError('Không tìm thấy phòng ban');
      }

      const existingCode = await Department.findOne({
        code: rest.code,
        _id: { $ne: id },
      })
        .lean()
        .exec();

      if (existingCode) {
        throw new ClientSafeError(`Mã phòng ban "${rest.code}" đã được sử dụng`);
      }

      if (headId && mongoose.Types.ObjectId.isValid(headId)) {
        const userExists = await User.findById(headId).lean().exec();
        if (!userExists) {
          throw new ClientSafeError('Trưởng phòng được chọn không tồn tại');
        }
      }

      const parentChanged = String(parentId || null) !== String(department.parentId || null);

      let newAncestors = department.ancestors;
      if (parentChanged) {
        newAncestors = await computeAncestors(parentId || null, id);
      }

      const updatedDepartment = await Department.findByIdAndUpdate(
        id,
        {
          ...rest,
          parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
          headId: headId ? new mongoose.Types.ObjectId(headId) : null,
          ancestors: newAncestors,
        },
        { new: true }
      )
        .populate<{ parentId: { _id: mongoose.Types.ObjectId; name: string } | null }>('parentId', 'name')
        .populate<{ headId: { _id: mongoose.Types.ObjectId; name: string } | null }>('headId', 'name')
        .lean<PopulatedDepartment>()
        .exec();

      if (!updatedDepartment) {
        throw new Error('Failed to update department');
      }

      if (parentChanged) {
        await updateDescendantsAncestors(
          new mongoose.Types.ObjectId(id),
          newAncestors
        );
      }

      revalidatePath('/manage/departments');
      return toClientSafe(updatedDepartment as unknown as PopulatedDepartment);
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('updateDepartment', error, { id, data });
      throw new ClientSafeError('Không thể cập nhật phòng ban. Vui lòng thử lại.');
    }
  });
}

/**
 * Delete a department (with validation checks)
 * @param id - Department ID to delete
 * @returns Success status
 */
export async function deleteDepartment(id: string): Promise<ActionResponse<boolean>> {
  return withPermission({ department: ["delete"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID phòng ban không hợp lệ');
      }

      const department = await Department.findById(id).lean().exec();
      if (!department) {
        throw new ClientSafeError('Không tìm thấy phòng ban');
      }

      const childCount = await Department.countDocuments({ parentId: id });
      if (childCount > 0) {
        throw new ClientSafeError(
          'Không thể xóa phòng ban có đơn vị con. Vui lòng di chuyển hoặc xóa các đơn vị con trước.'
        );
      }

      const userCount = await User.countDocuments({ departmentId: id });
      if (userCount > 0) {
        throw new ClientSafeError(
          `Không thể xóa phòng ban có ${userCount} nhân viên. Vui lòng di chuyển nhân viên trước.`
        );
      }

      await Department.findByIdAndDelete(id);
      revalidatePath('/manage/departments');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('deleteDepartment', error, { id });
      throw new ClientSafeError('Không thể xóa phòng ban. Vui lòng thử lại.');
    }
  });
}