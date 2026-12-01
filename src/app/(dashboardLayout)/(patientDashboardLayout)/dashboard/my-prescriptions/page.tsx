

import PatientPrescriptionCards from "@/components/moduels/patient/MyPrescription/PatientPrescriptionCards";
import UnderConstructionPage from "@/components/shared/UnderConstruction";
import { getMyPrescriptions } from "@/services/Appointment/prescriptionManagement";
import { FileText, ShieldCheck } from "lucide-react";

export default async function MyPrescriptionsPage() {
  const response = await getMyPrescriptions();
  const result = response?.data?.data ?? response?.data ?? [];
  const prescriptions = Array.isArray(result) ? result : [];

  console.log(result);

  return (
    <main className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="absolute right-0 top-0 size-40 rounded-full bg-teal-50 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-sm">
              <FileText className="size-6" strokeWidth={1.7} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                My Prescriptions
              </h1>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
                View your medical prescriptions, consultation details, and download your prescription records.
              </p>
            </div>
          </div>
          <div className="flex w-fit items-center gap-3 rounded-xl border border-teal-100 bg-teal-50 px-4 py-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white text-teal-700">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                Total Prescriptions
              </p>
              <p className="text-xl font-bold tabular-nums text-slate-900">
                {prescriptions.length}
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* <UnderConstructionPage /> */}
      <PatientPrescriptionCards prescriptions={prescriptions} />
    </main>
  );
}
