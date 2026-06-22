"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/src/hooks/hooks";
import { fetchMedCardDetails } from "@/src/store/medcardSlice";

export default function UserInfo({ closeModal, setSelectedAppointment }: any) {
  const dispatch = useAppDispatch();
  const { medCardDetail }: any = useAppSelector(
    (state: any) => state.medCardDetail
  );

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Extract card details
  const cardInfo = useMemo(() => {
    const cards = medCardDetail?.data?.flatMap((doc: any) => doc.cards) || [];
    return cards.map((card: any) => ({
      cardName: card.cardName,
      cardDescription: card.cardDescription,
      timeSlot: card.cardTimeSlot,
      cardPrice: parseFloat(card.cardPrice).toFixed(2),
    }));
  }, [medCardDetail]);

  useEffect(() => {
    dispatch(fetchMedCardDetails());
  }, [dispatch]);

  const handleSave = () => {
    if (selectedIndex === null) {
      alert("Please select an appointment type before saving.");
      return;
    }
    setSelectedAppointment(cardInfo[selectedIndex]);
    closeModal();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6 relative">
        {/* Header */}
        <h1 className="text-center font-bold text-[#034A3D] text-2xl sm:text-3xl lg:text-4xl">
          Choose Your Appointment Type
        </h1>
        <p className="text-center mt-3 text-gray-700">
          Select the type of medical card appointment you need to continue
        </p>

        {/* Selection list */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-5 mt-6">
        {cardInfo.map((card: any, index: number) => (
          <CardItem
            key={index}
            card={card}
            selected={selectedIndex === index}
            onClick={() => setSelectedIndex(index)}
          />
        ))}
      </div>

      {/* Buttons */}
      <div className="flex justify-center gap-7 mt-8">
        <button
          className="border-2 border-dark text-black rounded px-5 py-2"
          onClick={closeModal}
        >
          Cancel
        </button>
        <button
          className="bg-[#7ED957] text-white rounded px-5 py-2"
          onClick={handleSave}
        >
          Save
        </button>
      </div>
      </div>
    </div>
  );
}
function CardItem({ card, selected, onClick }: any) {
  return (
    <div
      className={`w-full sm:w-auto mb-4 mt-6 cursor-pointer ${
        selected ? "scale-105" : ""
      }`}
      onClick={onClick}
    >
      <div
        className={`w-full sm:min-w-[300px] sm:max-w-sm border rounded-lg p-4 shadow-md bg-white transition-all duration-200 ${
          selected ? "border-[#034A3D] " : ""
        }`}
      >
        <h3 className="text-lg sm:text-xs md:text-xl">{card.cardName}</h3>

        <p className="text-[#034A3D] mt-2 text-sm sm:text-base font-medium">
          {card.cardDescription}
        </p>

       <div className={`mt-4 flex justify-between p-2 rounded-lg text-white  ${
  selected ? "bg-[#7ED957]" : "bg-black"
}`}>
  <span className="flex items-center space-x-1 text-xs sm:text-sm">
    <img src="img/fi_1827379.svg" alt="" className="w-4 h-4" />
    <span>{card.timeSlot}</span>
  </span>

  <span className="font-bold text-sm sm:text-base">${card.cardPrice}</span>
</div>

      </div>
    </div>
  );
}