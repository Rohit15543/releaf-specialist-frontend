import { NextResponse } from "next/server";
import { APIControllers, APIContracts } from "authorizenet";

const API_LOGIN_ID = "869tyTSRuJfv";
const TRANSACTION_KEY = "7uk9R3v5W4d24P4j";
const ENVIRONMENT = "https://api2.authorize.net/xml/v1/request.api"; // LIVE

interface ChargeRequest {
  amount: number | string;
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  name?: string;    
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ChargeRequest;
    const {
      amount,
      cardNumber,
      expMonth,
      expYear,
      cvv,
      name,
      email,
      phone,
      address,
      city,
      state,
      zip,
      country,
    } = body;

    // Split name into first and last
    let firstName = "";
    let lastName = "";
    if (name) {
      const parts = name.trim().split(" ");
      firstName = parts.shift() || "";
      lastName = parts.join(" ");
    }

    // Set up credit card
    const creditCard = new APIContracts.CreditCardType();
    creditCard.setCardNumber(cardNumber);
    creditCard.setExpirationDate(`${expYear}-${expMonth}`);
    creditCard.setCardCode(cvv);

    const paymentType = new APIContracts.PaymentType();
    paymentType.setCreditCard(creditCard);

    // Transaction request
    const transactionRequest = new APIContracts.TransactionRequestType();
    transactionRequest.setTransactionType(
      APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION
    );
    transactionRequest.setPayment(paymentType);
    transactionRequest.setAmount(Number(amount));

    // ============ Add Customer Email ============
    if (email) {
      const customer = new APIContracts.CustomerDataType();
      customer.setEmail(email);
      transactionRequest.setCustomer(customer);
    }

    // ============ Add Billing Information ============
    const billTo = new APIContracts.CustomerAddressType();

    if (firstName) billTo.setFirstName(firstName);
    if (lastName) billTo.setLastName(lastName);
    if (address) billTo.setAddress(address);
    if (city) billTo.setCity(city);
    if (state) billTo.setState(state);
    if (zip) billTo.setZip(zip);
    if (country) billTo.setCountry(country);
    if (phone) billTo.setPhoneNumber(phone);

    transactionRequest.setBillTo(billTo);

    // Merchant authentication
    const createRequest = new APIContracts.CreateTransactionRequest();
    createRequest.setMerchantAuthentication({
      name: API_LOGIN_ID,
      transactionKey: TRANSACTION_KEY,
    });
    createRequest.setTransactionRequest(transactionRequest);

    // Controller
    const controller = new APIControllers.CreateTransactionController(
      createRequest.getJSON()
    );
    controller.setEnvironment(ENVIRONMENT);

