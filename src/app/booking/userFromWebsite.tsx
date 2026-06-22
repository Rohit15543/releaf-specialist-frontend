"use client";
import { useState } from "react";
import UserInfo from "../carddetail/page";
import StateModel from "../statemodel/page";

export default function UserFromWebsite() {
  const [stateModel, setStateModel] = useState(false);
  const [cardModel, setCardModel] = useState(false);

  const [selectedState, setSelectedState] = useState("Pennsylvania");

  const [selectedAppointment, setSelectedAppointment] = useState<any>({
    name: "Med Card Initial Certification",
    price: "75",
  });

  return (
    <div className="mx-auto w-[1200px]">

      {/* Appointment */}
      <div className="flex justify-between bg-gray-100 mt-10 p-3">
        <h1>
          <span className="block">Selected Appointment Type</span>
          <span className="font-bold text-xl text-[#034A3D]">
            {selectedAppointment.name} ${selectedAppointment.price}
          </span>
        </h1>

        <button
          className="rounded px-4 text-white bg-[#034A3D]"
          onClick={() => setCardModel(true)}
        >
          Change
        </button>
      </div>

      {/* State */}
      <div className="flex justify-between bg-gray-100 mt-3 p-3">
        <h1>
          <span className="block">Selected State</span>
          <span className="font-bold text-xl text-[#034A3D]">
            {selectedState}
          </span>
        </h1>

        <button
          className="rounded px-4 text-white bg-[#034A3D]"
          onClick={() => setStateModel(true)}
        >
          Change
        </button>
      </div>


    <div className=" ">
        <h4 className="text-center mt-4 text-5xl font-medium text-[#034A3D]">Choose Your Appointment Time</h4>
        <p className="text-center mt-2 text-xl">Pick the date and time that works best for you.</p>
        <h4 className="text-center mt-2 text-red-400 text-md font-medium" >Note: All appointment times are shown in EST(Eastern Standard Time).</h4>
    </div>




      {/* Appointment Modal */}
      {cardModel && (
        <UserInfo
          closeModal={() => setCardModel(false)}
          setSelectedAppointment={setSelectedAppointment}
        />
      )}

      {/* State Modal */}
      {stateModel && (
        <StateModel
          closeModal={() => setStateModel(false)}
          setSelectedState={setSelectedState}
        />
      )}
    </div>
  );
}
