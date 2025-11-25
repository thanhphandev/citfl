'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { userSchema, bulkImportRowSchema, passwordUpdateSchema } from "@/lib/validations/user.schema";
import { User, IUser } from "@/models/User";
import { Department } from "@/models/Department";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import type {
  UserListItem,
  UserClientSafe,
  UserFormValues,
  BulkImportRow,
  BulkImportResult,
} from '@/types/user';
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/mongodb/client";

/**
 * Type-safe user population result
 */
type PopulatedUser = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Transform user document to client-safe format
 */
async function toClientSafe(user: Record<string, unknown>): Promise<UserClientSafe> {
  const typedUser = user as unknown as PopulatedUser;

  // Get session data for role and banned status from MongoDB directly
  const db = mongoose.connection.db;
  const sessionCollection = db?.collection('session');

  const userSession = await sessionCollection?.findOne({ userId: String(typedUser._id) });

  return {
    _id: String(typedUser._id),
    name: typedUser.name,
    email: typedUser.email,
    emailVerified: typedUser.emailVerified ?? false,
    image: typedUser.image,
    departmentId: typedUser.departmentId ? String(typedUser.departmentId._id) : null,
    departmentName: typedUser.departmentId?.name,
    departmentCode: typedUser.departmentId?.code,
    role: (userSession?.role as string) || 'staff',
    banned: (userSession?.banned as boolean) || false,
    createdAt: typedUser.createdAt.toISOString(),
    updatedAt: typedUser.updatedAt.toISOString(),
  };
}

/**
 * Log error securely on server without exposing sensitive details
 */
