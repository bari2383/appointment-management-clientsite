// Types for the Admin Dashboard meta response (GET /meta, role = ADMIN).
// Shape is taken from the real API response (Postman) and backend meta.service.ts.
// Every field is optional/nullable on purpose so a partial response can never crash the UI.

export interface DashboardPerson {
    id: string;
    name: string | null;
    profilePhoto?: string | null;
}

export interface DashboardAppointmentDoctor extends DashboardPerson {
    designation?: string | null;
    appointmentFee?: number | null;
}

export interface DashboardAppointmentSchedule {
    id: string;
    startDateTime: string;
    endDateTime: string;
}

export interface DashboardAppointment {
    id: string;
    status: string;
    paymentStatus: string;
    createdAt?: string;
    schedule?: DashboardAppointmentSchedule | null;
    doctor?: DashboardAppointmentDoctor | null;
    patient?: DashboardPerson | null;
}

export interface DashboardTopDoctor {
    id: string;
    name: string | null;
    profilePhoto?: string | null;
    designation?: string | null;
    experience?: number | null;
    averageRating?: number | null;
    appointmentFee?: number | null;
    _count?: {
        appointments?: number;
        reviews?: number;
    } | null;
}

export interface StatusCount {
    status: string;
    count: number;
}

export interface PaymentStatusCount {
    status: string;
    count: number;
    amount: number;
}

export interface MonthlyCountPoint {
    month: string;
    label: string;
    count: number;
}

export interface MonthlyRevenuePoint {
    month: string;
    label: string;
    amount: number;
}

export interface FinancialSummary {
    paymentCount?: number;
    paidPaymentCount?: number;
    unpaidPaymentCount?: number;
    refundedPaymentCount?: number;
    totalRevenueAmount?: number;
    unpaidAmount?: number;
    refundedAmount?: number;
    averagePaidPaymentAmount?: number;
    formattedPaymentStatusDistribution?: PaymentStatusCount[];
}

export interface AdminDashboardData {
    userCount?: number;
    patientCount?: number;
    doctorCount?: number;
    adminCount?: number;
    superAdminCount?: number;
    activeUserCount?: number;
    activeDoctorCount?: number;
    newPatientsThisMonth?: number;
    specialtyCount?: number;
    prescriptionCount?: number;
    reviewCount?: number;

    appointmentCount?: number;
    completedAppointments?: number;
    cancelledAppointments?: number;
    scheduledAppointments?: number;
    inProgressAppointments?: number;
    upcomingAppointmentCount?: number;
    completionRate?: number;

    nextAppointment?: DashboardAppointment | null;
    recentAppointments?: DashboardAppointment[] | null;
    topDoctors?: DashboardTopDoctor[] | null;

    formattedAppointmentStatusDistribution?: StatusCount[] | null;
    pieChartData?: StatusCount[] | null;
    barChartData?: MonthlyCountPoint[] | null;

    paymentCount?: number;
    totalRevenueAmount?: number;
    financialSummary?: FinancialSummary | null;
    monthlyRevenueData?: MonthlyRevenuePoint[] | null;
    formattedPaymentStatusDistribution?: PaymentStatusCount[] | null;
}