import { useSelector } from 'react-redux';
import {
  BankOutlined,
  ShopOutlined,
  ToolOutlined,
  MedicineBoxOutlined,
  ScissorOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';

// Qless is industry-agnostic. Every label that differs between a hospital, a salon,
// a repair shop or a bank goes through this map so the same screens work everywhere.
export const INDUSTRIES = {
  HEALTHCARE: {
    label: 'Healthcare',
    icon: MedicineBoxOutlined,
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
    icon: ScissorOutlined,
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
    icon: ToolOutlined,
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
    icon: BankOutlined,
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
    icon: ApartmentOutlined,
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
    icon: ShopOutlined,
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