function logServerError(operation: string, error: unknown, context?: Record<string, unknown>): void {
  console.error(`[User Action Error] ${operation}`, {
    error: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    context,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Get all users with populated references
 * @returns List of users with department information
 */
export async function getUsers(): Promise<ActionResponse<UserClientSafe[]>> {
  return withPermission({ user: ["read"] }, async () => {
    try {
      const users = await User.find()
        .populate<{ departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null }>(
          "departmentId",
          "name code"
        )
        .sort({ createdAt: -1 })
        .lean()
        .exec();

      const safeUsers = await Promise.all(
        users.map((user) => toClientSafe(user as Record<string, unknown>))
      );

      return safeUsers;
    } catch (error) {
      logServerError('getUsers', error);
      throw new ClientSafeError('Không thể tải danh sách người dùng. Vui lòng thử lại sau.');
    }
  });
}

/**
 * Get user list for dropdowns (minimal data)
 * @returns List of user names and IDs
 */
export async function getUsersList(): Promise<ActionResponse<UserListItem[]>> {
  return withPermission({ user: ["read"] }, async () => {
    try {
      const users = await User.find({}, "name email")
        .sort({ name: 1 })
        .lean()
        .exec();

      const list: UserListItem[] = users.map((user) => ({
        _id: String(user._id),
        name: user.name as string,
        email: user.email as string,
      }));

      return list;
    } catch (error) {
      logServerError('getUsersList', error);
      throw new ClientSafeError('Không thể tải danh sách người dùng.');
    }
  });
}

/**
 * Create a new user using Better Auth Admin API
 * @param data - User form data
 * @returns Created user
 */
export async function createUser(
  data: UserFormValues
): Promise<ActionResponse<UserClientSafe>> {
  return withPermission({ user: ["create"] }, async () => {
    try {
      const validation = userSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map((e) => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { departmentId, role, password, ...rest } = validation.data;

      // Check if email already exists
      const existingEmail = await User.findOne({ email: rest.email }).lean().exec();
      if (existingEmail) {
        throw new ClientSafeError(`Email "${rest.email}" đã tồn tại`);
      }

      // Validate department if provided
      if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
        const deptExists = await Department.findById(departmentId).lean().exec();
        if (!deptExists) {
          throw new ClientSafeError('Đơn vị được chọn không tồn tại');
        }
      }

      // Use Better Auth Admin API to create user
      const result = await auth.api.createUser({
        body: {
          email: rest.email,
          password: password || `AGU${Math.random().toString(36).slice(2, 10)}`,
          name: rest.name,
          role: role || 'staff',
        }
      });

      if (!result || !result.user) {
        throw new Error('Failed to create user via Better Auth');
      }

      const userId = result.user.id;

      // Update user with departmentId and image if provided
      const updateData: Record<string, unknown> = {};
      if (departmentId) {
        updateData.departmentId = new mongoose.Types.ObjectId(departmentId);
      }
      if (rest.image) {
        updateData.image = rest.image;
      }

      if (Object.keys(updateData).length > 0) {
        await User.findByIdAndUpdate(
          userId,
          updateData,
          { new: true }
        ).exec();
      }

      // Fetch the populated user
      const populated = await User.findById(userId)
        .populate<{ departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null }>(
          'departmentId',
          'name code'
        )
        .lean()
        .exec();

      if (!populated) {
        throw new Error('Failed to retrieve created user');
      }

      revalidatePath('/manage/users');
      return await toClientSafe(populated as Record<string, unknown>);
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('createUser', error, { data });
      throw new ClientSafeError('Không thể tạo người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Update an existing user using Better Auth Admin API
 * @param id - User ID
 * @param data - Updated user data
 * @returns Updated user
 */
export async function updateUser(
  id: string,
  data: UserFormValues
): Promise<ActionResponse<UserClientSafe>> {
  return withPermission({ user: ["update"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const validation = userSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map((e) => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { departmentId, role, ...rest } = validation.data;

      // Check if user exists
      const user = await User.findById(id).lean<IUser>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Check email uniqueness if changed
      if (rest.email !== user.email) {
        const existingEmail = await User.findOne({
          email: rest.email,
          _id: { $ne: id },
        }).lean().exec();

        if (existingEmail) {
          throw new ClientSafeError(`Email "${rest.email}" đã được sử dụng`);
        }
      }

      // Validate department if provided
      if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
        const deptExists = await Department.findById(departmentId).lean().exec();
        if (!deptExists) {
          throw new ClientSafeError('Đơn vị được chọn không tồn tại');
        }
      }

      // Update user using Better Auth Admin API
      await auth.api.adminUpdateUser({
        body: {
          userId: id,
          data: {
            name: rest.name,
            email: rest.email,
          }
        }
      });

      // Update departmentId and image in User model
      const updateData: Record<string, unknown> = {
        departmentId: departmentId ? new mongoose.Types.ObjectId(departmentId) : null
      };
      if (rest.image) {
        updateData.image = rest.image;
      }

      const updatedUser = await User.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      )
        .populate<{ departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null }>(
          'departmentId',
          'name code'
        )
        .lean()
        .exec();

      if (!updatedUser) {
        throw new Error('Failed to update user');
      }

      // Update role if provided - direct MongoDB update on session collection
      if (role) {
        await db.collection('session').updateMany(
          { userId: id },
          { $set: { role: role } }
        );
      }

      revalidatePath('/manage/users');
      return await toClientSafe(updatedUser as Record<string, unknown>);
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('updateUser', error, { id, data });
      throw new ClientSafeError('Không thể cập nhật người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Delete a user using Better Auth Admin API
 * @param id - User ID to delete
 * @returns Success status
 */
export async function deleteUser(id: string): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["delete"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const user = await User.findById(id).lean().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Delete user using Better Auth Admin API (also deletes sessions)
      await auth.api.removeUser({
        body: {
          userId: id
        }
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('deleteUser', error, { id });
      throw new ClientSafeError('Không thể xóa người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Reset user password using Better Auth Admin API
 * @param id - User ID
 * @param password - New password
 * @returns Success status
 */
export async function resetUserPassword(
  id: string,
  password: string
): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["update"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const validation = passwordUpdateSchema.safeParse({ password });
      if (!validation.success) {
        const errors = validation.error.issues.map((e) => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const user = await User.findById(id).lean().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Update password using Better Auth Admin API
      await auth.api.setUserPassword({
        body: {
          userId: id,
          newPassword: password
        }
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('resetUserPassword', error, { id });
      throw new ClientSafeError('Không thể đặt lại mật khẩu. Vui lòng thử lại.');
    }
  });
}

/**
 * Bulk import users from CSV/Excel data using Better Auth Admin API
 * @param rows - Array of user data rows
 * @returns Import result with success/failure counts
 */
export async function bulkImportUsers(
  rows: BulkImportRow[]
): Promise<ActionResponse<BulkImportResult>> {
  return withPermission({ user: ["create"] }, async () => {
    try {
      const result: BulkImportResult = {
        total: rows.length,
        success: 0,
        failed: 0,
        errors: [],
        created: [],
      };

      // Get all departments for code lookup
      const departments = await Department.find({}, 'code _id').lean().exec();
      const deptMap = new Map(
        departments.map((dept) => [dept.code.toLowerCase(), String(dept._id)])
      );

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNumber = i + 2; // +2 because row 1 is header and array is 0-indexed

        try {
          // Validate row data
          const validation = bulkImportRowSchema.safeParse(row);
          if (!validation.success) {
            const errors = validation.error.issues.map((e) => e.message).join(', ');
            throw new Error(errors);
          }

          const validData = validation.data;

          // Find department by code
          const departmentId = deptMap.get(validData.departmentCode.toLowerCase());
          if (!departmentId) {
            throw new Error(`Không tìm thấy đơn vị với mã "${validData.departmentCode}"`);
          }

          // Check if email already exists
          const existingEmail = await User.findOne({ email: validData.email }).lean().exec();
          if (existingEmail) {
            throw new Error(`Email đã tồn tại`);
          }

          // Create user via Better Auth Admin API
          const authResult = await auth.api.createUser({
            body: {
              email: validData.email,
              password: validData.password || `AGU${Math.random().toString(36).slice(2, 10)}`,
              name: validData.name,
              role: validData.role || 'staff',
            }
          });

          if (!authResult || !authResult.user) {
            throw new Error('Không thể tạo tài khoản');
          }

          const userId = authResult.user.id;

          // Update user with departmentId
          await User.findByIdAndUpdate(
            userId,
            { departmentId: new mongoose.Types.ObjectId(departmentId) },
            { new: true }
          ).exec();

          // Fetch the populated user
          const populated = await User.findById(userId)
            .populate<{ departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null }>(
              'departmentId',
              'name code'
            )
            .lean()
            .exec();

          if (populated) {
            const safeUser = await toClientSafe(populated as Record<string, unknown>);
            result.created.push(safeUser);
            result.success++;
          }
        } catch (error) {
          result.failed++;
          result.errors.push({
            row: rowNumber,
            email: row.email,
            error: error instanceof Error ? error.message : 'Lỗi không xác định',
          });
        }
      }

      revalidatePath('/manage/users');
      return result;
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('bulkImportUsers', error);
      throw new ClientSafeError('Không thể nhập dữ liệu. Vui lòng thử lại.');
    }
  });
}

/**
 * Toggle user ban status using Better Auth Admin API
 * @param id - User ID
 * @param banned - Ban status
 * @returns Success status
 */
export async function toggleUserBan(
  id: string,
  banned: boolean
): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["update"] }, async () => {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const user = await User.findById(id).lean().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Ban/unban user - direct MongoDB update on session collection
      if (banned) {
        await db.collection('session').updateMany(
          { userId: id },
          { $set: { banned: true, banReason: 'Bị khóa bởi quản trị viên', banExpiresAt: null } }
        );
      } else {
        await db.collection('session').updateMany(
          { userId: id },
          { $unset: { banned: "", banReason: "", banExpiresAt: "" } }
        );
      }

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) {
        throw error;
      }
      logServerError('toggleUserBan', error, { id, banned });
      throw new ClientSafeError('Không thể thay đổi trạng thái người dùng. Vui lòng thử lại.');
    }
  });
}
