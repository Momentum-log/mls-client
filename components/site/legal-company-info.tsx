import React from "react";
import { getSiteCopy, SITE_CONTACT } from "@/components/site/copy";
import type { SiteLocale } from "@/utils/site-locale";

interface LegalCompanyInfoProps {
  locale: SiteLocale;
}

/**
 * Shared legal entity and contact details card rendered on all marketing
 * policy pages (Terms, Refund Policy, Privacy Policy, Cookie Policy).
 * Sources copyright, legal IDs, and contact details from the footer/site copy
 * so every policy page stays in sync with the site footer.
 */
export default function LegalCompanyInfo({ locale }: LegalCompanyInfoProps) {
  const isPl = locale === "pl";
  const { footer } = getSiteCopy(locale);
  const year = new Date().getFullYear();

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-1 text-gray-800">
      <p className="font-bold text-gray-900">
        © {year} {footer.copyright}
      </p>
      <p>
        {isPl
          ? "Siedziba: ul. kpt. pilota Żwirki 17, 90-539 Łódź, Polska"
          : "Registered office: ul. kpt. pilota Żwirki 17, 90-539 Łódź, Poland"}
      </p>
      <p>{footer.legalIds}</p>
      <p>
        {isPl ? "E-mail: " : "Email: "}
        <a
          href={`mailto:${SITE_CONTACT.email}`}
          className="text-brand-blue hover:underline"
        >
          {SITE_CONTACT.email}
        </a>
      </p>
      <p>
        {isPl ? "Telefon: " : "Telephone: "}
        <a
          href={SITE_CONTACT.phoneHref}
          className="text-brand-blue hover:underline"
        >
          {SITE_CONTACT.phone}
        </a>
      </p>
      <p>
        {isPl ? "Strona internetowa: " : "Website: "}
        <a
          href="https://www.momentumlogservices.com/"
          className="text-brand-blue hover:underline"
        >
          https://www.momentumlogservices.com/
        </a>
      </p>
    </div>
  );
}
