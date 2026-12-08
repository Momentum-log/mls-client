import React from "react";
import Link from "next/link";
import Container from "@/components/shared/container";
import LegalCompanyInfo from "@/components/site/legal-company-info";
import {
  resolveLocalePage,
  type LocalePageProps,
} from "@/components/site/copy";
import { localePath } from "@/utils/site-locale";

/**
 * Localized Privacy Policy page (`/en/privacy`, `/pl/privacy`).
 */
export default async function LocalizedPrivacyPage({
  params,
}: LocalePageProps) {
  const { locale } = await resolveLocalePage(params);
  const isPl = locale === "pl";

  return (
    <section className="py-20 bg-gray-50 min-h-screen">
      <Container>
        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
          {isPl ? (
            <>
              <h1 className="text-3xl font-black text-gray-900 mb-6">
                Polityka prywatności
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Ostatnia aktualizacja: 2 grudnia 2026 r.
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <h2 className="text-lg font-bold text-gray-900">
                  1. Wprowadzenie
                </h2>
                <p>
                  Momentum Logistics Services Sp. z o.o. („my”, „nasz” lub
                  „Momentum”) dba o ochronę Twojej prywatności. Niniejsza
                  Polityka prywatności wyjaśnia, w jaki sposób zbieramy,
                  wykorzystujemy, udostępniamy i chronimy Twoje dane podczas
                  korzystania z naszej strony i usług.
                </p>
                <LegalCompanyInfo locale={locale} />

                <h2 className="text-lg font-bold text-gray-900">
                  2. Jakie dane zbieramy
                </h2>
                <p>
                  Zbieramy dane przekazane nam bezpośrednio przez Ciebie, w tym:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    Dane identyfikacyjne i kontaktowe (imię, nazwisko, e-mail,
                    numer telefonu)
                  </li>
                  <li>Adresy odbioru, doręczenia oraz dane rozliczeniowe</li>
                  <li>
                    Dane płatności (przetwarzane bezpiecznie przez zewnętrznych
                    operatorów płatności)
                  </li>
                  <li>Dane logowania do konta</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Jak wykorzystujemy Twoje dane
                </h2>
                <p>Zebrane dane wykorzystujemy w celu:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Realizacji i obsługi Twoich przesyłek</li>
                  <li>
                    Komunikacji dotyczącej zamówień, reklamacji i aktywności na
                    koncie
                  </li>
                  <li>Udoskonalania naszych usług i doświadczeń użytkowników</li>
                  <li>Wypełniania obowiązków prawnych i podatkowych</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Udostępnianie danych
                </h2>
                <p>
                  Możemy przekazywać Twoje dane zewnętrznym przewoźnikom i
                  partnerom logistycznym w zakresie niezbędnym do realizacji
                  przesyłki. Nie sprzedajemy Twoich danych osobowych podmiotom
                  trzecim. Dane mogą być również ujawniane, gdy wymaga tego
                  prawo.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Bezpieczeństwo danych
                </h2>
                <p>
                  Stosujemy odpowiednie środki techniczne i organizacyjne w celu
                  ochrony danych przed nieuprawnionym dostępem, zmianą lub
                  ujawnieniem.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Twoje prawa (RODO)
                </h2>
                <p>
                  Przysługuje Ci prawo dostępu do swoich danych, ich
                  sprostowania, usunięcia, ograniczenia przetwarzania,
                  przenoszenia danych oraz wniesienia sprzeciwu. Aby skorzystać
                  z tych praw, skontaktuj się z nami.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Pliki cookies
                </h2>
                <p>
                  Używamy plików cookies i podobnych technologii w celu
                  zapewnienia prawidłowego działania strony oraz zapamiętania
                  Twoich preferencji. Szczegóły znajdziesz w naszej{" "}
                  <Link
                    href={localePath(locale, "/cookies")}
                    className="text-brand-blue hover:underline"
                  >
                    Polityce cookies
                  </Link>
                  .
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. Zmiany polityki
                </h2>
                <p>
                  Możemy okresowo aktualizować niniejszą Politykę prywatności.
                  Zmiany będą publikowane na tej stronie wraz z nową datą
                  aktualizacji.
                </p>

                <h2 className="text-lg font-bold text-gray-900">9. Kontakt</h2>
                <p>
                  W sprawach dotyczących prywatności napisz na{" "}
                  <a
                    href="mailto:info@momentumlogservices.com"
                    className="text-brand-blue hover:underline"
                  >
                    info@momentumlogservices.com
                  </a>
                  .
                </p>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-black text-gray-900 mb-6">
                Privacy Policy
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Last updated: December 2, 2026
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <h2 className="text-lg font-bold text-gray-900">
                  1. Introduction
                </h2>
                <p>
                  Momentum Logistics Services Sp. z o.o. (&quot;we,&quot;
                  &quot;our,&quot; or &quot;us&quot;) is committed to protecting
                  your privacy. This Privacy Policy explains how we collect,
                  use, disclose, and safeguard your information when you use our
                  website and services.
                </p>
                <LegalCompanyInfo locale={locale} />

                <h2 className="text-lg font-bold text-gray-900">
                  2. Information We Collect
                </h2>
                <p>
                  We collect information you provide directly to us, including
                  but not limited to:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    Personal identification information (name, email, phone
                    number)
                  </li>
                  <li>Shipping addresses and contact details</li>
                  <li>
                    Payment information (processed securely via third-party
                    providers)
                  </li>
                  <li>Account credentials</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  3. How We Use Your Information
                </h2>
                <p>We use the information we collect to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Process and manage your shipments</li>
                  <li>
                    Communicate with you about orders and account activity
                  </li>
                  <li>Improve our services and user experience</li>
                  <li>Comply with legal obligations</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Information Sharing
                </h2>
                <p>
                  We may share your information with third-party shipping
                  carriers to fulfill your shipment requests. We do not sell
                  your personal information to third parties. We may also share
                  information when required by law or to protect our legal
                  interests.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Data Security
                </h2>
                <p>
                  We implement appropriate security measures to protect your
                  information from unauthorized access, alteration, or
                  disclosure. However, no internet transmission is completely
                  secure, and we cannot guarantee absolute security.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Your Rights
                </h2>
                <p>
                  Depending on your location, you may have the right to access,
                  correct, or delete your personal data. You may also have the
                  right to object to or restrict certain processing. Contact us
                  to exercise these rights.
                </p>

                <h2 className="text-lg font-bold text-gray-900">7. Cookies</h2>
                <p>
                  We use cookies and similar tracking technologies to improve
                  your experience on our website. For more details, please see
                  our{" "}
                  <Link
                    href={localePath(locale, "/cookies")}
                    className="text-brand-blue hover:underline"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. Changes to This Policy
                </h2>
                <p>
                  We may update this Privacy Policy from time to time. Changes
                  will be posted on this page with a revised &quot;Last
                  updated&quot; date.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  9. Contact Us
                </h2>
                <p>
                  If you have questions about this Privacy Policy, please
                  contact us at{" "}
                  <a
                    href="mailto:info@momentumlogservices.com"
                    className="text-brand-blue hover:underline"
                  >
                    info@momentumlogservices.com
                  </a>
                  .
                </p>
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