    return new Promise<Response>((resolve) => {
      controller.execute(() => {
        const apiResponse = controller.getResponse();
        const response = new APIContracts.CreateTransactionResponse(apiResponse);

        if (
          response &&
          response.getMessages().getResultCode() ===
            APIContracts.MessageTypeEnum.OK
        ) {
          const result = response.getTransactionResponse();
          resolve(
            NextResponse.json({
              success: true,
              transactionId: result?.getTransId(),
              authCode: result?.getAuthCode(),
              messages: result?.getMessages(),
            })
          );
        } else {
          const error =
            response?.getTransactionResponse()?.getErrors() ||
            response?.getMessages()?.getMessage();

          resolve(NextResponse.json({ success: false, error }, { status: 400 }));
        }
      });
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

// import { NextResponse } from "next/server";
// import { APIControllers, APIContracts } from "authorizenet";
// import { environment } from "../../environment/environment";
// const API_LOGIN_ID = `${environment}.API_LOGIN_ID`;
// const TRANSACTION_KEY = `${environment}.TRANSACTION_KEY`;
// const ENVIRONMENT = `${environment}.livePaymentUrl`; // LIVE

// interface ChargeRequest {
//   amount: number | string;
//   cardNumber: string;
//   expMonth: string;
//   expYear: string;
//   cvv: string;
//   name?: string;
//   email?: string;
//   phone?: string;
//   address?: string;
//   city?: string;
//   state?: string;
//   zip?: string;
//   country?: string;
// }

// export async function POST(request: Request): Promise<Response> {
//   try {
//     const body = (await request.json()) as ChargeRequest;
//     const {
//       amount,
//       cardNumber,
//       expMonth,
//       expYear,
//       cvv,
//       name,
//       email,
//       phone,
//       address,
//       city,
//       state,
//       zip,
//       country,
//     } = body;

//     // Basic validation
//     if (!cardNumber || !expMonth || !expYear || !cvv || !amount) {
//       return NextResponse.json(
//         { success: false, error: "Missing required payment fields." },
//         { status: 400 }
//       );
//     }

//     // Detect common test cards
//     // const testCards = ["4242424242424242"];
//     // if (testCards.includes(cardNumber.replace(/\s/g, ""))) {
//     //   return NextResponse.json(
//     //     {
//     //       success: false,
//     //       error: `Test card detected. Card number: ${cardNumber}`,
//     //     },
//     //     { status: 400 }
//     //   );
//     // }

//     // Set up credit card
//     const creditCard = new APIContracts.CreditCardType();
//     creditCard.setCardNumber(cardNumber);
//     creditCard.setExpirationDate(`${expYear}-${expMonth}`);
//     creditCard.setCardCode(cvv);

//     const paymentType = new APIContracts.PaymentType();
//     paymentType.setCreditCard(creditCard);

//     // Transaction request
//     const transactionRequest = new APIContracts.TransactionRequestType();
//     transactionRequest.setTransactionType(
//       APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION
//     );
//     transactionRequest.setPayment(paymentType);
//     transactionRequest.setAmount(Number(amount));

//     // Customer email
//     if (email) {
//       const customer = new APIContracts.CustomerDataType();
//       customer.setEmail(email);
//       transactionRequest.setCustomer(customer);
//     }

//     // Billing address + name + phone
//     if (name || phone || address || city || state || zip || country) {
//       const billTo = new APIContracts.CustomerAddressType();
//       if (name) billTo.setFirstName(name); // Using 'name' as firstName
//       if (phone) billTo.setPhoneNumber(phone.toString());
//       if (address) billTo.setAddress(address);
//       if (city) billTo.setCity(city);
//       if (state) billTo.setState(state);
//       if (zip) billTo.setZip(zip);
//       if (country) billTo.setCountry(country);
//       transactionRequest.setBillTo(billTo);
//     }

//     // Merchant authentication
//     const createRequest = new APIContracts.CreateTransactionRequest();
//     createRequest.setMerchantAuthentication({
//       name: API_LOGIN_ID,
//       transactionKey: TRANSACTION_KEY,
//     });
//     createRequest.setTransactionRequest(transactionRequest);

//     // Controller
//     const controller = new APIControllers.CreateTransactionController(
//       createRequest.getJSON()
//     );
//     controller.setEnvironment(ENVIRONMENT);

//     return new Promise<Response>((resolve) => {
//       controller.execute(() => {
//         const apiResponse = controller.getResponse();
//         const response = new APIContracts.CreateTransactionResponse(apiResponse);

//         if (
//           response &&
//           response.getMessages().getResultCode() ===
//             APIContracts.MessageTypeEnum.OK
//         ) {
//           const result = response.getTransactionResponse();

//           if (result?.getResponseCode() !== "1") {
//             // Transaction failed
//             const errors =
//               result?.getErrors()?.map((e:any) => e.getErrorText()) || ["Transaction failed."];
//             resolve(
//               NextResponse.json(
//                 { success: false, error: errors.join(", ") },
//                 { status: 400 }
//               )
//             );
//             return;
//           }

//           // Success: return transaction id and card name/type
//           resolve(
//             NextResponse.json({
//               success: true,
//               transactionId: result?.getTransId(),
//               authCode: result?.getAuthCode(),
//               cardName: result?.getAccountType() || "UNKNOWN",
//               customerName: name || null,
//               messages: result?.getMessages(),
//             })
//           );
//         } else {
//           const error =
//             response?.getTransactionResponse()?.getErrors()?.map((e:any) => e.getErrorText()) ||
//             response?.getMessages()?.getMessage()?.map((m:any) => m.getText()) ||
//             ["Unknown error"];
//           resolve(
//             NextResponse.json({ success: false, error: error.join(", ") }, { status: 400 })
//           );
//         }
//       });
//     });
//   } catch (err: any) {
//     return NextResponse.json(
//       { success: false, error: err.message },
//       { status: 500 }
//     );
//   }
// }
