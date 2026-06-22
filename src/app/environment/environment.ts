export const environment: {
  apiURL: string;
  imageUrl: string;
  discountCouponUrl: string;
  basePath: string;
   backendUrl:string;
   livePaymentUrl:string;
   API_LOGIN_ID:string;
   TRANSACTION_KEY:string;
   paymentIs:string;
} = {
  apiURL: 'https://admin.mmj-docs.com/api/',
  backendUrl: 'https://admin.mmj-docs.com/',
  imageUrl: 'https://ppcaerlhhj5onn9r.public.blob.vercel-storage.com/appointments/file-1745218016191-867554055.png',
  discountCouponUrl: 'https://app.mmj-docs.com/booking?couponCode=',
  //livePaymentUrl:"https://api2.authorize.net/xml/v1/request.api",
  
  // API_LOGIN_ID:"869tyTSRuJfv",
  // TRANSACTION_KEY:"7uk9R3v5W4d24P4j",
  // paymentIs:"production",
  paymentIs:"development",
   API_LOGIN_ID:"6RxM62v2M9",
   TRANSACTION_KEY:"3BA6nCx7W78m29hf",
   livePaymentUrl:"https://apitest.authorize.net/xml/v1/request.api",
  basePath:
    process.env.NODE_ENV === 'production'
      ? 'https://app.mmj-docs.com/'
      : 'http://localhost:3000/',
};
