import { eq } from "drizzle-orm";
import db from "../drizzle/db";
import {
  users,
  type TUserInsert,
  type TUserSelect,
} from "../types/types";
type PublicUser = Omit<TUserSelect, "password">;
import bcrypt from "bcrypt";


// Get all users (no password)
//
export const getUsersService = async (): Promise<PublicUser[]> => {
  try {
    const result = await db.query.users.findMany({
      columns: {
        password: false,
      },
    });

    return result as PublicUser[];
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("Unable to fetch users");
  }
};


//
// 🔹 Get single user by ID (with relations)
//
//
// Get single user by ID (with relations, no password)
//
export const getUserByIdService = async (
  userId: number
): Promise<PublicUser | null> => {
  try {
    const result = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        password: false,
      },
      with: {
        projectsCreated: true,
        reportedBugs: {
          with: {
            project: true,
          },
        },
        assignedBugs: {
          with: {
            project: true,
          },
        },
        comments: true,
        activities: true,
      },
    });

    return result as PublicUser | null;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw new Error("Unable to fetch user");
  }
};

//
// 🔹 Create new user
//
export const createUserService = async (
  user: TUserInsert
): Promise<TUserSelect> => {
  try {
    // 🔐 Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(user.password, salt);

    const result = await db
      .insert(users)
      .values({
        ...user,
        password: hashedPassword,
      })
      .returning();

    if (!result.length) {
      throw new Error("User creation failed");
    }

    const createdUser = result[0];

    // remove password before returning
    const { password, ...safeUser } = createdUser;

    return safeUser as TUserSelect;
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Unable to create user");
  }
};

//
// 🔹 Update user (ADMIN use)
//
export const updateUserService = async (
  userId: number,
  updates: Partial<TUserInsert>
): Promise<string> => {
  try {
    const updatePayload = { ...updates };

    if (updatePayload.password) {
      const salt = await bcrypt.genSalt(10);
      updatePayload.password = await bcrypt.hash(
        updatePayload.password,
        salt
      );
    }

    const result = await db
      .update(users)
      .set(updatePayload)
      .where(eq(users.id, userId))
      .returning();

    if (!result.length) {
      throw new Error("User not found");
    }

    return "User updated successfully";
  } catch (error) {
    console.error("Error updating user:", error);
    throw new Error("Unable to update user");
  }
};

//
// 🔹 Update own profile (no role change allowed)
//
export const updateProfileService = async (
  userId: number,
  updates: Partial<TUserInsert>
): Promise<string> => {
  try {
    const updatePayload = { ...updates };

    // ❌ Prevent role change from profile endpoint
    delete updatePayload.role;

    if (updatePayload.password) {
      const salt = await bcrypt.genSalt(10);
      updatePayload.password = await bcrypt.hash(
        updatePayload.password,
        salt
      );
    }

    const result = await db
      .update(users)
      .set(updatePayload)
      .where(eq(users.id, userId))
      .returning();

    if (!result.length) {
      throw new Error("User not found");
    }

    return "Profile updated successfully";
  } catch (error) {
    console.error("Error updating profile:", error);
    throw new Error("Unable to update profile");
  }
};

//
// 🔹 Delete user (ADMIN only)
//
export const deleteUserService = async (
  userId: number
): Promise<boolean> => {
  try {
    const result = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Error deleting user:", error);
    throw new Error("Unable to delete user");
  }
};