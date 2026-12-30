import { useSelector } from 'react-redux';
import { BriefcaseMedicalIcon, LandmarkIcon, NetworkIcon, ScissorsIcon, StoreIcon, WrenchIcon } from './icons';

// Qless is industry-agnostic. Every label that differs between a hospital, a salon,
// a repair shop or a bank goes through this map so the same screens work everywhere.
export const INDUSTRIES = {
  HEALTHCARE: {
    label: 'Healthcare',
    icon: BriefcaseMedicalIcon,
    customer: 'Patient',
    customers: 'Patients',
    provider: 'Doctor',
    providers: 'Doctors',
    service: 'Department',
    services: 'Departments',
    room: 'Room',
    visit: 'Consultation',
  },
  SALON: {
    label: 'Salon & spa',
    icon: ScissorsIcon,
    customer: 'Client',
    customers: 'Clients',
    provider: 'Stylist',
    providers: 'Stylists',
    service: 'Service',
    services: 'Services',
    room: 'Chair',
    visit: 'Appointment',
  },
  SERVICE_CENTER: {
    label: 'Service centre',
    icon: WrenchIcon,
    customer: 'Customer',
    customers: 'Customers',
    provider: 'Technician',
    providers: 'Technicians',
    service: 'Service',
    services: 'Services',
    room: 'Bench',
    visit: 'Job',
  },
  BANK: {
    label: 'Banking',
    icon: LandmarkIcon,
    customer: 'Customer',
    customers: 'Customers',
    provider: 'Officer',
    providers: 'Officers',
    service: 'Counter',
    services: 'Counters',
    room: 'Window',
    visit: 'Transaction',
  },
  GOVERNMENT: {
    label: 'Public office',
    icon: NetworkIcon,
    customer: 'Citizen',
    customers: 'Citizens',
    provider: 'Officer',
    providers: 'Officers',
    service: 'Counter',
    services: 'Counters',
    room: 'Counter',
    visit: 'Request',
  },
  OTHER: {
    label: 'Other',
    icon: StoreIcon,
    customer: 'Customer',
    customers: 'Customers',
    provider: 'Agent',
    providers: 'Agents',
    service: 'Service',
    services: 'Services',
    room: 'Desk',
    visit: 'Visit',
  },
};

export const termsFor = (industry) => INDUSTRIES[industry] ?? INDUSTRIES.OTHER;

// Terminology for the signed-in staff member's organization.
export const useTerms = () => {
  const industry = useSelector((s) => s.auth.user?.organization?.industry);
  return termsFor(industry);
};
