'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchAlluserAppoint } from "@/src/store/userAppointmentSlice";
import Aside from '@/src/app/components/client/aside';
import Header from '@/src/app/components/client/header';
import MedicalInfo from '../medical-info/MedicalInfo';
import { formatToUS } from '@/src/utils/dateHelpers';
import { useRouter } from 'next/navigation';
import { CancelAppointment, uploadDocument,addStateDate,appointmentData, getBookedDate } from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import ButtonLoader from '../components/ButtonLoader';
import Rescheduling from '../rescheduling/Rescheduling';
export default function UserDashboard() {
  const { user }: any = useAppSelector((state) => state.Userappointments);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [userId, setUserId] = useState<any | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [showBookedButton, setShowBookedButton] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [reason, setReason] = useState('');
  const [openModel,setOpenModel]=useState<any>(null);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
   const [bookedDate, setBookedDate] = useState<any>(null);
  const [image, setImage] = useState<any>(null);
  const [previewImg, setPreviewImg] = useState("");
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    user_name: "",
  });
  const [loading,setLoading]=useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

useEffect(() => {
  if (userId) {
    const storedData = localStorage.getItem("data");

    if (storedData) {
      const parsed = JSON.parse(storedData);

      const userCreateDate = bookedDate;
      const createdDate = new Date(userCreateDate);

      const expiryDate = new Date(createdDate);
      expiryDate.setMonth(expiryDate.getMonth() + 8);

      const now = new Date();

      // ✅ CHECK CONDITION
      if (now >= expiryDate) {
        setShowBookedButton(true);
      } else {
        setShowBookedButton(false);
      }

      setUserId(parsed._id);
      setUserName(parsed.name);
    }
  }
}, []);
 useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getBookedDate(userId);
        setBookedDate(res.bookedDate);
      } catch (err) {
        console.error(err);
      }
    };

    if (userId) fetchData();
  }, [userId]);

