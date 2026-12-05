export interface IBarChartData {
    month: Date | string;
    count: number;
    label: string;
}

export interface IPieChartData {
    status: string;
    count: number;
}

export interface IAdminDashboardMeta {
    appointmentCount: number;
    patientCount: number;
    doctorCount: number;
    adminCount?: number; 
    paymentCount: number;
    totalRevenue: {
        _sum: {
            amount: number | null;
        };
    };
    barChartData: IBarChartData[];
    pieChartData: IPieChartData[];
}

export interface IDoctorDashboardMeta {
    appointmentCount: number;
    patientCount: number;
    reviewCount: number;
    totalRevenue: {
        _sum: {
            amount: number | null;
        };
    };
    formattedAppointmentStatusDistribution: IPieChartData[];
}

export interface IPatientProfile {
    id: string;
    name: string;
    email: string;
    profilePhoto: string | null;
}

export interface IDashboardDoctor {
    id: string;
    name: string;
    profilePhoto: string | null;
    designation: string;
    appointmentFee: number;
}

export interface IDashboardPatient {
    id: string;
    name: string;
    profilePhoto: string | null;
}

export interface IDashboardSchedule {
    id: string;
    startDateTime: string;
    endDateTime: string;
}

export interface IDashboardAppointment {
    id: string;
    status: "SCHEDULE" | "INPROGRESS" | "COMPLETED" | "CANCELLED";
    paymentStatus: "Paid" | "Unpaid" | "Refunded";
    createdAt: string;
    schedule: IDashboardSchedule;
    doctor: IDashboardDoctor;
    patient: IDashboardPatient;
}

export interface IPieChartData {
    status: string;
    count: number;
}


export interface IMonthlySpendingData {
    month: string;
    label: string;
    amount: number;
}

export interface IPaymentStatusDistribution {
    status: "Paid" | "Unpaid" | "Refunded";
    count: number;
    amount: number;
}

export interface IFinancialSummary {
    paymentCount: number;
    paidPaymentCount: number;
    unpaidPaymentCount: number;
    refundedPaymentCount: number;
    totalRevenueAmount: number;
    unpaidAmount: number;
    refundedAmount: number;
    averagePaidPaymentAmount: number;
    formattedPaymentStatusDistribution: IPaymentStatusDistribution[];
}

// ============================================
// PATIENT DASHBOARD META
// ============================================

export interface IPatientDashboardMeta {
    // Patient profile
    patientProfile: IPatientProfile;

    // Appointment statistics
    appointmentCount: number;
    completedAppointments: number;
    cancelledAppointments: number;
    scheduledAppointments: number;
    inProgressAppointments: number;
    upcomingAppointmentCount: number;
    completionRate: number;

    // Medical records
    prescriptionCount: number;
    reviewCount: number;

    // Appointment details
    nextAppointment: IDashboardAppointment | null;
    recentAppointments: IDashboardAppointment[];

    // Appointment charts
    formattedAppointmentStatusDistribution: IPieChartData[];
    barChartData: IBarChartData[];

    // Payment statistics
    paymentCount: number;
    totalSpent: number;
    totalRefunded: number;
    unpaidAmount: number;

    // Financial summary
    financialSummary: IFinancialSummary;

    // Spending chart
    monthlySpendingData: IMonthlySpendingData[];
}

export interface IDoctorProfile {
    id: string;
    name: string;
    email: string;
    profilePhoto: string | null;
    designation: string;
    experience: number;
    appointmentFee: number;
    averageRating: number;
}

export interface IMonthlyRevenueData {
    month: string;
    label: string;
    amount: number;
}

export interface IDoctorDashboardMeta {
    doctorProfile: IDoctorProfile;

    patientCount: number;
    reviewCount: number;
    averageRating: number;
    prescriptionCount: number;

    totalScheduleCount: number;
    availableScheduleCount: number;

    appointmentCount: number;
    completedAppointments: number;
    cancelledAppointments: number;
    scheduledAppointments: number;
    inProgressAppointments: number;
    upcomingAppointmentCount: number;
    completionRate: number;

    nextAppointment: IDashboardAppointment | null;
    recentAppointments: IDashboardAppointment[];

    formattedAppointmentStatusDistribution: IPieChartData[];
    barChartData: IBarChartData[];

    paymentCount: number;

    totalRevenue: {
        _sum: {
            amount: number | null;
        };
    };

    totalRevenueAmount: number;
    financialSummary: IFinancialSummary;
    monthlyRevenueData: IMonthlyRevenueData[];
}



export type IDashboardMeta = IAdminDashboardMeta | IDoctorDashboardMeta | IPatientDashboardMeta;