const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export interface Role {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  url: string;
  durationHours: number;
  skillsCovered: string[];
}

export interface SkillPathStep {
  skill: Skill;
  depth: number;
  isGap: boolean;
}

export interface SkillPathResult {
  fromRole: Role;
  toRole: Role;
  missingSkills: Skill[];
  prerequisiteChain: Skill[];
  pathSteps: SkillPathStep[];
  recommendedCourses: Course[];
}

export interface SimilarRole {
  role: Role;
  sharedSkills: number;
  totalRequired: number;
  overlapPercent: number;
}

export interface HealthResponse {
  status: string;
  database: string;
  stats?: Record<string, number>;
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      body.error || body.message || "Request failed",
      response.status
    );
  }

  return response.json();
}

export async function getHealth(): Promise<HealthResponse> {
  return fetchApi("/api/health");
}

export async function getRoles(): Promise<Role[]> {
  const data = await fetchApi<{ roles: Role[] }>("/api/roles");
  return data.roles;
}

export async function getSkillPath(
  fromRoleId: string,
  toRoleId: string
): Promise<SkillPathResult> {
  return fetchApi(`/api/path?from=${fromRoleId}&to=${toRoleId}`);
}

export async function getSimilarRoles(roleId: string): Promise<SimilarRole[]> {
  const data = await fetchApi<{ similar: SimilarRole[] }>(
    `/api/roles/${roleId}/similar`
  );
  return data.similar;
}

export function isDatabaseError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 503;
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}
