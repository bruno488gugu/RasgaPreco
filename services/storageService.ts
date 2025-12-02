import { supabase } from './supabaseClient';
import { Product, AppSettings, Task, UserCredentials, UnitType } from '../types';

// --- SETTINGS (Mantido Local por simplicidade ou pode ir para DB futuramente) ---
const SETTINGS_KEY = 'rasga_preco_settings';
const defaultSettings: AppSettings = {
  warningDays: 10,
  criticalDays: 5
};

export const getSettings = (): AppSettings => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : defaultSettings;
  } catch (e) {
    return defaultSettings;
  }
};

export const saveSettings = (settings: AppSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// --- PRODUCTS (SUPABASE) ---

export const fetchProducts = async (): Promise<Product[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*');
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  // Map Supabase snake_case to CamelCase if necessary, but we kept table columns similar or we map here
  return data.map((item: any) => ({
    id: item.id,
    name: item.name,
    arrivalDate: item.arrival_date,
    expiryDate: item.expiry_date,
    quantity: Number(item.quantity),
    unitType: item.unit_type as UnitType,
    notes: item.notes
  }));
};

export const addProductToDB = async (product: Omit<Product, 'id'>): Promise<Product | null> => {
  const { data, error } = await supabase
    .from('products')
    .insert([{
      name: product.name,
      arrival_date: product.arrivalDate,
      expiry_date: product.expiryDate,
      quantity: product.quantity,
      unit_type: product.unitType,
      notes: product.notes
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding product:', error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    arrivalDate: data.arrival_date,
    expiryDate: data.expiry_date,
    quantity: Number(data.quantity),
    unitType: data.unit_type as UnitType,
    notes: data.notes
  };
};

export const removeProductFromDB = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error removing product:', error);
    return false;
  }
  return true;
};

// --- TASKS (SUPABASE) ---

export const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*');

  if (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    sector: item.sector,
    isCompleted: item.is_completed,
    completedBy: item.completed_by,
    completedAt: item.completed_at,
    createdAt: item.created_at
  }));
};

export const addTaskToDB = async (task: Omit<Task, 'id' | 'isCompleted' | 'createdAt'>): Promise<Task | null> => {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('tasks')
    .insert([{
      title: task.title,
      description: task.description,
      sector: task.sector,
      is_completed: false,
      created_at: now
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding task:', error);
    return null;
  }

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    sector: data.sector,
    isCompleted: data.is_completed,
    createdAt: data.created_at
  };
};

export const updateTaskInDB = async (task: Task): Promise<boolean> => {
  const { error } = await supabase
    .from('tasks')
    .update({
      is_completed: task.isCompleted,
      completed_by: task.completedBy,
      completed_at: task.completedAt
    })
    .eq('id', task.id);

  if (error) {
    console.error('Error updating task:', error);
    return false;
  }
  return true;
};

export const removeTaskFromDB = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting task:', error);
    return false;
  }
  return true;
};

// --- USERS (SUPABASE - Custom Table 'app_users') ---

export const fetchUsers = async (): Promise<UserCredentials[]> => {
  const { data, error } = await supabase
    .from('app_users')
    .select('*');

  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    name: item.name,
    email: item.email,
    password: item.password,
    isAdmin: item.is_admin
  }));
};

export const addUserToDB = async (user: Omit<UserCredentials, 'id'>): Promise<UserCredentials | null> => {
  const { data, error } = await supabase
    .from('app_users')
    .insert([{
      name: user.name,
      email: user.email,
      password: user.password,
      is_admin: user.isAdmin
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding user:', error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    password: data.password,
    isAdmin: data.is_admin
  };
};

export const removeUserFromDB = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('app_users')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error removing user:', error);
    return false;
  }
  return true;
};