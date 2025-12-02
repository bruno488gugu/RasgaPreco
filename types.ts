export enum UnitType {
  UNIT = 'Unidade',
  BOX = 'Caixa',
  BALE = 'Fardo',
  KG = 'Kg'
}

export enum ProductStatus {
  SAFE = 'safe',       // Green
  WARNING = 'warning', // Yellow
  CRITICAL = 'critical', // Red
  EXPIRED = 'expired'  // Purple
}

export interface Product {
  id: string;
  name: string;
  arrivalDate: string; // ISO Date string
  expiryDate: string;  // ISO Date string
  quantity: number;
  unitType: UnitType;
  notes?: string;
}

export interface AppSettings {
  warningDays: number; // Default 10
  criticalDays: number; // Default 5
}

export interface UserCredentials {
  id: string;
  name: string;
  email: string;
  password: string; // In a real app, this should be hashed
  isAdmin: boolean;
}

export interface UserSession {
  isLoggedIn: boolean;
  isAdmin: boolean; // True for Admin, False for Employee
  name?: string;
  email?: string;
}

// --- TASK TYPES ---

export type TaskSector = 'Geral' | 'Frente de Loja' | 'Estoque' | 'Açougue' | 'Padaria' | 'Hortifruti' | 'Limpeza';

export interface Task {
  id: string;
  title: string;
  description?: string;
  sector: TaskSector;
  isCompleted: boolean;
  completedBy?: string; // Name of user who completed
  completedAt?: string; // ISO Date string
  createdAt: string; // ISO Date string
}