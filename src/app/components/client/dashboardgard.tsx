"use client";
import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchAlluserAppoint } from "@/src/store/userAppointmentSlice";
import MedicalInfo from "@/src/app/medical-info/MedicalInfo";
import Cookies from "js-cookie";

export default function DashboardGuard({ children }: { children: React.ReactNode }) {
  const { user }: any = useAppSelector((state) => state.Userappointments);
  const dispatch = useAppDispatch();

  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Fetch user appointments on load
  useEffect(() => {
    const userData = localStorage.getItem("data");
    if (userData) {
      const parsed = JSON.parse(userData);
      if (parsed?._id) {
        dispatch(fetchAlluserAppoint(parsed._id));
      }
    }
  }, [dispatch]);

  // Read admin cookie
  useEffect(() => {
    const adminCookie = Cookies.get("Admin");
    setIsAdmin(Boolean(adminCookie));
  }, []);

  const appointments = user?.data || [];

  // Conditions
  const completed = appointments.some((item: any) => item.status === "completed");
  const intakeNull = appointments.find((item: any) => item.intake_form === null);

  // ==========================
  //   1️⃣ Admin always allowed
  // ==========================
  if (isAdmin) {
    return <>{children}</>;
  }

  // ======================================
  //   2️⃣ If appointment is completed → show children
  // ======================================
  if (completed) {
    return <>{children}</>;
  }

  // ======================================
  //   3️⃣ If intake_form is null → show MedicalInfo
  // ======================================
  if (intakeNull) {
    return <MedicalInfo appointmentId={intakeNull._id} />;
  }

  // ======================================
  //   4️⃣ Default → show children
  // ======================================
  return <>{children}</>;
}
