"use client";

import { useState,useEffect } from "react";
import { toast } from "react-toastify";
// import { environment } from "../../environment/environment";
import { environment } from "@/src/config";
import { addStateDate } from "../../service/config.service";
interface CheckoutFormState {
  cardNumber: string;
  expiry: string; // MM/YY
  cvv: string;
  amount: number;
  cardType?: string;
  
}

interface PaymentFormPopupProps {
  amount: number;
  onClose: () => void;
  title: any;
  email: any;
  phone: any;
  first_name:any;
  last_name:any;
  state:any;
  date:any;
  time:any;
  onSuccess?: (transactionId: string) => void;
}

// --- Card type detection ---
const detectCardType = (number: string) => {
  const cleaned = number.replace(/\D/g, "");
  if (/^4[0-9]{0,}$/.test(cleaned)) return "Visa";
  if (/^5[1-5][0-9]{0,}$/.test(cleaned)) return "MasterCard";
  if (/^3[47][0-9]{0,}$/.test(cleaned)) return "American Express";
  if (/^6(?:011|5[0-9]{2})[0-9]{0,}$/.test(cleaned)) return "Discover";
  return "";
};

// --- Card type colors ---
const cardColors: { [key: string]: string } = {
  Visa: "#1a1f71",
  MasterCard: "#eb001b",
  "American Express": "#2e77bc",
  Discover: "#ff6000",
};

// --- Validation ---
const isValidCardNumber = (number: string) => {
  const cleaned = number.replace(/\D/g, "");
  let sum = 0;
  let shouldDouble = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i));
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

const isValidExpiry = (expiry: string) => {
  const [monthStr, yearStr] = expiry.split("/");
  const month = parseInt(monthStr);
  const year = parseInt(yearStr);
  if (!month || !year || month < 1 || month > 12) return false;

  const now = new Date();
  const expiryDate = new Date(2000 + year, month - 1, 1);
  return expiryDate >= new Date(now.getFullYear(), now.getMonth(), 1);
};

const isValidCVV = (cvv: string, cardType?: string) => {
  if (cardType === "American Express") return /^[0-9]{4}$/.test(cvv);
  return /^[0-9]{3}$/.test(cvv);
};

// --- Max length per card type ---
const cardMaxLength: { [key: string]: number } = {
  Visa: 16,
  MasterCard: 16,
  "American Express": 15,
  Discover: 16,
};

export default function PaymentFormPopup({ amount, onClose, title, first_name,last_name,phone, email,state,date,time, onSuccess }: PaymentFormPopupProps) {
  const [form, setForm] = useState<CheckoutFormState>({
    cardNumber: "",
    expiry: "",
    cvv: "",
    amount: amount,
    cardType: undefined,
  });
  console.log("time and date",time , date);
  const [errors, setErrors] = useState<{ cardNumber?: string; expiry?: string; cvv?: string }>({});
  const api = `${environment.apiURL}`;
  const [loading, setLoading] = useState(false);
const [slotAvailable, setSlotAvailable] = useState<boolean | null>(null); // null = not checked yet



useEffect(() => {
  const checkSlot = async () => {
    if (!date || !time) return;

    const timeRange = time;
    const startTime = timeRange.split(" - ")[0];

    const formatDate = (date: any) => {
      const d = new Date(date);
      const day = d.getDate().toString().padStart(2, "0");
      const month = (d.getMonth() + 1).toString().padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    };

    const localDate = formatDate(date);

    try {
      const response = await addStateDate({
        state: state,
        date: localDate,
        time: startTime,
      });

      if (response.success) {
        setSlotAvailable(true);
      } else {
        setSlotAvailable(false);
        toast.error(
          "Sorry, the selected slot has already been booked. Please choose another slot."
        );
      }
    } catch (err) {
      console.error(err);
      setSlotAvailable(false);
      toast.error("Error checking slot availability.");
    }
  };

  checkSlot();
}, [date, time, state]);


  // --- Handle card input with formatting ---
  const handleCardChange = (value: string) => {
    let cleaned = value.replace(/\D/g, "");
    const type = detectCardType(cleaned);
    const maxLength = cardMaxLength[type] || 16;
    cleaned = cleaned.slice(0, maxLength);

    // Format into groups of 4 digits (AmEx: 4-6-5)
    let formatted = "";
    if (type === "American Express") {
      formatted = cleaned
        .replace(/^(\d{0,4})(\d{0,6})?(\d{0,5})?/, (_, g1, g2, g3) => [g1, g2, g3].filter(Boolean).join(" "));
    } else {
      formatted = cleaned.replace(/(\d{4})/g, "$1 ").trim();
    }

    setForm((prev) => ({ ...prev, cardNumber: formatted, cardType: type }));

    const newErrors = { ...errors };
    if (!cleaned) newErrors.cardNumber = "Card number is required";
    else if (!isValidCardNumber(cleaned)) newErrors.cardNumber = "Invalid card number";
    else newErrors.cardNumber = undefined;
    setErrors(newErrors);
  };

  // --- Handle expiry formatting ---
  const handleExpiryChange = (value: string) => {
    let cleaned = value.replace(/\D/g, "");
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4);
    if (cleaned.length >= 3) cleaned = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    setForm((prev) => ({ ...prev, expiry: cleaned }));

    const newErrors = { ...errors };
    if (!cleaned) newErrors.expiry = "Expiry is required";
    else if (!/^\d{2}\/\d{2}$/.test(cleaned)) newErrors.expiry = "Expiry must be MM/YY";
    else if (!isValidExpiry(cleaned)) newErrors.expiry = "Expiry is invalid or in the past";
    else newErrors.expiry = undefined;
    setErrors(newErrors);
  };

  const handleCVVChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, form.cardType === "American Express" ? 4 : 3);
    setForm((prev) => ({ ...prev, cvv: cleaned }));

    const newErrors = { ...errors };
    if (!cleaned) newErrors.cvv = "CVV is required";
    else if (!isValidCVV(cleaned, form.cardType)) newErrors.cvv = `CVV must be ${form.cardType === "American Express" ? 4 : 3} digits`;
    else newErrors.cvv = undefined;
    setErrors(newErrors);
  };

  // --- Form submit validation ---
  const validateForm = () => {
    if (!form.amount || form.amount < 0.01) {
      toast.error("Amount must be at least $0.01");
      return false;
    }
    if (!form.cardNumber || !form.expiry || !form.cvv) {
      toast.error("Please fill all required fields");
      return false;
    }
    if (errors.cardNumber || errors.expiry || errors.cvv) {
      toast.error("Please fix the errors before submitting");
      return false;
    }
    return true;
  };


