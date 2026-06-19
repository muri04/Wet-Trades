import { projectsApi } from "@/api/projectsApi";
import { Project, CreateProjectRequest, UpdateProjectRequest } from "@/types/project";
import { deleteConfirmationService } from "@/shared/contexts/DeleteConfirmationContext";

export class ProjectService {
  async getAll(): Promise<{ items: Project[]; count: number }> {
    return projectsApi.getAll();
  }

  async getById(id: string): Promise<Project> {
    return projectsApi.getById(id);
  }

  async create(data: CreateProjectRequest | CreateProjectRequest[]): Promise<Project[]> {
    return projectsApi.create(data);
  }

  async update(id: string, data: UpdateProjectRequest): Promise<Project> {
    if (!id || !data) {
      throw new Error('Missing required update parameters');
    }
    return projectsApi.update(id, {
      name: data.name,
      code: data.code,
      location: data.location
    });
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Project",
      message: "Are you sure you want to delete this project? This action cannot be undone!"
    });
    
    if (!confirmed) {
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await projectsApi.delete(id);
      return { success: true, message: "Project deleted successfully" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete project";
      return { success: false, message };
    }
  }

  async search(query: string): Promise<{ items: Project[]; count: number }> {
    return projectsApi.search(query);
  }
}

export const projectService = new ProjectService();
