"use client";

import { useState } from "react";
import { toast } from "react-toastify";
interface ThankuFormPopupProps {
  onSuccess: () => void;  // 👈 correct typing
  
}
export default function ThankuFormPopup({ onSuccess }: ThankuFormPopupProps) {
 
  const handleSubmit =()=>{
    
    onSuccess();
  }
  return (
    <div className="modal-backdrop fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 px-4 custom-style-mode"
    >
      <div className="modal p-5">
        <div className="flex justify-center">
        <img src="/img/Vector (2).png" alt=""   className="h-20 w-20" / >
        </div>
        <div className="card-input-wrapper text-center  mt-2">
        <h2 className="text-xl font-bold text-[#034A3D]">Your Payment Is Successful — Complete Intake Form to Confirm Your Appointment</h2>
        <p className="text-md">Your appointment is almost confirmed. To finalize it, please fill out the intake form, which will only take about 2-3 minutes.</p>
         <p className="text-md">Once the intake form is submitted, your appointment will be fully scheduled.</p> 
       <button  onClick={handleSubmit} className="bg-[#7ED957] mt-5 text-[#034A3D] font-medium rounded px-4 py-2">Complete Intake Form</button>
        </div>
         

        <style jsx>{`
          .modal-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
          }
          .modal {
            background: white;
            padding: 30px;
            border-radius: 10px;
            max-width: 460px;
            width: 100%;
            position: relative;
          }
          .input {
            display: block;
            width: 100%;
            padding: 12px;
            margin: 10px 0;
            font-size: 16px;
          }
          .card-input-wrapper {
            position: relative;
          }
          .card-type-badge {
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            padding: 5px 10px;
            color: white;
            font-weight: bold;
            border-radius: 5px;
            font-size: 12px;
          }
          .btn {
            width: 100%;
            padding: 12px;
            color: white;
            border: none;
            cursor: pointer;
            margin-bottom: 10px;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .btn:hover {
            background-color: #218838;
          }
          .btn-close {
            width: 100%;
            padding: 12px;
            background: #e53e3e;
            color: white;
            border: none;
            cursor: pointer;
          }
          .spinner {
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top: 3px solid white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}
