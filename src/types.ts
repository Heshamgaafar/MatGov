export type UserRole = "Requestor" | "Technical" | "Finance" | "Operations" | "Management";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  factoryId: string;
}

export interface Material {
  id: string;
  code: string;
  name: string;
  description: string;
  categoryId: string;
  unit: string;
  basePrice: number;
  status: "Active" | "Inactive" | "Draft";
  factoryId: string;
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus = 
  | "Draft" 
  | "Submitted" 
  | "Technical Review" 
  | "Financial Review" 
  | "Factory Approval" 
  | "Approved" 
  | "Rejected" 
  | "Closed";

export interface MaterialRequest {
  id: string;
  type: "New" | "Update" | "Delete";
  materialData: Partial<Material>;
  status: RequestStatus;
  currentStep: string;
  requesterId: string;
  factoryId: string;
  cost: number;
  riskScore?: number;
  predictedDelay?: number;
  bottlenecks?: string[];
  history: {
    step: string;
    user: string;
    action: string;
    timestamp: string;
    comment?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface Factory {
  id: string;
  name: string;
  location: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}
