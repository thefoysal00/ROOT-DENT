export const ROLES = ['super_admin', 'doctor', 'receptionist', 'assistant'] as const;
export type Role = (typeof ROLES)[number];

export const QUEUE_STATUSES = ['waiting', 'visiting', 'completed', 'cancelled', 'no_show'] as const;
export type QueueStatus = (typeof QUEUE_STATUSES)[number];

export const APPOINTMENT_STATUSES = ['confirmed', 'arrived', 'completed', 'cancelled', 'no_show'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type Lang = 'bn' | 'en';
export const CLINIC_PHONE = '01827484444';
