"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { useDebounce } from "@/hooks/useDebounce";

import {
    Search,
    Stethoscope,
    Users,
    SlidersHorizontal,
    RotateCcw,
    X,
    Info,
} from "lucide-react";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface DoctorSearchFiltersProps {
    specialties: Array<{
        id: string;
        title: string;
    }>;
}

export default function DoctorSearchFilters({
    specialties,
}: DoctorSearchFiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(() => {
        if (typeof window !== "undefined") {
            return (
                new URLSearchParams(
                    window.location.search
                ).get("searchTerm") || ""
            );
        }

        return "";
    });

    const debouncedSearch = useDebounce(searchTerm, 500);

    const updateFilters = useCallback(
        (key: string, value: string) => {
            const params = new URLSearchParams(
                window.location.search
            );

            if (value && value !== "all") {
                params.set(key, value);
            } else {
                params.delete(key);
            }

            params.delete("page");

            const query = params.toString();

            router.push(
                query
                    ? `/consultation?${query}`
                    : "/consultation",
                { scroll: false }
            );
        },
        [router]
    );

    useEffect(() => {
        const urlSearchTerm =
            new URLSearchParams(
                window.location.search
            ).get("searchTerm") || "";

        if (debouncedSearch !== urlSearchTerm) {
            updateFilters("searchTerm", debouncedSearch);
        }
    }, [debouncedSearch, updateFilters]);

    const handleClearFilters = () => {
        setSearchTerm("");

        router.push("/consultation", {
            scroll: false,
        });
    };

    const selectedSpecialty =
        searchParams.get("specialties") || "all";

    const selectedGender =
        searchParams.get("gender") || "all";

    const activeFilterCount = [
        Boolean(searchTerm.trim()),
        selectedSpecialty !== "all",
        selectedGender !== "all",
    ].filter(Boolean).length;

    const hasActiveFilters = activeFilterCount > 0;

    return (
        <section className="relative w-full overflow-hidden rounded-3xl border border-blue-100/80 bg-white shadow-[0_8px_40px_-16px_rgba(37,99,235,0.18)]">

            {/* Decorative Top Border */}
            <div className="absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r from-blue-500 via-indigo-500 to-teal-400" />

            {/* Filter Header */}
            <div className="relative overflow-hidden border-b border-blue-100/70 bg-linear-to-br from-blue-50 via-indigo-50/70 to-teal-50 px-5 py-6">

                {/* Decorative Background */}
                <div className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-blue-200/40 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-24 -left-10 size-48 rounded-full bg-teal-200/40 blur-3xl" />

                <div className="relative space-y-4">

                    <div className="flex items-start gap-3">

                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">

                            <SlidersHorizontal className="size-5" />

                        </div>

                        <div className="min-w-0 space-y-1">

                            <h2 className="text-lg font-bold tracking-tight text-slate-900">
                                Find Your Doctor
                            </h2>

                            <p className="text-xs leading-relaxed text-slate-500">
                                Find the right specialist for your
                                healthcare needs.
                            </p>

                        </div>

                    </div>

                    {/* Active Filters Count */}
                    {hasActiveFilters && (
                        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100/70 px-3 py-1.5 text-xs font-semibold text-blue-700">

                            <span className="size-1.5 rounded-full bg-blue-500" />

                            {activeFilterCount} Active{" "}
                            {activeFilterCount === 1
                                ? "Filter"
                                : "Filters"}

                        </div>
                    )}

                </div>

            </div>

            {/* Vertical Filter Fields */}
            <div className="px-5 py-6">

                <div className="flex w-full flex-col gap-5">

                    {/* Search Doctor */}
                    {/* <div className="w-full space-y-2">

                        <label
                            htmlFor="doctor-search"
                            className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                        >
                            <Search className="size-4 text-blue-500" />

                            Search Doctor
                        </label>

                        <div className="group relative">

                            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600" />

                            <Input
                                id="doctor-search"
                                placeholder="Search doctors by name..."
                                value={searchTerm}
                                onChange={(e) =>
                                    setSearchTerm(e.target.value)
                                }
                                className="h-13 w-full rounded-xl border-slate-200 bg-slate-50/70 pl-11 pr-10 text-sm text-slate-900 shadow-none transition-all duration-200 placeholder:text-slate-400 hover:border-blue-300 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-blue-500/10"
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearchTerm("")}
                                    className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                                >
                                    <X className="size-4" />
                                </button>
                            )}

                        </div>

                    </div> */}

                    {/* Specialty Filter */}
                    <div className="w-full space-y-2">

                        <label
                            htmlFor="specialty-filter"
                            className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                        >

                            <Stethoscope className="size-4 text-indigo-500" />

                            Specialty

                        </label>

                        <Select
                            value={selectedSpecialty}
                            onValueChange={(value) =>
                                updateFilters("specialties", value)
                            }
                        >

                            <SelectTrigger
                                id="specialty-filter"
                                className="h-13! w-full rounded-xl border-slate-200 bg-indigo-50/40 px-4 text-sm font-medium text-slate-700 shadow-none transition-all duration-200 hover:border-indigo-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                            >
                                <SelectValue placeholder="Select Specialty" />
                            </SelectTrigger>

                            <SelectContent className="max-h-72 rounded-xl border-indigo-100 p-1.5 shadow-xl">

                                <SelectItem
                                    value="all"
                                    className="cursor-pointer rounded-lg py-3 font-medium text-indigo-600 focus:bg-indigo-50"
                                >
                                    All Specialties
                                </SelectItem>

                                {specialties.map((specialty) => (
                                    <SelectItem
                                        key={specialty.id}
                                        value={specialty.title}
                                        className="cursor-pointer rounded-lg py-3 focus:bg-indigo-50 focus:text-indigo-700"
                                    >
                                        {specialty.title}
                                    </SelectItem>
                                ))}

                            </SelectContent>

                        </Select>

                    </div>

                    {/* Gender Filter */}
                    <div className="w-full space-y-2">

                        <label
                            htmlFor="gender-filter"
                            className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                        >

                            <Users className="size-4 text-teal-500" />

                            Gender

                        </label>

                        <Select
                            value={selectedGender}
                            onValueChange={(value) =>
                                updateFilters("gender", value)
                            }
                        >

                            <SelectTrigger
                                id="gender-filter"
                                className="h-13! w-full rounded-xl border-slate-200 bg-teal-50/50 px-4 text-sm font-medium text-slate-700 shadow-none transition-all duration-200 hover:border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                            >
                                <SelectValue placeholder="Select Gender" />
                            </SelectTrigger>

                            <SelectContent className="rounded-xl border-teal-100 p-1.5 shadow-xl">

                                <SelectItem
                                    value="all"
                                    className="cursor-pointer rounded-lg py-3 font-medium text-teal-700 focus:bg-teal-50"
                                >
                                    All Genders
                                </SelectItem>

                                <SelectItem
                                    value="MALE"
                                    className="cursor-pointer rounded-lg py-3 focus:bg-teal-50"
                                >
                                    Male
                                </SelectItem>

                                <SelectItem
                                    value="FEMALE"
                                    className="cursor-pointer rounded-lg py-3 focus:bg-teal-50"
                                >
                                    Female
                                </SelectItem>

                            </SelectContent>

                        </Select>

                    </div>

                    {/* Reset Filters Button */}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClearFilters}
                        disabled={!hasActiveFilters}
                        className="group h-13 w-full rounded-xl border-rose-200 bg-rose-50 px-5 font-semibold text-rose-600 shadow-none transition-all duration-200 hover:border-rose-300 hover:bg-rose-100 hover:text-rose-700 active:scale-[0.98] disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                    >

                        <RotateCcw className="size-4 transition-transform duration-500 group-hover:-rotate-180" />

                        Reset Filters

                    </Button>

                </div>

            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
                <div className="space-y-3 border-t border-slate-100 px-5 py-4">

                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Active Filters
                    </p>

                    <div className="flex flex-wrap items-center gap-2">

                        {/* Search Chip */}
                        {searchTerm.trim() && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                className="flex max-w-full items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100"
                            >

                                <span className="truncate">
                                    {searchTerm}
                                </span>

                                <X className="size-3 shrink-0" />

                            </button>
                        )}

                        {/* Specialty Chip */}
                        {selectedSpecialty !== "all" && (
                            <button
                                type="button"
                                onClick={() =>
                                    updateFilters("specialties", "all")
                                }
                                className="flex max-w-full items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                            >

                                <span className="truncate">
                                    {selectedSpecialty}
                                </span>

                                <X className="size-3 shrink-0" />

                            </button>
                        )}

                        {/* Gender Chip */}
                        {selectedGender !== "all" && (
                            <button
                                type="button"
                                onClick={() =>
                                    updateFilters("gender", "all")
                                }
                                className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-100"
                            >

                                {selectedGender === "MALE"
                                    ? "Male"
                                    : "Female"}

                                <X className="size-3" />

                            </button>
                        )}

                    </div>

                </div>
            )}

            {/* Filter Footer */}
            <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">

                <div className="flex items-start gap-2.5">

                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-100">

                        <Info className="size-4 text-blue-600" />

                    </div>

                    <p className="text-xs leading-relaxed text-slate-500">
                        Results update automatically as you search
                        or change filters.
                    </p>

                </div>

            </div>

        </section>
    );
}