import { Suspense } from 'react';
import BookingPageClient from './bookingDetails';
import UserFromWebsite from './userFromWebsite';

export default function BookingPage() {
  return (
    <Suspense fallback={<div></div>}>
      <BookingPageClient/>
      {/* <UserFromWebsite/> */}
    </Suspense>
  );
}