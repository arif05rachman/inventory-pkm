// User types
export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  phone?: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Patient types
export interface Patient {
  id: string;
  nik: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  address: string;
  phone: string;
  blood_type: string;
  allergies: string;
  emergency_contact: string;
  emergency_phone: string;
  created_at: string;
  updated_at: string;
}

export interface PatientRequest {
  nik: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  address: string;
  phone: string;
  blood_type: string;
  allergies: string;
  emergency_contact: string;
  emergency_phone: string;
}

export interface PatientsResponse {
  patients: Patient[];
  page: number;
  limit: number;
}

// Appointment types
export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  status: string;
  notes: string;
  patient: {
    id: string;
    full_name: string;
  };
  doctor: {
    id: string;
    full_name: string;
  };
  created_at: string;
  updated_at: string;
}

export interface AppointmentRequest {
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  notes: string;
}

export interface AppointmentsResponse {
  appointments: Appointment[];
  page: number;
  limit: number;
}

// Medical Record types
export interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  visit_date: string;
  chief_complaint: string;
  diagnosis: string;
  treatment: string;
  prescription: string;
  notes: string;
  vital_signs: string;
  created_at: string;
  updated_at: string;
}

export interface MedicalRecordRequest {
  patient_id: string;
  doctor_id: string;
  visit_date: string;
  chief_complaint: string;
  diagnosis: string;
  treatment: string;
  prescription: string;
  notes: string;
  vital_signs: string;
}

export interface MedicalRecordsResponse {
  medical_records: MedicalRecord[];
  page: number;
  limit: number;
}

// Medicine types
export interface Medicine {
  id: string;
  name: string;
  generic_name: string;
  category: string;
  manufacturer: string;
  description: string;
  unit: string;
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MedicineRequest {
  name: string;
  generic_name: string;
  category: string;
  manufacturer: string;
  description: string;
  unit: string;
  price: number;
}

export interface MedicinesResponse {
  medicines: Medicine[];
}

// Inventory types
export interface Inventory {
  id: string;
  medicine_id: string;
  batch_number: string;
  quantity: number;
  expiry_date: string;
  purchase_date: string;
  supplier: string;
  purchase_price: number;
  status: string;
  medicine: {
    id: string;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

export interface InventoryRequest {
  medicine_id: string;
  batch_number: string;
  quantity: number;
  expiry_date: string;
  purchase_date: string;
  supplier: string;
  purchase_price: number;
}

export interface InventoriesResponse {
  inventories: Inventory[];
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: { label: string; value: string }[];
}

// UI types
export interface TableColumn {
  title: string;
  dataIndex: string;
  key: string;
  render?: (text: any, record: any) => React.ReactNode;
  sorter?: boolean;
  filters?: { text: string; value: string }[];
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  children?: MenuItem[];
}
