"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { format, parseISO } from "date-fns";
import { updateProfile, updatePassword,fetchUserProfile } from "../../service/config.service";
import { capitalizeFirstLetter } from "@/src/utils/capitalize";

export default function Profile() {
  const [userDetails, setUserDetails] = useState<any>(null);

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [updatedUserDetails, setUpdatedUserDetails] = useState<any>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);


  // Load user data from localStorage on mount
  useEffect(() => {
  const fetchUser = async () => {
    const stored = localStorage.getItem("data");
    const parsed = stored ? JSON.parse(stored) : null;

    if (!parsed?._id) return;

    const response = await fetchUserProfile(parsed._id);

    if (response.success) {
      setUserDetails(response.data);
      setUpdatedUserDetails(response.data);

      if (response?.data?.DOB) {
       // const date = parseDateOnly(response.data.DOB);
   
      }
    } else {
      toast.error(response.message || "Failed to fetch user profile");
    }
  };

  fetchUser();
}, []);

//     if (data) {
//       const profileData = JSON.parse(data);
//       setUserDetails(profileData);
//       setUpdatedUserDetails(profileData);

//     if (profileData.DOB) {
// const date = parseDateOnly(profileData.DOB);
// setFormattedDOB(format(date, "dd-MM-yyyy"));
// }
//     }
//   }, []);

  const handleEditClick = () => setIsEditing(true);

  const handleCancelEdit = () => {
    setIsEditing(false);
    setUpdatedUserDetails(userDetails);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUpdatedUserDetails((prev: any) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "DOB" && value) {
      // Update formatted DOB immediately when editing date
      const date = value;

    }
  };

  const handleSaveClick = async () => {
    try {
      setIsSaving(true);

      // Prepare payload with DOB converted to ISO string if exists
      const dobDate = updatedUserDetails.DOB
        ? updatedUserDetails.DOB
        : null;

      const payload = { ...updatedUserDetails, DOB: dobDate };

      const response = await updateProfile(payload, updatedUserDetails.email);

      if (response.success) {
        // Update states and localStorage with fresh data
        localStorage.setItem("data", JSON.stringify(response.data));
        setUserDetails(response.data);
        setUpdatedUserDetails(response.data);

        // Update formatted DOB for display outside edit mode
        if (response.data.DOB) {
          const date = new Date(response.data.DOB);
     

        }

        toast.success(response.message || "Profile updated successfully");
        //window.location.reload();
        setIsEditing(false);
      } else {
        toast.error(response.message || "Failed to update profile");
      }
    } catch (err) {
      toast.error("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Both password fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setIsUpdatingPassword(true);
      const response = await updatePassword(updatedUserDetails._id, newPassword);

      if (response.success) {
        toast.success("Password updated successfully.");
        // window.location.reload();
        setIsEditing(false);
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(response.message || "Failed to update password.");
      }
    } catch {
      toast.error("Something went wrong while updating password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <>
      <div className="flex items-center py-6 border-b border-[#D9D9D9] px-7 justify-between">
        <div>
          <h2 className="text-2xl text-[#034A3D]">My Profile</h2>
          <p className="text-sm text-[#333333]">
            <Link href="/" className="hover:underline text-[#034A3D]">
              Dashboard
            </Link>{" "}
            &gt; My Profile
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="px-4 py-2 border border-[#034A3D] text-[#034A3D] rounded font-medium flex items-center gap-2"
          >
            <img src="/img/fi_10337163.png" alt="edit" className="h-4" />
            Edit
          </button>
        )}
      </div>

      <main className="flex-1 p-6 pt-12 space-y-6 pb-12">
        {userDetails && (
          <>
            {/* Profile Overview */}
            <div className="bg-white border border-[#D9D9D9] p-6 rounded">
              <div className="md:flex items-center gap-6">
                <img
                  src="/img/Group 427321056.png"
                  alt="user"
                  className="h-20 md:h-25"
                />
                <div className="space-y-2">
                  <p className="text-[#333333] text-base lg:text-xl font-normal">
                    {capitalizeFirstLetter(userDetails.first_name)} {capitalizeFirstLetter(userDetails.last_name)}
                  </p>
                  <p className="text-[#828282] text-base md:text-xl">
                    {userDetails.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <div className="bg-white border border-[#D9D9D9] p-6 rounded ">
              <h2 className="text-[#333333] font-medium text-base md:text-xl mb-6">
                Personal Information
              </h2>

              <div className="flex flex-wrap gap-x-10 gap-y-6">
                {/* First Name */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">First Name</p>
                  {isEditing ? (
                    <input
                      name="first_name"
                      value={capitalizeFirstLetter(updatedUserDetails.first_name) || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">
                      {capitalizeFirstLetter(userDetails.first_name) || "-"}
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Last Name</p>
                  {isEditing ? (
                    <input
                      name="last_name"
                      value={capitalizeFirstLetter(updatedUserDetails.last_name) || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">
                      {capitalizeFirstLetter(userDetails.last_name) || "-"}
                    </p>
                  )}
                </div>

               {/* Date of Birth */}
{/* Date of Birth */}
<div className="min-w-[200px]">
  {isEditing ? (
    <div className="relative w-full border border-gray-300 mb-6 mt-6 rounded-md">

      {/* Text Input (MM-DD-YYYY) */}
      <input
        id="dobText"
        type="text"
        placeholder="MM-DD-YYYY"
        inputMode="numeric"
        maxLength={10}
        value={updatedUserDetails?.DOB || ""}
        onChange={(e) => {
          let v = e.target.value.replace(/\D/g, "");
          const currentYear = new Date().getFullYear();

          let mm = v.substring(0, 2);
          let dd = v.substring(2, 4);
          let yyyy = v.substring(4, 8);

          // Validate month
          if (mm.length === 2) {
            let m = parseInt(mm, 10);
            if (m < 1) m = 1;
            if (m > 12) m = 12;
            mm = String(m).padStart(2, "0");
          }

          // Validate year
          if (yyyy.length === 4) {
            let y = parseInt(yyyy, 10);
            if (y < 1920) y = 1920;
            if (y >= currentYear) y = currentYear;
            yyyy = String(y);
          }

          // Validate day
          if (dd.length === 2) {
            const m = mm.length === 2 ? parseInt(mm, 10) : 1;
            const y = yyyy.length === 4 ? parseInt(yyyy, 10) : 2000;
            let d = parseInt(dd, 10);
            const maxDays = new Date(y, m, 0).getDate();
            if (d < 1) d = 1;
            if (d > maxDays) d = maxDays;
            dd = String(d).padStart(2, "0");
          }

          let formatted = mm;
          if (v.length > 2) formatted += "-" + dd;
          if (v.length > 4) formatted += "-" + yyyy;

          // Save to state
          setUpdatedUserDetails((prev:any) => ({
            ...prev,
            DOB: formatted,
          }));
        }}
        className="z-10 w-full h-12 text-base pl-4 pr-12 pt-4 pb-2 rounded-md bg-white text-gray-900 focus:outline-none"
      />

      {/* Hidden Calendar Picker */}
      <input
        id="dobPicker"
        type="date"
        className="invisible absolute"
        min="1920-01-01"
        max={`${new Date().getFullYear()}-12-31`}
        onChange={(e) => {
          if (!e.target.value) return;

          const [year, month, day] = e.target.value.split("-");
          const formatted = `${month}-${day}-${year}`;

          // Save to state
          setUpdatedUserDetails((prev:any) => ({
            ...prev,
            DOB: formatted,
          }));
        }}
      />

      <label
        htmlFor="dobText"
        className="absolute left-3 top-[-10px] text-sm text-[#034A3D] bg-white px-1"
      >
        Date of Birth
      </label>

      {/* Calendar Icon */}
      <div
        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
        onClick={() => {
          (document.getElementById("dobPicker") as HTMLInputElement)?.showPicker();
        }}
      >
        <img src="/img/calender.svg" alt="Calendar" className="w-5 h-5" />
      </div>

    </div>
  ) : (
    <>
    <label
        htmlFor="dobText"
        className=" text-sm text-[#034A3D] bg-white px-1"
      >
        Date of Birth
      </label>
    <p className="text-[#000000DE]">{userDetails?.DOB || "-"}</p>
    </>
  )}
</div>


                {/* Email */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Email</p>
                  <input
                    type="email"
                    disabled
                    value={updatedUserDetails.email || ""}
                    className="w-full rounded "
                  />
                </div>

                {/* Phone Number */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Phone Number</p>
                  {isEditing ? (
                    <input
                      name="phone"
                      value={updatedUserDetails.phone || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">{userDetails.phone || "-"}</p>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end gap-4 mt-6">
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-400 text-gray-600 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveClick}
                    disabled={isSaving}
                    className="px-4 py-2 bg-[#034A3D] text-white rounded"
                  >
                    {isSaving ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </div>

            {/* Update Password Section */}
            {isEditing && (
              <div className="bg-white border border-[#D9D9D9] p-6 rounded mt-6">
                <h2 className="text-[#333333] font-medium text-base md:text-xl mb-4">
                  Update Password
                </h2>
                <div className="flex flex-wrap gap-x-10 gap-y-6">
                  <div className="min-w-[200px]">
                    <p className="text-sm text-[#00000099]">New Password</p>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  </div>
                  <div className="min-w-[200px]">
                    <p className="text-sm text-[#00000099]">Confirm Password</p>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-400 text-gray-600 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordUpdate}
                    disabled={isUpdatingPassword}
                    className="px-4 py-2 bg-[#034A3D] text-white rounded"
                  >
                    {isUpdatingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
