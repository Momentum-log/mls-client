"use client";

import React from "react";
import Container from "@/components/shared/container";
import Link from "next/link";

/**
 * Cancellations, Refunds and Complaints Policy page.
 */
export default function RefundPolicyPage() {
  return (
    <section className="py-20 bg-gray-50 min-h-screen">
      <Container>
        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h1 className="text-3xl font-black text-gray-900 mb-6">
            Cancellations, Refunds and Complaints Policy
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Last updated: December 2, 2026
          </p>

          <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
            <h2 className="text-lg font-bold text-gray-900">
              1. Company information
            </h2>
            <p>
              This policy applies to shipment and transport services booked
              with:
            </p>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-1 text-gray-800">
              <p className="font-bold text-gray-900">
                Momentum Logistics Services Sp. z o.o.
              </p>
              <p>
                Registered office: ul. kpt. pilota Żwirki 17, 90-539 Łódź, Poland
              </p>
              <p>KRS: 0001197173 · NIP: 7272893300 · REGON: 542847107</p>
              <p>
                Email:{" "}
                <a
                  href="mailto:info@momentumlogservices.com"
                  className="text-brand-blue hover:underline"
                >
                  info@momentumlogservices.com
                </a>
              </p>
              <p>
                Telephone:{" "}
                <a
                  href="tel:+48579306288"
                  className="text-brand-blue hover:underline"
                >
                  +48 579 306 288
                </a>
              </p>
              <p>
                Website:{" "}
                <a
                  href="https://www.momentumlogservices.com/"
                  className="text-brand-blue hover:underline"
                >
                  https://www.momentumlogservices.com/
                </a>
              </p>
            </div>
            <p>
              Momentum provides transport services directly and through external
              courier and logistics partners. Most shipments are currently
              fulfilled through our partner networks.
            </p>
            <p>
              Customers should contact Momentum regarding cancellations,
              refunds, booking problems and shipment complaints. Where a partner
              carrier is involved, we coordinate the investigation and claim
              with that carrier.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              2. Cancellation before pickup
            </h2>
            <p>
              Customers may cancel their shipment booking and receive a full
              refund, without a cancellation fee, provided that both conditions
              are met:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                Momentum receives the cancellation request before the scheduled
                pickup time; and
              </li>
              <li>
                The package has not been collected or handed over to the
                carrier.
              </li>
            </ul>
            <p>
              If the booking specifies a pickup window, cancellation must be
              received before that window begins.
            </p>
            <p>
              The time we receive the request determines whether it was
              submitted before the cancellation deadline, rather than the time
              our team processes it.
            </p>
            <p>
              Creating a shipping label does not remove eligibility for a full
              refund where these conditions are satisfied.
            </p>
            <p>
              After submitting a cancellation request, customers must not hand
              the package to the carrier unless they subsequently agree with
              Momentum to proceed.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              3. How to request cancellation or a change
            </h2>
            <p>
              Email{" "}
              <a
                href="mailto:info@momentumlogservices.com"
                className="text-brand-blue hover:underline"
              >
                info@momentumlogservices.com
              </a>{" "}
              with:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Your name or company name.</li>
              <li>Your booking reference.</li>
              <li>Your shipment tracking number, if available.</li>
              <li>Your scheduled pickup date and time.</li>
              <li>
                A clear statement that you wish to cancel or change the booking.
              </li>
            </ul>
            <p>
              Customers may also telephone{" "}
              <a
                href="tel:+48579306288"
                className="text-brand-blue hover:underline"
              >
                +48 579 306 288
              </a>{" "}
              for assistance. We will confirm the cancellation outcome by email.
            </p>
            <p>
              Changes to collection dates, addresses, package dimensions, weight
              or service type may require a revised quotation or cancellation
              and rebooking. Any price difference will be explained before the
              customer agrees to proceed.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              4. Cancellation at or after the pickup time
            </h2>
            <p>
              Where a cancellation request is received at or after the scheduled
              pickup time, eligibility for cancellation and any refund will
              depend on the service status, work already performed and
              applicable law.
            </p>
            <p>
              We will explain any proposed deduction and its legal or
              contractual basis. No undisclosed cancellation or administration
              fee will be imposed.
            </p>
            <p>
              If the package has already been collected, stopping, redirecting
              or returning it may depend on its location and the carrier&apos;s
              operational capabilities.
            </p>
            <p>
              We will explain the available options and any lawful additional
              charges. Where customer agreement is required, we will obtain it
              before arranging an additional chargeable service.
            </p>
            <p>
              Collection does not remove the customer&apos;s right to complain
              about defective performance or obtain any refund or compensation
              required by law.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              5. Missed collections and unavailable services
            </h2>
            <p>
              If a scheduled collection does not take place, contact Momentum
              with your booking reference. We will investigate and explain the
              options, including rescheduling or cancellation where appropriate.
            </p>
            <p>
              Where Momentum or its partner cannot provide the booked service,
              we will notify the customer and offer an appropriate solution. A
              materially different service will not be substituted without the
              customer&apos;s agreement.
            </p>
            <p>
              If the booking is cancelled because the agreed service cannot be
              provided, payments for the unperformed service will be refunded.
              Any additional statutory remedies remain available.
            </p>
            <p>
              Where collection fails because the customer supplied incorrect
              information, the package was not ready, or the shipment did not
              meet disclosed service requirements, we will explain the available
              options and any lawful charges.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              6. Refund processing
            </h2>
            <p>
              For cancellations qualifying for a full refund under Section 2,
              Momentum will issue the refund without undue delay and no later
              than 14 calendar days after receiving the cancellation request.
            </p>
            <p>
              Other refunds will be processed within the applicable legal
              deadline or the timeframe confirmed in writing, without limiting
              mandatory customer rights.
            </p>
            <p>
              Refunds will normally be made using the original payment method.
              For payments made through PayU, we will arrange the refund against
              the original transaction where supported.
            </p>
            <p>
              An alternative refund method will be used only with the
              customer&apos;s agreement and without an additional refund charge.
            </p>
            <p>
              We will confirm the refund amount and processing details by email.
              The customer&apos;s bank or payment provider may require
              additional processing time before the credit appears.
            </p>
            <p>
              Any refund legally owed by Momentum will not be made conditional
              solely on our receiving reimbursement from a transport partner.
            </p>
            <p>
              Duplicate payments and overpayments will be investigated and any
              excess amount received will be returned.
            </p>
            <p>
              A refund of shipment charges is separate from compensation for
              lost or damaged contents.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              7. Statutory right of withdrawal
            </h2>
            <p>
              The cancellation benefit in Section 2 applies independently of any
              statutory right of withdrawal.
            </p>
            <p>
              Where the Polish Consumer Rights Act grants a right of withdrawal,
              an eligible customer may withdraw from an online service contract
              within 14 days of its conclusion without giving a reason.
            </p>
            <p>
              To withdraw, send a clear statement to our email or postal address
              identifying the booking and your decision. No particular form is
              required.
            </p>
            <p>
              Under Article 38(1)(12) of the Consumer Rights Act, the statutory
              withdrawal right may be excluded for contracts for the carriage of
              goods where a specific date or period of performance is agreed.
              Any applicable exclusion will be disclosed before booking and will
              not automatically be applied to a separate service that does not
              meet its conditions.
            </p>
            <p>
              Where withdrawal rights apply and the customer expressly requests
              performance before the withdrawal period ends, a proportionate
              charge for services already performed may be payable only where
              the statutory requirements have been met.
            </p>
            <p>
              Loss of the withdrawal right following full performance applies
              only where the required prior consent, information and
              acknowledgement have been obtained.
            </p>
            <p>
              For valid statutory withdrawal, refunds will be made without undue
              delay and within 14 days of receiving the withdrawal statement,
              subject to any lawful proportionate charge.
            </p>
            <p>
              Applicable consumer protections also extend to qualifying sole
              traders where required by law.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              8. How to submit a complaint
            </h2>
            <p>
              Customers should report complaints directly to Momentum, including
              problems concerning:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Shipment booking or payment.</li>
              <li>Missed collections or delivery delays.</li>
              <li>Lost, missing or damaged shipments.</li>
              <li>Incorrect charges or refund handling.</li>
              <li>Other failures in the agreed service.</li>
            </ul>
            <p>Complaints may be submitted:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                By email:{" "}
                <a
                  href="mailto:info@momentumlogservices.com"
                  className="text-brand-blue hover:underline"
                >
                  info@momentumlogservices.com
                </a>
              </li>
              <li>
                By post: Momentum Logistics Services Sp. z o.o., ul. kpt. pilota
                Żwirki 17, 90-539 Łódź, Poland
              </li>
              <li>
                By telephone:{" "}
                <a
                  href="tel:+48579306288"
                  className="text-brand-blue hover:underline"
                >
                  +48 579 306 288
                </a>
              </li>
            </ul>
            <p>Please include, where available:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Your name and contact details.</li>
              <li>Booking reference and tracking number.</li>
              <li>Relevant collection and delivery dates.</li>
              <li>A description of the problem.</li>
              <li>The outcome requested and any amount claimed.</li>
              <li>Relevant photographs, payment records or correspondence.</li>
            </ul>
            <p>
              For loss or damage, include a description of the contents and
              evidence of their value where available.
            </p>
            <p>
              Customers do not need to contact the partner carrier first.
              Momentum will coordinate the matter with the carrier and explain
              if any authorisation, declaration or other action is needed from
              the sender or recipient.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              9. Damaged, missing or delayed shipments
            </h2>
            <p>Report shipment problems as soon as possible.</p>
            <p>
              Where damage is visible at delivery, record it with the delivering
              carrier where reasonably possible. Photograph the package, label,
              packaging and damaged contents, and retain them where reasonably
              practical for inspection.
            </p>
            <p>
              Some services are governed by special postal or transport rules,
              including international conventions, which may impose specific
              notice, evidence and claim deadlines. Applicable requirements will
              be provided with the relevant service conditions.
            </p>
            <p>
              Our request for prompt reporting does not create an additional
              blanket deadline that removes rights otherwise available by law.
            </p>
            <p>
              Momentum will investigate the complaint and liaise with the
              relevant partner. Using a partner does not automatically exclude
              Momentum&apos;s own legal or contractual responsibility.
            </p>
            <p>
              Compensation will be assessed under the applicable law, agreed
              service conditions and any additional shipment protection
              purchased. Declaring a shipment value does not, by itself,
              establish that full-value insurance has been purchased.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              10. Complaint handling and decisions
            </h2>
            <p>
              We will acknowledge receipt and request any further information
              reasonably necessary to assess the complaint.
            </p>
            <p>
              For consumer complaints governed by Article 7a of the Consumer
              Rights Act, we will provide a substantive response within 14
              calendar days of receipt. The legal consequences of failing to
              respond within that period apply.
            </p>
            <p>
              Where special postal or transport legislation governs a complaint,
              its specific procedure and deadlines apply. For example, postal
              operators generally have 30 days to respond to postal-service
              complaints.
            </p>
            <p>
              We will explain which procedure applies. A pending partner
              investigation does not automatically extend a mandatory deadline
              for Momentum&apos;s own response.
            </p>
            <p>
              Our decision will be provided by email or another durable medium
              and will explain:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Whether the complaint is accepted or rejected.</li>
              <li>The reasons for the decision.</li>
              <li>Any refund, compensation or corrective action.</li>
              <li>Relevant payment arrangements.</li>
              <li>Available review or appeal options.</li>
            </ul>

            <h2 className="text-lg font-bold text-gray-900">
              11. Further remedies
            </h2>
            <p>
              Customers who disagree with a decision may request a review and
              submit additional evidence. This does not restrict statutory
              remedies.
            </p>
            <p>
              Consumers may seek assistance from a municipal or district
              consumer ombudsman or an appropriate alternative
              dispute-resolution body. Postal-service disputes may fall within
              the competence of the President of the Office of Electronic
              Communications (UKE).
            </p>
            <p>
              Customers retain the right to bring proceedings before a court
              with jurisdiction under applicable law.
            </p>

            <h2 className="text-lg font-bold text-gray-900">
              12. Protection of customer rights
            </h2>
            <p>
              Nothing in this policy excludes or restricts mandatory rights
              under applicable Polish law or international transport rules.
            </p>
            <p>
              Partner conditions apply only where they form part of the relevant
              contract and are legally enforceable.
            </p>
            <p>
              Changes to this policy will not retrospectively reduce rights
              attached to existing bookings.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-6">
            <Link
              href="/terms"
              className="text-sm font-bold text-brand-blue hover:underline"
            >
              Terms and Conditions
            </Link>
            <Link
              href="/privacy"
              className="text-sm font-bold text-brand-blue hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="text-sm font-bold text-brand-blue hover:underline ml-auto"
            >
              &larr; Back to Home
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
