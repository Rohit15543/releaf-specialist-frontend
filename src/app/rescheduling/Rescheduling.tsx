"use client";

import { useEffect, useState } from "react";
import { format, addDays, startOfMonth, isSameDay } from "date-fns";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

import {
  getStates,
 ReschedulingBooking,
  GetAppointmentDetails,
  AllDoctorsSlots,
} from "@/src/app/service/config.service";

import ButtonLoader from "@/src/app/components/ButtonLoader";

export default function Rescheduling({ appointmentId }: any) {
  const router = useRouter();

  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [availableSlot, setAvailableSlot] = useState<any[]>([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [indexd, setIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [paraseData,setParseData] =useState<any>(null);
  const [allData,setAllData]=useState<any>(null);

  /** WEEK PAGINATION */
  const [weekOffset, setWeekOffset] = useState(0);
  const today = new Date();

  /** ---------------- SLOT MASTER LIST ---------------- */
  const ALL_SLOTS = [
    "08:00 AM - 08:15 AM",
    "08:15 AM - 08:30 AM",
    "08:30 AM - 08:45 AM",
    "08:45 AM - 09:00 AM",
    "09:00 AM - 09:15 AM",
    "09:15 AM - 09:30 AM",
    "09:30 AM - 09:45 AM",
    "09:45 AM - 10:00 AM",
    "10:00 AM - 10:15 AM",
    "10:15 AM - 10:30 AM",
    "10:30 AM - 10:45 AM",
    "10:45 AM - 11:00 AM",
    "11:00 AM - 11:15 AM",
    "11:15 AM - 11:30 AM",
    "11:30 AM - 11:45 AM",
    "11:45 AM - 12:00 PM",
    "12:00 PM - 12:15 PM",
    "12:15 PM - 12:30 PM",
    "12:30 PM - 12:45 PM",
    "12:45 PM - 01:00 PM",
    "01:00 PM - 01:15 PM",
    "01:15 PM - 01:30 PM",
    "01:30 PM - 01:45 PM",
    "01:45 PM - 02:00 PM",
    "02:00 PM - 02:15 PM",
    "02:15 PM - 02:30 PM",
    "02:30 PM - 02:45 PM",
    "02:45 PM - 03:00 PM",
    "03:00 PM - 03:15 PM",
    "03:15 PM - 03:30 PM",
    "03:30 PM - 03:45 PM",
    "03:45 PM - 04:00 PM",
    "04:00 PM - 04:15 PM",
    "04:15 PM - 04:30 PM",
    "04:30 PM - 04:45 PM",
    "04:45 PM - 05:00 PM",
    "05:00 PM - 05:15 PM",
    "05:15 PM - 05:30 PM",
    "05:30 PM - 05:45 PM",
    "05:45 PM - 06:00 PM",
    "06:00 PM - 06:15 PM",
    "06:15 PM - 06:30 PM",
    "06:30 PM - 06:45 PM",
    "06:45 PM - 07:00 PM",
    "07:00 PM - 07:15 PM",
    "07:15 PM - 07:30 PM",
    "07:30 PM - 07:45 PM",
    "07:45 PM - 08:00 PM",
  ];

  /** ---------------- TIME FILTER (30 MIN RULE) ---------------- */
  const getSlotsForDate = (date: Date) => {
    const now = new Date();
    const buffer = 30 * 60 * 1000;

    if (!isSameDay(date, now)) return ALL_SLOTS;

    return ALL_SLOTS.filter((slot) => {
      const start = slot.split("-")[0].trim();
      const [time, meridian] = start.split(" ");
      let [h, m] = time.split(":").map(Number);

      if (meridian === "PM" && h !== 12) h += 12;
      if (meridian === "AM" && h === 12) h = 0;

      const slotTime = new Date(date);
      slotTime.setHours(h, m, 0, 0);

      return slotTime.getTime() - now.getTime() >= buffer;
    });
  };

  /** ---------------- FETCH APPOINTMENT ---------------- */
  useEffect(() => {
    const fetchDetails = async () => {
      const res = await GetAppointmentDetails(appointmentId);
      if (res.success) {
        const parsed = JSON.parse(res.message.appointment);
        console.log("reschduling data for all ",res.message.data[0]);
        setAllData(res.message.data[0]);
        setParseData(parsed);
        setSelectedState(parsed.state);
      }
    };
    fetchDetails();
  }, []);

  /** ---------------- FETCH SLOTS ---------------- */
  const fetchSlots = async (date: Date) => {
    const formatted = format(date, "dd-MM-yyyy");
    try {
      const res = await AllDoctorsSlots({
        date: formatted,
        state: selectedState,
      });
      setAvailableSlot(res.data || []);
    } catch {
      toast.error("Failed to load slots");
    }
  };

  useEffect(() => {
    if (selectedDate && selectedState) {
      setAvailableSlot([]);
      setSelectedTimeSlot(null);
      fetchSlots(selectedDate);
    }
  }, [selectedDate, selectedState]);

  /** ---------------- WEEK LOGIC ---------------- */
  const baseDate =
    startOfMonth(selectedMonth) > today ? startOfMonth(selectedMonth) : today;

  const visibleDays = Array.from({ length: 7 }, (_, i) =>
    addDays(baseDate, weekOffset + i)
  );

  const handlePrevWeek = () => {
    setWeekOffset((prev) => Math.max(prev - 7, 0));
    setSelectedDate(null);
  };

  const handleNextWeek = () => {
    setWeekOffset((prev) => prev + 7);
    setSelectedDate(null);
  };

  /** ---------------- SUBMIT ---------------- */
const handleSubmit = async () => {
  if (!selectedDate || !selectedTimeSlot || !selectedState) {
    toast.error("Select state, date & time");
    return;
  }

  setLoading(true);
  const slotStart = selectedTimeSlot.split("-")[0].trim();

 const bookingDetails: any = {
    time: slotStart,
    date: format(selectedDate, "dd-MM-yyyy"),
    cardName: paraseData.cardName,
    cardDescription: paraseData.cardDescription,
    cardPrize: paraseData.cardPrize,
    state: selectedState,
  };


   const h = {
        email: allData.email,
        user_id: allData.user_id,
         state: selectedState,
         settleAmount:paraseData.cardPrize,
        appointment: JSON.stringify(bookingDetails),
        discountcouponId :allData.discountcouponId || null,
         isAdmin: allData.isAdmin,
         appointmentId:appointmentId,
      };
        

  // const payload = {
  //   appointmentId: appointmentId,
  //   appointment: JSON.stringify({
  //     date: format(selectedDate, "dd-MM-yyyy"),
  //     time: slotStart
  //   }),
  //   state: selectedState.toLowerCase()
  // };

  try {
    const res = await ReschedulingBooking(h);

    if (res.success) {
      // toast.success("Appointment rescheduled successfully");
      console.log(res.doctorAppointment)
      window.location.reload();



    } else {
      toast.error(res.message || "Failed to reschedule appointment");
    }
  } catch (error: any) {
    toast.error(error.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
};

  /** ---------------- UI ---------------- */
  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded-xl">
      <div className="flex justify-center mb-6">
          <img src="/img/Group 9.png" alt="Logo" className="h-auto max-h-20" />
        </div>
      <h2 className="text-2xl font-semibold text-center mb-6 text-[#034A3D]">
        Change Appointment Date & Time
      </h2>
      <div className="relative w-64">
        <label
          className="absolute -top-2 left-3 bg-white text-black text-xs px-1 mb-5"
          style={{ zIndex: "999" }}
        >
          Select Month
        </label>
        {/* MONTH PICKER */}
        <DatePicker
          selected={selectedMonth}
          onChange={(date: any) => {
            setSelectedMonth(date);
            setWeekOffset(0);
            setSelectedDate(null);
          }}
          dateFormat="MMMM yyyy"
          showMonthYearPicker
          minDate={today}
          className="w-full py-2 pl-3 pr-12 border rounded-md bg-white text-black border-gray-300 focus:outline-none cursor-pointer"
        />
        <img
          src="/img/calender.svg"
          alt=""
          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
        />
      </div>

      {/* WEEK NAVIGATION */}
      <div className="flex justify-end gap-2 mb-4">
        <button
          onClick={handlePrevWeek}
          disabled={weekOffset === 0}
          className="border px-3 py-1 rounded disabled:opacity-40"
        >
          <img
            src="/img/leftarrow.png"
            alt="Previous Week"
            style={{ width: "25px", height: "25px" }}
          />
        </button>
        <button onClick={handleNextWeek} className="border px-3 py-1 rounded">
          <img
            src="/img/rightarrow.png"
            alt="Next Week"
            style={{ width: "25px", height: "25px" }}
          />
        </button>
      </div>

      {/* DAYS */}
      <div className="grid grid-cols-4 md:grid-cols-7 lg:grid-cols-7 gap-2 text-center mb-4 min-h-[0] min-w-[300px]">
        {visibleDays.map((date, i) => (
          <div
            key={i}
            onClick={() => setSelectedDate(date)}
            className={`border rounded cursor-pointer w-full h-[100px]  p-2 transition-al
              ${
                isSameDay(date, selectedDate as Date)
                  ? "border-2 border-[#034A3D]"
                  : "border-gray-300"
              }
            `}
          >
            <p className="text-sm">{format(date, "EEE")}</p>
            <p className="font-bold">{format(date, "dd")}</p>
          </div>
        ))}
      </div>

      {/* TIME SLOTS */}
      {selectedDate && (
        <>
          {getSlotsForDate(selectedDate).some((slot) => {
            const start = slot.split("-")[0].trim();
            return availableSlot.some((s) => s.time === start && !s.booked);
          }) ? (
            <div className="flex justify-start items-center gap-2 mb-2">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-[#72C173]"></span>
              <p className="text-green-600 text-sm">
                Available Slots{" "}
                {
                  getSlotsForDate(selectedDate).filter((slot) => {
                    const start = slot.split("-")[0].trim();
                    return availableSlot.some(
                      (s) => s.time === start && !s.booked
                    );
                  }).length
                }
              </p>
            </div>
          ) : (
            <div className="flex justify-start items-center gap-2 mb-2">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-[#ff0000]"></span>
              <p className="text-red-600 text-sm">No Slots Available</p>
            </div>
          )}

          <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-6 w-full">
            {getSlotsForDate(selectedDate).map((slot, i) => {
              const start = slot.split("-")[0].trim();
              const isAvailable = availableSlot.some(
                (s) => s.time === start && !s.booked
              );
              if (!isAvailable) return null; // skip unavailable slots

              return (
                <button
                  key={i}
                  onClick={() => {
                    setSelectedTimeSlot(slot);
                    setIndex(i);
                  }}
                  className={`border p-2 rounded text-sm w-full
              ${indexd === i ? "border-[#034A3D] bg-gray-100" : ""}
            `}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.back()}
          className="border px-4 py-2 rounded"
        >
          Cancel
        </button>
        <ButtonLoader
          loading={loading}
          disabled={!selectedDate || !selectedTimeSlot}
          onClick={handleSubmit}
          className="bg-[#034A3D] text-white px-4 py-2 rounded"
        >
          Submit
        </ButtonLoader>
      </div>
    </div>
  );
}
