"use client";

import { useEffect, useState } from "react";
import { getStates } from '@/src/app/service/config.service';

export default function StateModel({ closeModal, setSelectedState }: any) {
  const [location, setLocation] = useState<any>(null);
  const [stateValue, setStateValue] = useState("");

  useEffect(() => {
    const fetchStates = async () => {
      const response = await getStates();
      setLocation(response.data[0].states);
    };
    fetchStates();
  }, []);

  const handleSave = () => {
    if (!stateValue) {
      alert("Please select a state before proceeding.");
      return;
    }
    setSelectedState(
      stateValue.charAt(0).toUpperCase() + stateValue.slice(1)
    );
    closeModal();
  };

  return (
    <div className="p-4 fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full">

        <h1 className="text-center font-bold text-[#034A3D] text-3xl">
          Select Your State
        </h1>

        <p className="text-center mt-3">
          Choose the state where you are applying for your medical card
        </p>

        <div className="flex justify-center mt-6">
          <select
            value={stateValue}
            onChange={(e) => setStateValue(e.target.value)}
            className="w-72 px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#034A3D]"
          >
            <option value="">Select a state</option>

            {location?.map((state: string, index: number) => (
              <option key={index} value={state}>
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center gap-5 mt-6">
          <button 
            onClick={closeModal}
            className="border px-5 py-2 rounded"
          >
            Cancel
          </button>

          <button 
            onClick={handleSave}
            className="bg-[#7ED957] text-white px-6 py-2 rounded"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}