let currentOrigin = window.location.origin.replace(/\/$/, "");
let productionOrigin = process.env.NEXT_PUBLIC_PRODUCTION_FRONTEND_URL!.replace(/\/$/, "");
let paymentUrl = "";
if (currentOrigin === productionOrigin) {
  paymentUrl = "payment/request-payment-page-new";
} else {
   paymentUrl = "payment/request-payment-page-old";
}



  const handlePay = async () => {
    if (!validateForm()) return;
 if(slotAvailable === false){
  toast.error("Sorry, the selected slot has already been booked. Please choose another slot.")
 onClose();
  return;
 }
    setLoading(true);
    try {
      const payload = {
        email,
        state,
        first_name,
        last_name,
        phone,
        card_number: form.cardNumber.replace(/\s/g, ""),
        exp_date: form.expiry.replace("/", ""),
        cvv: form.cvv,
        price: form.amount,
      };

      const res = await fetch(`${api}${paymentUrl}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Payment Successful! Transaction ID: ${data.transactionId}`);
        if (onSuccess) onSuccess(data.transactionId);
        onClose();
      } else {
        toast.error("Payment Failed: " + (data.message?.errorText || "Unknown error"));
      }
    } catch (err: any) {
      toast.error("Payment request failed: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 px-4 custom-style-mode">
      <div className="modal">
        <h2 className="text-[15px] font-bold">{title} - ${form.amount}</h2>

        <div className="card-input-wrapper  mt-2">
          <input
            placeholder="Card Number"
            value={form.cardNumber}
            onChange={(e) => handleCardChange(e.target.value)}
            className="input border  card-input"
            inputMode="numeric"
          />
          {form.cardType && (
            <span
              className="card-type-badge"
              style={{ backgroundColor: cardColors[form.cardType] || "#555" }}
            >
              {form.cardType}
            </span>
          )}
          
        </div>
{errors.cardNumber && <p className="text-red-600 text-[12px]">{errors.cardNumber}</p>}
        <input
          placeholder="Expiry (MM/YY)"
          value={form.expiry}
          onChange={(e) => handleExpiryChange(e.target.value)}
          className="input border mt-2"
          inputMode="numeric"
        />
        {errors.expiry && <p className="text-red-600 text-[12px]">{errors.expiry}</p>}

        <input
          placeholder="CVV"
          value={form.cvv}
          onChange={(e) => handleCVVChange(e.target.value)}
          className="input border mt-2"
          type="password"
        />
        {errors.cvv && <p className="text-red-600 text-[12px] mb-4">{errors.cvv}</p>}

        <input
          placeholder="Amount"
          type="number"
          value={form.amount}
          readOnly
          className="input border mt-2"
          style={{ display: "none" }}
        />

        <button
          onClick={handlePay}
          className="btn bg-green-800 hover:bg-green-900 "
          disabled={loading}
        >
          {loading ? <span className="spinner"></span> : "Pay Now"}
        </button>
        <button onClick={onClose} className="btn-close">
          Close
        </button>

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
            max-width: 420px;
            width: 95%;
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
