export const ROLES = [
  { value: "consultant", label: "Doctors", singular: "Doctor" },
  { value: "lab", label: "Laboratories", singular: "Laboratory" },
  { value: "pharmacy", label: "Pharmacies", singular: "Pharmacy" },
  { value: "patient", label: "Patients", singular: "Patient" },
  { value: "admin", label: "Admins", singular: "Admin" },
];

export const roleInfo = (value) => ROLES.find((r) => r.value === value) || null;
