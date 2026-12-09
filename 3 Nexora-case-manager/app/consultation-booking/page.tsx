import { submitConsultationIntake } from '@/app/actions/intake';
import { validateBookingSlot } from '@/lib/booking';

export const metadata = { title: 'Request a consultation | Nexora' };

// Requests are stored in contacts using the existing validated, rate-limited intake action.
// This is a request, not a confirmed calendar reservation.
export default function ConsultationBookingPage() {
  return <main className="max-w-2xl mx-auto px-6 py-16 space-y-6">
    <h1 className="text-3xl font-bold">Request a consultation</h1>
    <p>Send your preferred appointment time. A team member will confirm availability.</p>
    <form action={async (formData: FormData) => {
      'use server';
      const date = String(formData.get('preferred_date') || '').slice(0, 10);
      const time = String(formData.get('preferred_time') || '').slice(0, 5);
      const details = String(formData.get('message') || '').slice(0, 1500);
      if (!validateBookingSlot(date, time)) return;
      formData.set('message', `Consultation request for ${date} at ${time}. ${details}`);
      await submitConsultationIntake(formData);
    }} className="space-y-4">
      <label className="block">Full name<input required name="name" maxLength={100} className="block w-full border p-2 text-black" /></label>
      <label className="block">Email<input required type="email" name="email" className="block w-full border p-2 text-black" /></label>
      <label className="block">Phone<input name="phone" className="block w-full border p-2 text-black" /></label>
      <label className="block">Preferred date<input required type="date" name="preferred_date" className="block w-full border p-2 text-black" /></label>
      <label className="block">Preferred time<input required type="time" name="preferred_time" className="block w-full border p-2 text-black" /></label>
      <label className="block">Legal service<input name="service" defaultValue="Consultation" className="block w-full border p-2 text-black" /></label>
      <label className="block">Details<textarea name="message" maxLength={1500} className="block w-full border p-2 text-black" /></label>
      <div className="hidden" aria-hidden="true"><input name="website_url" tabIndex={-1} autoComplete="off" /></div>
      <button type="submit" className="rounded bg-purple-700 px-5 py-3 text-white">Send consultation request</button>
    </form>
    <p className="text-sm">Submitting a request does not confirm a booking.</p>
  </main>;
}
