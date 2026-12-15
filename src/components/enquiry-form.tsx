"use client";

import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";

type Option = { id: string; name: string };

export function EnquiryForm({ treatments }: { treatments: Option[] }) {
  const [state, formAction, pending] = useActionState(submitEnquiry, null);

  return (
    <div className="card card-lg">
      <h3>Start your enquiry</h3>
      <p className="muted">
        Tell us a little about the treatment you are considering. A coordinator —
        not a salesperson — replies within one working day.
      </p>
      <form action={formAction}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="enq-name">Full name</label>
            <input id="enq-name" name="full_name" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="enq-email">Email</label>
            <input id="enq-email" name="email" type="email" required maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="enq-phone">Phone / WhatsApp</label>
            <input id="enq-phone" name="phone" type="tel" maxLength={40} />
          </div>
          <div className="field">
            <label htmlFor="enq-country">Country</label>
            <input id="enq-country" name="country" maxLength={80} />
          </div>
          <div className="field">
            <label htmlFor="enq-treatment">Treatment considered</label>
            <select id="enq-treatment" name="treatment_id" defaultValue="">
              <option value="">Not sure yet</option>
              {treatments.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="enq-message">Anything you would like to tell us</label>
          <textarea
            id="enq-message"
            name="message"
            maxLength={2000}
            placeholder="Reports you have, dates you have in mind, questions about the visa — anything."
          />
        </div>
        {state && (
          <p className={`notice ${state.ok ? "notice-ok" : "notice-error"}`} role="status">
            {state.message}
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send enquiry"}
        </button>
        <p className="disclaimer">
          By sending this enquiry you agree that MedSetu may contact you about
          coordinating treatment in India. We do not provide medical advice.
        </p>
      </form>
    </div>
  );
}
