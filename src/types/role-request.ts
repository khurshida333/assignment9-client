//client/src/types/role-request.ts
export type RoleRequestStatus = "pending" | "needs_info" | "approved" | "rejected";

export interface RoleRequestItem {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  requestedRole: "owner";
  businessName: string;
  phone: string;
  address: string;
  equipmentTypes: string;
  notes?: string;
  status: RoleRequestStatus;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}