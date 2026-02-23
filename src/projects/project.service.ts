import { eq } from "drizzle-orm";
import db from "../drizzle/db";
import {
  projects,
  project_members,
  type TProjectInsert,
  type TProjectSelect,
} from "../types/types";

type ProjectWithRelations = TProjectSelect;

// ────────────────────────────────
// 🔹 Create Project
// ────────────────────────────────
export const createProjectService = async (
  project: TProjectInsert,
  creatorId: number
): Promise<TProjectSelect> => {
  try {
    const result = await db
      .insert(projects)
      .values({
        ...project,
        created_by: creatorId,
      })
      .returning();

    if (!result.length) {
      throw new Error("Project creation failed");
    }

    const createdProject = result[0];

    // Add creator as project member
    await db.insert(project_members).values({
      project_id: createdProject.id,
      user_id: creatorId,
    });

    return createdProject;
  } catch (error) {
    console.error("Error creating project:", error);
    throw new Error("Unable to create project");
  }
};

//
// 🔹 Get All Projects (with relations)
//
export const getProjectsService = async (): Promise<ProjectWithRelations[]> => {
  try {
    const result = await db.query.projects.findMany({
      with: {
        creator: {
          columns: { password: false },
        },
        bugs: true,
        members: true,
      },
    });

    return result as ProjectWithRelations[];
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw new Error("Unable to fetch projects");
  }
};

//
// 🔹 Get Project By ID
//
export const getProjectByIdService = async (
  projectId: number
): Promise<ProjectWithRelations | null> => {
  try {
    const result = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
      with: {
        creator: {
          columns: { password: false },
        },
        bugs: {
          with: {
            reporter: {
              columns: { password: false },
            },
            assignee: {
              columns: { password: false },
            },
          },
        },
        members: true,
      },
    });

    return result as ProjectWithRelations | null;
  } catch (error) {
    console.error("Error fetching project:", error);
    throw new Error("Unable to fetch project");
  }
};

//
// 🔹 Update Project
//
export const updateProjectService = async (
  projectId: number,
  updates: Partial<TProjectInsert>
): Promise<string> => {
  try {
    const result = await db
      .update(projects)
      .set({
        ...updates,
        updated_at: new Date(),
      })
      .where(eq(projects.id, projectId))
      .returning();

    if (!result.length) {
      throw new Error("Project not found");
    }

    return "Project updated successfully";
  } catch (error) {
    console.error("Error updating project:", error);
    throw new Error("Unable to update project");
  }
};

//
// 🔹 Delete Project
//
export const deleteProjectService = async (
  projectId: number
): Promise<boolean> => {
  try {
    const result = await db
      .delete(projects)
      .where(eq(projects.id, projectId))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Error deleting project:", error);
    throw new Error("Unable to delete project");
  }
};

//
// 🔹 Add Member to Project
//
export const addProjectMemberService = async (
  projectId: number,
  userId: number
): Promise<string> => {
  try {
    await db.insert(project_members).values({
      project_id: projectId,
      user_id: userId,
    });

    return "Member added successfully";
  } catch (error) {
    console.error("Error adding member:", error);
    throw new Error("Unable to add member");
  }
};