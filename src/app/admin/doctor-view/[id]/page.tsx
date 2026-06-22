"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Cookies from "js-cookie";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";

import { fetchDoctorAppointment } from "@/src/store/doctorDashboardSlice";
import { fetchDoctorStatistics } from "@/src/store/docotoStatisticsSlice";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import { useAppDispatch, useAppSelector } from "@/src/hooks/hooks";

export default function DoctorDashboard() {
  const dispatch = useAppDispatch();
  const { id }: any = useParams();

  const { doctors, status } = useAppSelector(
    (state: any) => state.doctorDashboardReducer
  );

  const { doctorsStatictics } = useAppSelector(
    (state: any) => state.doctorStatisticsReducer
  );

  const { permissions } = useAppSelector(
    (state: any) => state.staffpermissions
  );

  const [isAdmin, setIsAdmin] = useState<any>(null);

  // ✅ Date picker state
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(
    null
  );

  //  Format date for backend MM-DD-YYYY
  const formatDateForBackend = (date: Date | null) => {
    if (!date) return "";
    return format(date, "dd-MM-yyyy");
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchDoctorAppointment(id));
      dispatch(fetchStaffPermissions());
      dispatch(fetchDoctorStatistics({ id }));
    }
  }, [id, dispatch]);

  useEffect(() => {
    const admin = Cookies.get("Admin");
    setIsAdmin(admin);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <div className="flex justify-between items-center py-7 px-7">
        <h1 className="text-2xl text-[#034A3D]">Doctor Dashboard</h1>
      </div>

      <main className="flex-1 p-6">
        {/* Doctor Details */}
        <div className="bg-white p-6 border rounded-lg shadow-lg flex flex-wrap justify-between gap-6">
         <div className="flex flex-col min-w-[200px]">
            <p className="text-[#333333] text-2xl font-semibold">
                {doctorsStatictics?.doctor?.name}
            </p>
            <p className="text-[#034A3D] text-lg">
                {doctorsStatictics?.doctor?.email}
            </p>
        </div>

           {/* Phone */}
        <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Phone: </strong>{doctorsStatictics?.doctor?.phone || 'N/A'}
        </div>
        <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Price: </strong>${doctorsStatictics?.doctor?.price || 'N/A'}
        </div>

         <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Status: </strong>{doctorsStatictics?.doctor?.status || 'N/A'}
        </div>

          <div>
             {(permissions?.doctor?.update || isAdmin) && (
            <Link
                href={`/edit-doctor/${doctorsStatictics?.doctor?._id}`}
                className="bg-[#034A3D] text-white py-2 px-4 rounded-lg hover:bg-[#026B56] transition-colors duration-200"
            >
                Edit Profile
            </Link>
             )}
        </div>
        </div>

        {/* 🔍 Search Section */}
        <div className="flex flex-wrap items-end gap-4 mt-6">
          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium">Start Date</label>
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              dateFormat="MM-dd-yyyy"
              placeholderText="MM-DD-YYYY"
              className="border px-3 py-2 rounded-md text-sm w-full"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium">End Date</label>
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              dateFormat="MM-dd-yyyy"
              placeholderText="MM-DD-YYYY"
              className="border px-3 py-2 rounded-md text-sm w-full"
            />
          </div>

          {/* Search */}
          <button
            onClick={() =>
              dispatch(
                fetchDoctorStatistics({
                  id,
                  params: {
                    start_date: formatDateForBackend(startDate),
                    end_date: formatDateForBackend(endDate),
                  },
                })
              )
            }
            className="bg-[#034A3D] text-white px-5 py-2 rounded-md"
          >
            Search
          </button>

          {/* Clear */}
          <button
            onClick={() => {
              setStartDate(null);
              setEndDate(null);
              dispatch(fetchDoctorStatistics({ id }));
            }}
            className="bg-gray-200 px-5 py-2 rounded-md"
          >
            Clear
          </button>
        </div>

        {/* 📊 Statistics */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-6">
          {/* Total Appointments Card */}
          <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img src="/img/Group 24.png" alt="" className="w-12 h-12" />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                Total Appointments
              </p>
              <p className="text-3xl text-[#034A3D]">
                {doctorsStatictics?.data?.totalAppointments || 0}
              </p>
            </div>
          </div>
          {/* Scheduled Appointments Card */}
          <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img
              src="/img/Scheduled Appointment (1).svg"
              alt=""
              className="w-12 h-12"
            />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                Scheduled Appointments
              </p>
              <p className="text-3xl text-[#EB7714]">
                {doctorsStatictics?.data?.statusSummary?.scheduled || 0}
              </p>
            </div>
          </div>

          {/* Pending Appointment Card */}
          <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img src="/img/Group 26.png" alt="" className="w-12 h-12" />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                Pending Appointments
              </p>
              <p className="text-3xl text-[#EB7714]">
                {doctorsStatictics?.data?.statusSummary?.pending || 0}
              </p>
            </div>
          </div>

          {/* Completed Appointments Card */}
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-6">
          <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img src="/img/Group 25.png" alt="" className="w-12 h-12" />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                Completed Appointments
              </p>
              <p className="text-3xl text-[#72C173]">
                {doctorsStatictics?.data?.statusSummary?.completed || 0}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img src="/img/cancelappoint.png" alt="" className="w-8 h-8" />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                Cancel Appointments
              </p>
              <p className="text-3xl text-[#034A3D]">
                {doctorsStatictics?.data?.statusSummary?.canceled || 0}
              </p>
            </div>
          </div>
               <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
            <img src="/img/Group 25.png" alt="" className="w-12 h-12" />
            <div className="space-y-2">
              <p className="text-[#333333] text-xl font-semibold">
                On Hold Appointments
              </p>
              <p className="text-3xl text-[#72C173]">
                {doctorsStatictics?.data?.statusSummary?.needadminapproval || 0}
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}



