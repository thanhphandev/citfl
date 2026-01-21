'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { departmentSchema, DepartmentFormValues } from "@/lib/validations/department.schema";
import { Department, IDepartment } from "@/models/Department";
import { User } from "@/models/User";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";
import type { DepartmentListItem, DepartmentClientSafe } from '@/types/department';

// ============================================================================
// TYPES
// ============================================================================

/** Department with populated references */
interface PopulatedDepartment extends Omit<IDepartment, 'parentId' | 'headId'> {
  parentId: { _id: mongoose.Types.ObjectId; name: string } | null;
  headId: { _id: mongoose.Types.ObjectId; name: string; email?: string } | null;
}

// ============================================================================
// HELPERS
// ============================================================================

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
 * Validate ObjectId format
 */
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Compute ancestors array for a department (Materialized Path pattern)
 */
async function computeAncestors(
  parentId: string | undefined | null,
  currentDeptId?: string
): Promise<mongoose.Types.ObjectId[]> {
  if (!parentId) {
    return [];
  }

  if (!isValidObjectId(parentId)) {
    throw new ClientSafeError('ID đơn vị cấp trên không hợp lệ');
  }

  // Prevent self-reference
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

  // Prevent circular reference (moving to own descendant)
  if (currentDeptId && parent.ancestors) {
    const isCircular = parent.ancestors.some(
      ancestorId => String(ancestorId) === String(currentDeptId)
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
  type DescendantDoc = { _id: mongoose.Types.ObjectId; ancestors: mongoose.Types.ObjectId[] };

  const descendants = await Department.find({ ancestors: departmentId })
    .lean<DescendantDoc[]>()
    .exec();

  if (descendants.length === 0) return;

  const bulkOps = descendants
    .map(desc => {
      const oldPathIndex = desc.ancestors.findIndex(
        ancestorId => String(ancestorId) === String(departmentId)
      );

      if (oldPathIndex === -1) return null;

      const oldAncestors = desc.ancestors.slice(oldPathIndex);
      const newPath = [...newAncestors, departmentId, ...oldAncestors.slice(1)];

      return {
        updateOne: {
          filter: { _id: desc._id },
          update: { $set: { ancestors: newPath } },
        },
      };
    })
    .filter((op): op is NonNullable<typeof op> => op !== null);

  if (bulkOps.length > 0) {
    await Department.bulkWrite(bulkOps);
  }
}

// ============================================================================
// READ OPERATIONS
// ============================================================================

/**
 * Get all departments with populated references
 */
export async function getDepartments(): Promise<ActionResponse<DepartmentClientSafe[]>> {
  return withPermission({ department: ["read"] }, async () => {
    try {
      const departments = await Department.find()
        .populate<{ parentId: PopulatedDepartment['parentId'] }>("parentId", "name")
        .populate<{ headId: PopulatedDepartment['headId'] }>("headId", "name")
        .sort({ createdAt: -1 })
        .lean<PopulatedDepartment[]>()
        .exec();

      return departments.map(dept => toClientSafe(dept));
    } catch (error) {
      logActionError('Department', 'getDepartments', error);
      throw new ClientSafeError('Không thể tải danh sách phòng ban. Vui lòng thử lại sau.');
    }
  });
}

/**
 * Get department list for dropdowns (minimal data)
 */
export async function getDepartmentsList(): Promise<ActionResponse<DepartmentListItem[]>> {
  return withPermission({ department: ["read"] }, async () => {
    try {
      const departments = await Department.find({}, "name code")
        .sort({ name: 1 })
        .lean<{ _id: mongoose.Types.ObjectId; name: string; code: string }[]>()
        .exec();

      return departments.map(dept => ({
        _id: String(dept._id),
        name: dept.name,
        code: dept.code,
      }));
    } catch (error) {
      logActionError('Department', 'getDepartmentsList', error);
      throw new ClientSafeError('Không thể tải danh sách phòng ban.');
    }
  });
}

// ============================================================================
// WRITE OPERATIONS
// ============================================================================

/**
 * Create a new department
 */
export async function createDepartment(
  data: DepartmentFormValues
): Promise<ActionResponse<DepartmentClientSafe>> {
  return withPermission({ department: ["create"] }, async () => {
    try {
      // Validate input
      const validation = departmentSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { parentId, headId, ...rest } = validation.data;

      // Check code uniqueness
      const existingCode = await Department.findOne({ code: rest.code }).lean<{ _id: unknown }>().exec();
      if (existingCode) {
        throw new ClientSafeError(`Mã phòng ban "${rest.code}" đã tồn tại`);
      }

      // Validate head if provided
      if (headId && isValidObjectId(headId)) {
        const userExists = await User.findById(headId).lean<{ _id: unknown }>().exec();
        if (!userExists) {
          throw new ClientSafeError('Trưởng phòng được chọn không tồn tại');
        }
      }

      // Compute ancestors for materialized path
      const ancestors = await computeAncestors(parentId || null);

      // Create department
      const newDepartment = new Department({
        ...rest,
        parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
        headId: headId ? new mongoose.Types.ObjectId(headId) : null,
        ancestors,
      });

      await newDepartment.save();

      // Fetch populated result
      const populated = await Department.findById(newDepartment._id)
        .populate<{ parentId: PopulatedDepartment['parentId'] }>('parentId', 'name')
        .populate<{ headId: PopulatedDepartment['headId'] }>('headId', 'name')
        .lean<PopulatedDepartment>()
        .exec();

      if (!populated) {
        throw new Error('Failed to retrieve created department');
      }

      revalidatePath('/manage/departments');
      return toClientSafe(populated);
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('Department', 'createDepartment', error, { code: data.code });
      throw new ClientSafeError('Không thể tạo phòng ban. Vui lòng thử lại.');
    }
  });
}

/**
 * Update an existing department
 */
export async function updateDepartment(
  id: string,
  data: DepartmentFormValues
): Promise<ActionResponse<DepartmentClientSafe>> {
  return withPermission({ department: ["update"] }, async () => {
    try {
      if (!isValidObjectId(id)) {
        throw new ClientSafeError('ID phòng ban không hợp lệ');
      }

      // Validate input
      const validation = departmentSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { parentId, headId, ...rest } = validation.data;

      // Check department exists
      type DeptLean = {
        _id: mongoose.Types.ObjectId;
        parentId: mongoose.Types.ObjectId | null;
        ancestors: mongoose.Types.ObjectId[];
      };
      const department = await Department.findById(id).lean<DeptLean>().exec();
      if (!department) {
        throw new ClientSafeError('Không tìm thấy phòng ban');
      }

      // Check code uniqueness if changed
      const existingCode = await Department.findOne({
        code: rest.code,
        _id: { $ne: id },
      }).lean<{ _id: unknown }>().exec();

      if (existingCode) {
        throw new ClientSafeError(`Mã phòng ban "${rest.code}" đã được sử dụng`);
      }

      // Validate head if provided
      if (headId && isValidObjectId(headId)) {
        const userExists = await User.findById(headId).lean<{ _id: unknown }>().exec();
        if (!userExists) {
          throw new ClientSafeError('Trưởng phòng được chọn không tồn tại');
        }
      }

      // Check if parent changed
      const parentChanged = String(parentId || null) !== String(department.parentId || null);
      let newAncestors = department.ancestors;

      if (parentChanged) {
        newAncestors = await computeAncestors(parentId || null, id);
      }

      // Update department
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
        .populate<{ parentId: PopulatedDepartment['parentId'] }>('parentId', 'name')
        .populate<{ headId: PopulatedDepartment['headId'] }>('headId', 'name')
        .lean<PopulatedDepartment>()
        .exec();

      if (!updatedDepartment) {
        throw new Error('Failed to update department');
      }

      // Update descendants if parent changed
      if (parentChanged) {
        await updateDescendantsAncestors(
          new mongoose.Types.ObjectId(id),
          newAncestors
        );
      }

      revalidatePath('/manage/departments');
      return toClientSafe(updatedDepartment);
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('Department', 'updateDepartment', error, { id });
      throw new ClientSafeError('Không thể cập nhật phòng ban. Vui lòng thử lại.');
    }
  });
}

/**
 * Delete a department (with validation checks)
 */
export async function deleteDepartment(id: string): Promise<ActionResponse<boolean>> {
  return withPermission({ department: ["delete"] }, async () => {
    try {
      if (!isValidObjectId(id)) {
        throw new ClientSafeError('ID phòng ban không hợp lệ');
      }

      const department = await Department.findById(id).lean<{ _id: unknown }>().exec();
      if (!department) {
        throw new ClientSafeError('Không tìm thấy phòng ban');
      }

      // Check for child departments
      const childCount = await Department.countDocuments({ parentId: id });
      if (childCount > 0) {
        throw new ClientSafeError(
          'Không thể xóa phòng ban có đơn vị con. Vui lòng di chuyển hoặc xóa các đơn vị con trước.'
        );
      }

      // Check for users in department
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
      if (error instanceof ClientSafeError) throw error;
      logActionError('Department', 'deleteDepartment', error, { id });
      throw new ClientSafeError('Không thể xóa phòng ban. Vui lòng thử lại.');
    }
  });
}

/**
 * Add members to a department
 */
export async function addMembersToDepartment(
  departmentId: string,
  userIds: string[]
): Promise<ActionResponse<boolean>> {
  return withPermission({ department: ["update"], user: ["update"] }, async () => {
    try {
      if (!isValidObjectId(departmentId)) {
        throw new ClientSafeError('ID phòng ban không hợp lệ');
      }

      const department = await Department.findById(departmentId).lean<{ _id: unknown }>().exec();
      if (!department) {
        throw new ClientSafeError('Không tìm thấy phòng ban');
      }

      if (!userIds.length) {
        return true;
      }

      // Validate all user IDs
      if (!userIds.every(isValidObjectId)) {
        throw new ClientSafeError('Danh sách người dùng không hợp lệ');
      }

      // Update users
      await User.updateMany(
        { _id: { $in: userIds } },
        { $set: { departmentId: new mongoose.Types.ObjectId(departmentId) } }
      );

      revalidatePath('/manage/departments');
      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('Department', 'addMembersToDepartment', error, { departmentId, userCount: userIds.length });
      throw new ClientSafeError('Không thể thêm nhân viên vào phòng ban. Vui lòng thử lại.');
    }
  });
}