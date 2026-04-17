import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Auth
export const loginUser = (data) => API.post('/login/', data);

// Patients
export const registerPatient = (data) => API.post('/patients/register/', data);
export const getPatient = (id) => API.get(`/patients/${id}/`);
export const listPatients = () => API.get('/patients/list/');
export const searchPatients = (q) => API.get(`/patients/search/?q=${q}`);

// Doctors
export const listDoctors = () => API.get('/doctors/');
export const addDoctor = (data) => API.post('/doctors/', data);
export const getPatientHistory = (patientId) => API.get(`/doctors/patient/${patientId}/`);
export const addDoctorNote = (data) => API.post('/doctors/notes/', data);
export const addPrescription = (data) => API.post('/doctors/prescriptions/', data);
export const getAdminStats = () => API.get('/doctors/stats/');

// Pharmacy
export const getPatientPrescriptions = (patientId) => API.get(`/pharmacy/${patientId}/`);
export const addPharmacyPrescription = (patientId, data) => API.post(`/pharmacy/${patientId}/`, data);

// Diagnosis
export const getPatientDiagnosis = (patientId) => API.get(`/diagnosis/${patientId}/`);
export const addDiagnosticTest = (patientId, data) => API.post(`/diagnosis/${patientId}/`, data);
export const updateDiagnosticTest = (testId, data) => API.patch(`/diagnosis/test/${testId}/`, data);

// Billing
export const getPatientBill = (patientId) => API.get(`/billing/${patientId}/`);
export const updatePatientBill = (patientId, data) => API.post(`/billing/${patientId}/`, data);

// Appointments
export const listAppointments = () => API.get('/appointments/');
export const getPatientAppointments = (patientId) => API.get(`/appointments/patient/${patientId}/`);
export const addAppointment = (data) => API.post('/appointments/', data);
export const updateAppointment = (id, data) => API.patch(`/appointments/${id}/`, data);
