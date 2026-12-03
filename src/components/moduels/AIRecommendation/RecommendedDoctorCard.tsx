import Link from "next/link";
import {
    Star,
    BriefcaseBusiness,
    Building2,
    GraduationCap,
    ArrowUpRight,
    CalendarCheck,
    CalendarX,
    UserRound
} from "lucide-react";
import { IRecommendedDoctor } from "../../../../types/aiRecommendation.interface";


const RecommendedDoctorCard = ({
    doctor
}: {
    doctor: IRecommendedDoctor
}) => {
    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-teal-300 hover:shadow-lg">

            <div className="flex flex-1 flex-col p-5">

                <div className="flex items-start gap-4">
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-teal-50">
                        {doctor.profilePhoto ? (
                            <img
                                src={doctor.profilePhoto}
                                alt={doctor.name}
                                referrerPolicy="no-referrer"
                                className="size-full object-cover"
                            />
                        ) : (
                            <UserRound className="size-9 text-teal-600" />
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-slate-900">
                            {doctor.name}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-teal-600">
                            {doctor.designation}
                        </p>

                        <div className="mt-2 flex items-center gap-1.5">
                            <Star className="size-4 fill-amber-400 text-amber-400" />

                            <span className="text-sm font-semibold">
                                {Number(doctor.averageRating).toFixed(1)}
                            </span>

                            <span className="text-xs text-slate-400">
                                ({doctor.totalReviews} reviews)
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                    {doctor.doctorSpecialties.map(({ specialities }) => (
                        <span
                            key={specialities.id}
                            className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
                        >
                            {specialities.title}
                        </span>
                    ))}
                </div>

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                    <div className="flex items-start gap-2">
                        <GraduationCap className="size-4 shrink-0 text-slate-400" />
                        {doctor.qualification}
                    </div>

                    <div className="flex items-center gap-2">
                        <BriefcaseBusiness className="size-4 shrink-0 text-slate-400" />
                        {doctor.experience} years experience
                    </div>

                    <div className="flex items-start gap-2">
                        <Building2 className="size-4 shrink-0 text-slate-400" />
                        {doctor.currentWorkingPlace}
                    </div>
                </div>

                <div className="mt-auto pt-5">
                    {doctor.isAvailable ? (
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                            <div className="flex items-center gap-2 text-xs font-semibold">
                                <CalendarCheck className="size-4" />
                                Appointment Available
                            </div>

                            {doctor.nextAvailableSchedule && (
                                <p className="mt-2 text-xs">
                                    Next: {new Date(
                                        doctor.nextAvailableSchedule.startDateTime
                                    ).toLocaleString()}
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-xs text-slate-500">
                            <CalendarX className="size-4" />
                            No available schedule
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 p-5">
                <div>
                    <p className="text-xs text-slate-500">
                        Consultation Fee
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-900">
                        {doctor.appointmentFee.toLocaleString()}
                    </p>
                </div>

                <Link
                    href={`/consultation/doctor/${doctor.id}`}
                    className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                    View Doctor
                    <ArrowUpRight className="size-4" />
                </Link>
            </div>
        </article>
    );
};

export default RecommendedDoctorCard;