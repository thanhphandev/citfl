'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { userSchema, bulkImportRowSchema, passwordUpdateSchema } from "@/lib/validations/user.schema";
import { User } from "@/models/User";
import { Department } from "@/models/Department";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";
import type {
  UserListItem,
  UserClientSafe,
  BulkImportRow,
  BulkImportResult,
} from '@/types/user';
import type { UserFormValues } from "@/lib/validations/user.schema";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/mongodb/client";

// ============================================================================
// TYPES
// ============================================================================

/** User document with populated department */
interface PopulatedUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  departmentId: { _id: mongoose.Types.ObjectId; name: string; code: string } | null;
  role?: string;
  banned?: boolean;
  banReason?: string;
  banExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/** User data from raw MongoDB query */
interface UserData {
  role?: string;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Build user role lookup map for batch processing
 * Fetches role data from user collection (Better Auth stores role in user table)
 */
async function getUserDataMap(userIds: string[]): Promise<Map<string, UserData>> {
  const userCollection = db.collection('user');
  const users = await userCollection
    .find(
      { _id: { $in: userIds.map(id => new mongoose.Types.ObjectId(id)) } },
      { projection: { role: 1 } }
    )
    .toArray();

  const map = new Map<string, UserData>();
  for (const user of users) {
    map.set(String(user._id), {
      role: user.role as string || 'staff',
    });
  }
  return map;
}

/**
 * Transform a single user to client-safe format
 * Ban status is read from user document (Better Auth Admin schema)
 */
function mapUserToClientSafe(
  user: PopulatedUser,
  userData: UserData = {}
): UserClientSafe {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified ?? false,
    image: user.image,
    departmentId: user.departmentId ? String(user.departmentId._id) : null,
    departmentName: user.departmentId?.name,
    departmentCode: user.departmentId?.code,
    role: user.role || userData.role || 'staff',
    banned: user.banned || false,
    banReason: user.banReason,
    banExpires: user.banExpires?.toISOString(),
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

/**
 * Transform user with async data lookup (for single user operations)
 */
async function toClientSafeWithUserData(user: PopulatedUser): Promise<UserClientSafe> {
  const userDataMap = await getUserDataMap([String(user._id)]);
  const userData = userDataMap.get(String(user._id)) || {};
  return mapUserToClientSafe(user, userData);
}

/**
 * Validate ObjectId format
 */
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

// ============================================================================
// READ OPERATIONS
// ============================================================================

/**
 * Get all users with populated references
 * Uses aggregation-style batch loading to avoid N+1 queries
 */
export async function getUsers(): Promise<ActionResponse<UserClientSafe[]>> {
  return withPermission({ user: ["read"] }, async () => {
    try {
      // Fetch all users with department populated
      const users = await User.find()
        .populate<{ departmentId: PopulatedUser['departmentId'] }>(
          "departmentId",
          "name code"
        )
        .sort({ createdAt: -1 })
        .lean<PopulatedUser[]>()
        .exec();

      // Batch fetch user data for role info (solves N+1)
      const userIds = users.map(u => String(u._id));
      const userDataMap = await getUserDataMap(userIds);

      // Transform all users
      const safeUsers = users.map(user =>
        mapUserToClientSafe(user, userDataMap.get(String(user._id)))
      );

      return safeUsers;
    } catch (error) {
      logActionError('User', 'getUsers', error);
      throw new ClientSafeError('Không thể tải danh sách người dùng. Vui lòng thử lại sau.');
    }
  });
}

/**
 * Get user list for dropdowns (minimal data)
 */
export async function getUsersList(): Promise<ActionResponse<UserListItem[]>> {
  return withPermission({ user: ["read"] }, async () => {
    try {
      const users = await User.find({}, "name email")
        .sort({ name: 1 })
        .lean()
        .exec();

      return users.map(user => ({
        _id: String(user._id),
        name: user.name as string,
        email: user.email as string,
      }));
    } catch (error) {
      logActionError('User', 'getUsersList', error);
      throw new ClientSafeError('Không thể tải danh sách người dùng.');
    }
  });
}

// ============================================================================
// WRITE OPERATIONS
// ============================================================================

/**
 * Create a new user using Better Auth Admin API
 */
export async function createUser(
  data: UserFormValues
): Promise<ActionResponse<UserClientSafe>> {
  return withPermission({ user: ["create"] }, async () => {
    try {
      // Validate input
      const validation = userSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { departmentId, role, password, ...rest } = validation.data;

      // Check email uniqueness
      const existingEmail = await User.findOne({ email: rest.email }).lean<{ _id: unknown }>().exec();
      if (existingEmail) {
        throw new ClientSafeError(`Email "${rest.email}" đã tồn tại`);
      }

      // Validate department if provided
      if (departmentId && isValidObjectId(departmentId)) {
        const deptExists = await Department.findById(departmentId).lean().exec();
        if (!deptExists) {
          throw new ClientSafeError('Đơn vị được chọn không tồn tại');
        }
      }

      // Create user via Better Auth Admin API
      const result = await auth.api.createUser({
        body: {
          email: rest.email,
          password: password || `AGU${Math.random().toString(36).slice(2, 10)}`,
          name: rest.name,
          role: role || 'staff',
        },
        headers: await headers(),
      });

      if (!result?.user) {
        throw new Error('Failed to create user via Better Auth');
      }

      const userId = result.user.id;

      // Update user with additional fields
      const updateData: Record<string, unknown> = {};
      if (departmentId) {
        updateData.departmentId = new mongoose.Types.ObjectId(departmentId);
      }
      if (rest.image) {
        updateData.image = rest.image;
      }

      if (Object.keys(updateData).length > 0) {
        await User.findByIdAndUpdate(userId, updateData, { new: true }).exec();
      }

      // Fetch and return the populated user
      const populated = await User.findById(userId)
        .populate<{ departmentId: PopulatedUser['departmentId'] }>('departmentId', 'name code')
        .lean<PopulatedUser>()
        .exec();

      if (!populated) {
        throw new Error('Failed to retrieve created user');
      }

      revalidatePath('/manage/users');
      return await toClientSafeWithUserData(populated);
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'createUser', error, { email: data.email });
      throw new ClientSafeError('Không thể tạo người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Update an existing user
 */
export async function updateUser(
  id: string,
  data: UserFormValues
): Promise<ActionResponse<UserClientSafe>> {
  return withPermission({ user: ["update"] }, async () => {
    try {
      if (!isValidObjectId(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      // Validate input
      const validation = userSchema.safeParse(data);
      if (!validation.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const { departmentId, role, ...rest } = validation.data;

      // Check user exists
      const user = await User.findById(id).lean<{ _id: unknown; email: string }>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Check email uniqueness if changed
      if (rest.email !== user?.email) {
        const existingEmail = await User.findOne({
          email: rest.email,
          _id: { $ne: id },
        }).lean<{ _id: unknown }>().exec();

        if (existingEmail) {
          throw new ClientSafeError(`Email "${rest.email}" đã được sử dụng`);
        }
      }

      // Validate department
      if (departmentId && isValidObjectId(departmentId)) {
        const deptExists = await Department.findById(departmentId).lean().exec();
        if (!deptExists) {
          throw new ClientSafeError('Đơn vị được chọn không tồn tại');
        }
      }

      // Update via Better Auth
      await auth.api.adminUpdateUser({
        body: {
          userId: id,
          data: { name: rest.name, email: rest.email }
        },
        headers: await headers(),
      });

      // Update additional fields
      const updateData: Record<string, unknown> = {
        departmentId: departmentId ? new mongoose.Types.ObjectId(departmentId) : null
      };
      if (rest.image) {
        updateData.image = rest.image;
      }

      const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true })
        .populate<{ departmentId: PopulatedUser['departmentId'] }>('departmentId', 'name code')
        .lean<PopulatedUser>()
        .exec();

      if (!updatedUser) {
        throw new Error('Failed to update user');
      }

      // Update role if provided
      if (role) {
        await db.collection('session').updateMany(
          { userId: id },
          { $set: { role } }
        );
      }

      revalidatePath('/manage/users');
      return await toClientSafeWithUserData(updatedUser);
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'updateUser', error, { id });
      throw new ClientSafeError('Không thể cập nhật người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Delete a user
 */
export async function deleteUser(id: string): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["delete"] }, async () => {
    try {
      if (!isValidObjectId(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const user = await User.findById(id).lean<{ _id: unknown }>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      await auth.api.removeUser({
        body: { userId: id },
        headers: await headers(),
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'deleteUser', error, { id });
      throw new ClientSafeError('Không thể xóa người dùng. Vui lòng thử lại.');
    }
  });
}

/**
 * Reset user password
 */
export async function resetUserPassword(
  id: string,
  password: string
): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["update"] }, async () => {
    try {
      if (!isValidObjectId(id)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const validation = passwordUpdateSchema.safeParse({ password });
      if (!validation.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');
        throw new ClientSafeError(`Dữ liệu không hợp lệ: ${errors}`);
      }

      const user = await User.findById(id).lean<{ _id: unknown }>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      await auth.api.setUserPassword({
        body: { userId: id, newPassword: password },
        headers: await headers(),
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'resetUserPassword', error, { id });
      throw new ClientSafeError('Không thể đặt lại mật khẩu. Vui lòng thử lại.');
    }
  });
}

/**
 * Ban input parameters
 */
export interface BanUserInput {
  userId: string;
  banReason?: string;
  banExpiresIn?: number; // seconds
}

/**
 * Ban a user - prevents them from signing in and revokes all sessions
 * Uses Better Auth Admin API
 */
export async function banUser(
  input: BanUserInput
): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["ban"] }, async () => {
    try {
      const { userId, banReason, banExpiresIn } = input;

      if (!isValidObjectId(userId)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const user = await User.findById(userId).lean<{ _id: unknown }>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Use Better Auth Admin API to ban user
      await auth.api.banUser({
        body: {
          userId,
          banReason: banReason || 'Bị khóa bởi quản trị viên',
          banExpiresIn: banExpiresIn, // undefined = permanent ban
        },
        headers: await headers(),
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'banUser', error, { userId: input.userId });
      throw new ClientSafeError('Không thể khóa tài khoản. Vui lòng thử lại.');
    }
  });
}

/**
 * Unban a user - allows them to sign in again
 * Uses Better Auth Admin API
 */
export async function unbanUser(
  userId: string
): Promise<ActionResponse<boolean>> {
  return withPermission({ user: ["ban"] }, async () => {
    try {
      if (!isValidObjectId(userId)) {
        throw new ClientSafeError('ID người dùng không hợp lệ');
      }

      const user = await User.findById(userId).lean<{ _id: unknown }>().exec();
      if (!user) {
        throw new ClientSafeError('Không tìm thấy người dùng');
      }

      // Use Better Auth Admin API to unban user
      await auth.api.unbanUser({
        body: { userId },
        headers: await headers(),
      });

      revalidatePath('/manage/users');
      return true;
    } catch (error) {
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'unbanUser', error, { userId });
      throw new ClientSafeError('Không thể mở khóa tài khoản. Vui lòng thử lại.');
    }
  });
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk import users from CSV/Excel data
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

      // Pre-fetch all departments for lookup
      const departments = await Department.find({}, 'code _id').lean<{ code: string; _id: mongoose.Types.ObjectId }[]>().exec();
      const deptMap = new Map(
        departments.map(dept => [dept.code.toLowerCase(), String(dept._id)])
      );

      // Process each row
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNumber = i + 2; // +2 for header row and 0-index

        try {
          // Validate row
          const validation = bulkImportRowSchema.safeParse(row);
          if (!validation.success) {
            throw new Error(validation.error.issues.map(e => e.message).join(', '));
          }

          const validData = validation.data;

          // Find department by code
          const departmentId = deptMap.get(validData.departmentCode.toLowerCase());
          if (!departmentId) {
            throw new Error(`Không tìm thấy đơn vị với mã "${validData.departmentCode}"`);
          }

          // Check email uniqueness
          const existingEmail = await User.findOne({ email: validData.email }).lean<{ _id: unknown }>().exec();
          if (existingEmail) {
            throw new Error('Email đã tồn tại');
          }

          // Create user via Better Auth
          const authResult = await auth.api.createUser({
            body: {
              email: validData.email,
              password: validData.password || `AGU${Math.random().toString(36).slice(2, 10)}`,
              name: validData.name,
              role: validData.role || 'staff',
            },
            headers: await headers(),
          });

          if (!authResult?.user) {
            throw new Error('Không thể tạo tài khoản');
          }

          // Update with departmentId
          await User.findByIdAndUpdate(
            authResult.user.id,
            { departmentId: new mongoose.Types.ObjectId(departmentId) },
            { new: true }
          ).exec();

          // Fetch populated user
          const populated = await User.findById(authResult.user.id)
            .populate<{ departmentId: PopulatedUser['departmentId'] }>('departmentId', 'name code')
            .lean<PopulatedUser>()
            .exec();

          if (populated) {
            const safeUser = await toClientSafeWithUserData(populated);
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
      if (error instanceof ClientSafeError) throw error;
      logActionError('User', 'bulkImportUsers', error);
      throw new ClientSafeError('Không thể nhập dữ liệu. Vui lòng thử lại.');
    }
  });
}