useEffect(() => {
  if (userId) {
    dispatch(fetchAlluserAppoint(userId));
  }



  
}, [userId, dispatch]);


  // Handle click outside for dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      const isInsideDropdown = target.closest('.dropdown-toggle') || target.closest('.dropdown-menu');
      if (!isInsideDropdown) setOpenDropdownId(null);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleDropdown = (index: number) => {
    setOpenDropdownId(prev => (prev === index ? null : index));
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const pendingIntake = user?.data?.find((val: any) => val.intake_form === null);
 const statusIsCompleted =user?.data?.find((val: any) => val.status === 'completed');
 const latestAppointment = user?.data
  ?.slice()
  .sort(
    (a: any, b: any) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0] || null;
  const completedCount = user?.data?.filter((val: any) => val.status === 'completed').length || 0;
  const pendingCount = user?.data?.filter((val: any) => val.status === 'pending' || val.status === 'scheduled').length || 0;
  const appointmet_id=user?.data?._id
  // Cancel appointment
  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      appointment_id: formData.appointment_id,
      user_id: formData.user_id,
      canceledBy: formData.user_name,
      reason,
    };
    const response = await CancelAppointment(payload);
    if (response.success) {
      toast.success("Appointment canceled successfully");
                const storedData = localStorage.getItem("data");
        if (storedData) {
          const parsed = JSON.parse(storedData);

          parsed.bookeddate = null; // ✅ remove booked date

          localStorage.setItem("data", JSON.stringify(parsed));
        }
         window.location.reload();
      dispatch(fetchAlluserAppoint(userId));
       setLoading(false);
    } else {
      toast.error(response.message);
      setLoading(false);
    }
    setShowCancelModal(false);
    setFormData({ appointment_id: "", user_id: "", user_name: "" });
  };

  // Upload document
  const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 512000) {
      toast.error("Image size must be less than 500KB.");
      return;
    }

    setImage(file);
    setPreviewImg(URL.createObjectURL(file));
  };

  const handleDocumentsumbit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      toast.error("Please select a document to upload.");
      return;
    }

    const body = new FormData();
    body.append('id', formData.appointment_id);
    body.append('file', image);

    try {
      const result = await uploadDocument(body);
      if (result.success) {
        toast.success("Document uploaded successfully!");
        dispatch(fetchAlluserAppoint(userId));
        setShowAddDocumentModal(false);
      } else {
        toast.error("Upload failed: " + result.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong while uploading.");
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({ left: direction === "left" ? -scrollAmount : scrollAmount, behavior: "smooth" });
  };
  // if(pendingIntake?._id.toString()){

  // }




//   const checkSlotsForAllStatuses = async () => {
//     // 🔹 Find ANY appointment with slot data
//     const activeAppointment = user.data.find(
//       (val: any) => val.appointment?.length
//     );
//     const doctorINfo =user.data;
//     console.log("doctorInfo",doctorINfo);

//     if (!activeAppointment) {
//       setOpenModel("not");
//       return;
//     }

//     const appointmentDetails = JSON.parse(activeAppointment.appointment[0]);
//  const state =
//   typeof appointmentDetails?.state === "string"
//     ? appointmentDetails.state.toLowerCase()
//     : "";
    
 

//        console.log("appointment state is here", state);


      
//         activeAppointment.status === "pending" &&
       
//         setOpenModel("booked");
//         console.log()
      
//         setOpenModel("not_booked");
     
    
//   };

  // checkSlotsForAllStatuses();


useEffect(() => {
  if (!latestAppointment?._id) return;

  const handleAppointment = async () => {
    try {
      const appointment = await appointmentData(
        latestAppointment._id.toString()
      );

      console.log("appointment data123", appointment);

      if (!appointment?.success) return;

      // ✅ CORRECT CHECK
      if (appointment.data?.doctor) {
        // doctor exists → slot already booked
        setOpenModel("not_booked");
      } else {
        // doctor is null → slot available
        setOpenModel("booked");
      }
    } catch (error) {
      console.error("Error fetching appointment:", error);
    }
  };

  handleAppointment();
}, [latestAppointment?._id]);



// }, [user?.data]);


  const activeAppointment =
    user?.data?.find((val: any) => val.appointment && val.appointment.length > 0) || null;

if (
  openModel == "booked" 
) {
  toast.error("slot already booked by someone");
  // toast.error()
  return <Rescheduling appointmentId={activeAppointment._id} />;
}



  return (
    <div>
      {/* Show MedicalInfo if intake pending */}
      {(pendingIntake && !statusIsCompleted)   ? (
        <MedicalInfo
          appointmentId={pendingIntake._id.toString()}
          onComplete={() => {
           
            router.push('/');
          }}
        />
      ) : (
        <>
         <div className="  " >
          {/* Sidebar + header */}
         {width > 768 ?(
  <>
  
                <Aside isOpen={isSidebarOpen} />
                    <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>

            <Header toggleSidebar={toggleSidebar} />

            <div className="flex justify-between items-center py-5 border-b border-[#D9D9D9] px-4 sm:px-7">
              <h1 className="text-xl sm:text-2xl text-[#034A3D]">Dashboard</h1>
             {showBookedButton && (
              <Link
                href="/booking"
                className="bg-[#034A3D] text-white text-sm sm:text-base px-4 py-1.5 sm:px-10 sm:py-2 rounded transition"
              >
                Booking Now
              </Link>
              )}
            </div>

            <main className="flex-1 p-6 pt-12 space-y-6 pb-12">
              {/* Appointment summary cards */}
              <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 mt-6">
                <SummaryCard imgSrc="img/Group 24.png" title="Total Appointment" value={user?.data.length || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/Scheduled Appointment (1).svg" title="Scheduled Appointment" value={user?.statusSummary?.scheduled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/need approval.svg" title="Approval Appointment" value={user?.statusSummary?.['need admin approval'] || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/rescheduled (2).svg" title="Rescheduled Appointment" value={user?.statusSummary?.rescheduled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/cancle.svg" title="Canceled Appointments" value={user?.statusSummary?.canceled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/Completed Appointment (2).svg" title="Completed Appointment" value={user?.statusSummary?.completed || 0} color="#72C173" />
                <SummaryCard imgSrc="/img/Pending Appointment.svg" title="Pending Appointment" value={user?.statusSummary?.pending || 0} color="#EB7714" />
                <SummaryCard imgSrc="/img/hold.svg" title="On Hold Appointment" value={user?.statusSummary?.['on hold'] || 0} color="#EB7714" />
              </div>

              {/* Recent appointments table */}
              <div className="flex justify-between py-6">
                <h6 className="text-2xl text-black">Recent Appointments</h6>
                <Link href="/my-appointments" className="underline text-sm font-medium text-[#034A3D]">
                  View All Appointments
                </Link>
              </div>

              <AppointmentsTable
                user={user}
                userId={userId}
                userName={userName}
                openDropdownId={openDropdownId}
                toggleDropdown={toggleDropdown}
                setFormData={setFormData}
                setShowCancelModal={setShowCancelModal}
                setShowAddDocumentModal={setShowAddDocumentModal}
                router={router}
              />

              {/* Cancel Modal */}
              {showCancelModal && (
                <CancelModal
                  reason={reason}
                  setReason={setReason}
                  formData={formData}
                  handleCancel={handleCancel}
                  setShowCancelModal={setShowCancelModal}
                />
              )}

              {/* Add Document Modal */}
              {showAddDocumentModal && (
                <AddDocumentModal
                  formData={formData}
                  handleDocumentsumbit={handleDocumentsumbit}
                  handleChangeImage={handleChangeImage}
                  previewImg={previewImg}
                  setShowAddDocumentModal={setShowAddDocumentModal}
                />
              )}
            </main>
          </div>

</>
         ):(
          <>
          <Header toggleSidebar={toggleSidebar} />
               <div className="flex justify-between items-center py-5 border-b border-[#D9D9D9] px-4 sm:px-7">
  <h1 className="text-base md:text-xl text-[#034A3D]">Dashboard</h1>
  <Link
  href="/booking"
  className="
    bg-[#034A3D] text-white 
    text-xs sm:text-sm 
    px-3 py-2 sm:px-7 sm:py-3 
    rounded transition
  "
>
  Booking Now
</Link>

</div>
  <main className="flex-1 p-6 pt-12 space-y-6 pb-12">
              {/* Appointment summary cards */}
              <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 mt-6">
                <SummaryCard imgSrc="img/Group 24.png" title="Total Appointment" value={user?.data.length || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/Scheduled Appointment (1).svg" title="Scheduled Appointment" value={user?.statusSummary?.scheduled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/need approval.svg" title="Approval Appointment" value={user?.statusSummary?.['need admin approval'] || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/rescheduled (2).svg" title="Rescheduled Appointment" value={user?.statusSummary?.rescheduled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/cancle.svg" title="Canceled Appointments" value={user?.statusSummary?.canceled || 0} color="#034A3D" />
                <SummaryCard imgSrc="/img/Completed Appointment (2).svg" title="Completed Appointment" value={user?.statusSummary?.completed || 0} color="#72C173" />
                <SummaryCard imgSrc="/img/Pending Appointment.svg" title="Pending Appointment" value={user?.statusSummary?.pending || 0} color="#EB7714" />
                <SummaryCard imgSrc="/img/hold.svg" title="On Hold Appointment" value={user?.statusSummary?.['on hold'] || 0} color="#EB7714" />
              </div>

              {/* Recent appointments table */}
              <div className="flex justify-between py-6">
                <h6 className="text-2xl text-black">Recent Appointments</h6>
                <Link href="/my-appointments" className="underline text-sm font-medium text-[#034A3D]">
                  View All Appointments
                </Link>
              </div>

              <AppointmentsTable
                user={user}
                userId={userId}
                userName={userName}
                openDropdownId={openDropdownId}
                toggleDropdown={toggleDropdown}
                setFormData={setFormData}
                setShowCancelModal={setShowCancelModal}
                setShowAddDocumentModal={setShowAddDocumentModal}
                router={router}
              />

              {/* Cancel Modal */}
              {showCancelModal && (
                <CancelModal
                  reason={reason}
                  setReason={setReason}
                  formData={formData}
                  handleCancel={handleCancel}
                  setShowCancelModal={setShowCancelModal}
                />
              )}

              {/* Add Document Modal */}
              {showAddDocumentModal && (
                <AddDocumentModal
                  formData={formData}
                  handleDocumentsumbit={handleDocumentsumbit}
                  handleChangeImage={handleChangeImage}
                  previewImg={previewImg}
                  setShowAddDocumentModal={setShowAddDocumentModal}
                />
              )}
            </main>


          </>
         )}



          </div>
        </>
      )}
    </div>
  );
}

// ========================
// Helper Components
// ========================

function SummaryCard({ imgSrc, title, value, color }: any) {
  return (
    <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5 w-auto">
      <img src={imgSrc} alt={title} />
      <div className="space-y-2">
        <p className="text-[#333333] text-xl">{title}</p>
        <p className="text-xl" style={{ color }}>{value}</p>
      </div>
    </div>
  );
}

// Appointments Table
function AppointmentsTable({
  user,
  userId,
  userName,
  openDropdownId,
  toggleDropdown,
  setFormData,
  setShowCancelModal,
  setShowAddDocumentModal,
  router,
}: any) {
  const formatStatus = (status: string) => {
    if (!status) return '';
    if (status === 'need admin approval') return 'Waiting For Approval';
    return status.split(" ").map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
  };

  return (
    <div className="bg-white rounded border border-[#E0E0E0] reponsive-table overflow-x-auto overflow-y-hidden w-full">
      <table className="w-full border-collapse border min-w-[1000px]">
        <thead className="border">
          <tr className="bg-[#F8F8F8]">
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Date</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">State</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service Price</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
            <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {user?.data?.length > 0 ? (
            user.data.map((val: any, index: number) => {
           const appointments = val.appointment?.length
  ? JSON.parse(val.appointment[0])
  : null;

              return (
                <tr className="border-b" key={index}>
                  <td className="p-3 hover:underline cursor-pointer text-dark hover:text-[#034A3D]" onClick={() => router.push(`/my-appointments/${val?._id}`)}>
                    {(index + 1) < 10 ? `0${index + 1}` : index + 1}
                  </td>
                  <td className="p-3 cursor-pointer text-dark hover:text-[#034A3D]  text-[#034A3D]" onClick={() => router.push(`/my-appointments/${val?._id}`)}>
                    {appointments?.cardName}
                     {val.status !== "completed" && (
                      <>

                     {val.addtional_document_status == "requested"? (<>
                            <p className="text-yellow-600">
                              Note: Additional Document Pending
                            </p>
                             
                            </>)
                          :(
                            <>
                            <p className={
                              (val.intake_form === null || val.file_name === null)  ? 'text-yellow-600' : ''
                            }>
                              {
                                val.intake_form === null && val.file_name === null
                                  ? 'Note: Intake Pending'
                                  : val.intake_form === null
                                    ? 'Note: Intake Pending'
                                    : val.file_name === null
                                      ? 'Note: Document Pending'
                                      : ''
                              }
                            </p>
                            </>
                          )  
                          }
                          </>)}
                  </td>
                  <td className="p-3">{formatToUS(appointments?.date)} {appointments?.time}</td>
                  <td className="p-3">{appointments?.state?.charAt(0).toUpperCase() + appointments?.state?.slice(1)}</td>
                  <td className="p-3">{appointments?.cardPrize}</td>
                  <td className="p-3 text-sm font-medium">
                    <span className={`text-xs px-4 py-1 rounded ${getStatusClass(val.status)}`}>
                      {formatStatus(val.status)}
                    </span>
                  </td>
                  <td className="p-3">
                    <button onClick={() => toggleDropdown(index)} className="dropdown-toggle text-[#000000] text-2xl focus:outline-none"><span className="font-bold">&#x22EE;</span></button>
                    {openDropdownId === index && (
                      <div className="dropdown-menu absolute right-0 mt-2 w-[160px] bg-white border border-gray-200 rounded shadow z-10">
                        <Link href={`/my-appointments/${val._id}`} className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]">View</Link>
                        {val.status !== 'canceled' && val.status !== 'completed' && (
                          <>
                            {/* {val.file_name == null && (
                              <button
                                onClick={() => { setFormData({ appointment_id: val._id, user_id: userId, user_name: userName }); setShowAddDocumentModal(true); }}
                                className="px-4 py-1 text-sm text-dark hover:text-[#034A3D] w-full text-left whitespace-nowrap overflow-hidden text-ellipsis"
                              >
                                Add Document
                              </button>
                            )} */}
                            {/* {val.additional_document_status == "requested" &&(
                      <>
                      <Link href={`upload-document/${val._id}`} className="px-4 py-1 text-sm cursor-pointer hover:text-[#034A3D] w-full text-left whitespace-nowrap overflow-hidden text-ellipsis">
                      
                      Additional Document
                      </Link>
                      </>
                    )} */}
                            <button
                              onClick={() => { setFormData({ appointment_id: val._id, user_id: userId, user_name: userName }); setShowCancelModal(true); }}
                              className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]  w-full text-left"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7} className="text-center p-4 text-gray-500">No appointments found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// Helpers
function getStatusClass(status: string) {
  switch (status) {
    case 'completed': return 'bg-blue-100 text-blue-600';
    case 'scheduled': return 'bg-green-100 text-green-600';
    case 'pending': return 'bg-yellow-100 text-yellow-600';
    case 'need admin approval':
    case 'canceled': return 'bg-red-100 text-red-600';
    case 'rescheduled': return 'border-green-600 border-2 text-green-600';
    case 'on hold': return 'bg-purple-100 text-purple-600';
    default: return '';
  }
}

// Cancel Modal
function CancelModal({ reason, setReason, formData,loading, handleCancel, setShowCancelModal }: any) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Cancel Appointment</h2>
        <form onSubmit={handleCancel}>
          <textarea
            className="w-full border rounded p-2 mb-4"
            placeholder="Reason for cancellation"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          <div className="flex justify-end space-x-2">
            <button onClick={() => setShowCancelModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded">Close</button>
            <ButtonLoader type="submit" loading={loading}>
                                Confirm
                              </ButtonLoader>
          </div>
        </form>
      </div>
    </div>
  );
}

// Add Document Modal
function AddDocumentModal({ formData, handleDocumentsumbit, handleChangeImage, previewImg, setShowAddDocumentModal }: any) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Add Document</h2>
        <form onSubmit={handleDocumentsumbit}>
          <div className="mt-6 bg-white border-2 border-dashed border-[#E0E0E0] rounded-md  p-6 flex flex-col items-center justify-center">
            {previewImg ? (
              <img src={previewImg} alt="preview" className="max-h-32 mb-4" />
            ) : (
              <p className="text-gray-500 mb-2">Drag & drop or click to select a document</p>
            )}
            <input type="file" className="w-full" onChange={handleChangeImage} accept="image/*" />
          </div>
          <div className="flex justify-end mt-4 space-x-2">
            <button onClick={() => setShowAddDocumentModal(false)} type="button" className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded">Close</button>
            <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">Upload</button>
          </div>
        </form>
      </div>
    </div>
  );
}
