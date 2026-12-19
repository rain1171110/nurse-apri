import type { Patient } from "../types";
import { throwApiError } from "./apiError";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:3001/api";

export const createPatientApi = async (
  patient: Omit<Patient, "id">,
): Promise<Patient> => {
  const response = await fetch(`${API_BASE}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patient),
    credentials: "include",
  });

  if (!response.ok) {
    await throwApiError(response);
  }
  const data: Patient = await response.json();
  return data;
};

export const updatePatientApi = async (
  id: string,
  patient: Omit<Patient, "id">,
): Promise<Patient> => {
  const response = await fetch(`${API_BASE}/patients/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patient),
    credentials: "include",
  });

  if (!response.ok) {
    await throwApiError(response);
  }
  const data: Patient = await response.json();
  return data;
};

export const deletePatientApi = async (id: string): Promise<{ id: string }> => {
  const response = await fetch(`${API_BASE}/patients/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    await throwApiError(response);
  }

  const data: { id: string } = await response.json();
  return data;
};

export const searchPatientsApi = async (
  name?: string,
  room?: number,
  page: number = 1,
): Promise<Patient[]> => {
  const params = new URLSearchParams();

  if (name) {
    params.append("name", name);
  }
  if (room) {
    params.append("room", String(room));
  }
  params.append("page", String(page));

  const response = await fetch(
    `${API_BASE}/patients/search?${params.toString()}`,
    {
      credentials: "include",
    },
  );
  if (!response.ok) {
    await throwApiError(response);
  }
  const data: Patient[] = await response.json();
  return data;
};
