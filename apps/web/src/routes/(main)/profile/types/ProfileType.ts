import type { AuthUser } from "../../../../app.d";

export type ProfileUser = AuthUser;

export type ProfileStats = {
  activeProjects: number;
  totalTasks: number;
  doneTasks: number;
};

export type ProfileTab = "personal" | "security";

export type UpdateProfileInput = {
  name: string;
  bio?: string;
  profession?: string;
  timezone?: string;
  image?: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};
