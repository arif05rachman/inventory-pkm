import axios, { AxiosInstance, AxiosResponse } from "axios";
import { message } from "antd";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response) {
          const { status, data } = error.response;

          switch (status) {
            case 401:
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
              message.error("Session expired. Please login again.");
              break;
            case 403:
              message.error(
                "Access denied. You do not have permission to perform this action."
              );
              break;
            case 404:
              message.error("Resource not found.");
              break;
            case 422:
              message.error(data.error || "Validation error occurred.");
              break;
            case 500:
              message.error("Internal server error. Please try again later.");
              break;
            default:
              message.error(
                data.error || "An error occurred. Please try again."
              );
          }
        } else if (error.request) {
          message.error("Network error. Please check your connection.");
        } else {
          message.error("An unexpected error occurred.");
        }

        return Promise.reject(error);
      }
    );
  }

  // Generic methods
  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.api.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.api.post<T>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.api.put<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.api.delete<T>(url);
    return response.data;
  }

  // Auth methods
  async login(credentials: { username: string; password: string }) {
    return this.post<{ token: string; user: any }>("/auth/login", credentials);
  }

  async register(userData: any) {
    return this.post<{ token: string; user: any }>("/auth/register", userData);
  }

  async getProfile() {
    return this.get<{ user: any }>("/auth/profile");
  }

  // Patient methods
  async getPatients(params?: { page?: number; limit?: number }) {
    return this.get<{ patients: any[]; page: number; limit: number }>(
      "/patients",
      params
    );
  }

  async getPatient(id: string) {
    return this.get<{ patient: any }>(`/patients/${id}`);
  }

  async createPatient(patientData: any) {
    return this.post<{ patient: any }>("/patients", patientData);
  }

  async updatePatient(id: string, patientData: any) {
    return this.put<{ patient: any }>(`/patients/${id}`, patientData);
  }

  async deletePatient(id: string) {
    return this.delete<{ message: string }>(`/patients/${id}`);
  }

  // Appointment methods
  async getAppointments(params?: { page?: number; limit?: number }) {
    return this.get<{ appointments: any[]; page: number; limit: number }>(
      "/appointments",
      params
    );
  }

  async getAppointment(id: string) {
    return this.get<{ appointment: any }>(`/appointments/${id}`);
  }

  async createAppointment(appointmentData: any) {
    return this.post<{ appointment: any }>("/appointments", appointmentData);
  }

  async updateAppointment(id: string, appointmentData: any) {
    return this.put<{ appointment: any }>(
      `/appointments/${id}`,
      appointmentData
    );
  }

  async deleteAppointment(id: string) {
    return this.delete<{ message: string }>(`/appointments/${id}`);
  }

  // Medical Record methods
  async getMedicalRecords(params?: { page?: number; limit?: number }) {
    return this.get<{ medical_records: any[]; page: number; limit: number }>(
      "/medical-records",
      params
    );
  }

  async getMedicalRecord(id: string) {
    return this.get<{ medical_record: any }>(`/medical-records/${id}`);
  }

  async createMedicalRecord(recordData: any) {
    return this.post<{ medical_record: any }>("/medical-records", recordData);
  }

  async updateMedicalRecord(id: string, recordData: any) {
    return this.put<{ medical_record: any }>(
      `/medical-records/${id}`,
      recordData
    );
  }

  async deleteMedicalRecord(id: string) {
    return this.delete<{ message: string }>(`/medical-records/${id}`);
  }

  // Medicine methods
  async getMedicines() {
    return this.get<{ medicines: any[] }>("/medicines");
  }

  async createMedicine(medicineData: any) {
    return this.post<{ medicine: any }>("/medicines", medicineData);
  }

  async updateMedicine(id: string, medicineData: any) {
    return this.put<{ medicine: any }>(`/medicines/${id}`, medicineData);
  }

  async deleteMedicine(id: string) {
    return this.delete<{ message: string }>(`/medicines/${id}`);
  }

  // Inventory methods
  async getInventories(params?: { page?: number; limit?: number }) {
    return this.get<{ inventories: any[]; page: number; limit: number }>(
      "/inventories",
      params
    );
  }

  async createInventory(inventoryData: any) {
    return this.post<{ inventory: any }>("/inventories", inventoryData);
  }

  async updateInventory(id: string, inventoryData: any) {
    return this.put<{ inventory: any }>(`/inventories/${id}`, inventoryData);
  }

  async deleteInventory(id: string) {
    return this.delete<{ message: string }>(`/inventories/${id}`);
  }
}

export const apiService = new ApiService();
export default apiService;
