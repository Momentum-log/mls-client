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
 * Localized Terms and Conditions page (`/en/terms`, `/pl/terms`).
 */
export default async function LocalizedTermsPage({ params }: LocalePageProps) {
  const { locale } = await resolveLocalePage(params);
  const isPl = locale === "pl";

  return (
    <section className="py-20 bg-gray-50 min-h-screen">
      <Container>
        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
          {isPl ? (
            <>
              <h1 className="text-3xl font-black text-gray-900 mb-6">
                Regulamin świadczenia usług
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Ostatnia aktualizacja: 2 grudnia 2026 r.
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <h2 className="text-lg font-bold text-gray-900">
                  1. Wprowadzenie
                </h2>
                <p>
                  Witamy w Momentum Logistics Services Sp. z o.o. („my”, „nasz”
                  lub „Momentum”). Korzystając z naszej strony internetowej i
                  usług, akceptujesz niniejszy Regulamin. Jeżeli nie zgadzasz
                  się z którąkolwiek jego częścią, prosimy o niekorzystanie z
                  naszych usług.
                </p>
                <LegalCompanyInfo locale={locale} />

                <h2 className="text-lg font-bold text-gray-900">
                  2. Korzystanie z usług
                </h2>
                <p>
                  Nasze usługi są przeznaczone dla osób, które ukończyły 18 lat.
                  Korzystając z usług, oświadczasz, że spełniasz ten wymóg
                  wiekowy i zobowiązujesz się korzystać z usług wyłącznie w
                  celach zgodnych z prawem oraz z niniejszym Regulaminem.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Przesyłki i doręczenie
                </h2>
                <p>
                  Momentum Logistics Services Sp. z o.o. realizuje usługi
                  transportowe bezpośrednio oraz za pośrednictwem zewnętrznych
                  przewoźników. Dokładamy starań, aby podawane czasy doręczenia
                  były precyzyjne, a przesyłki realizowane są zgodnie z
                  warunkami wybranej usługi oraz obowiązującymi przepisami
                  prawa.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Ceny, płatności i zwroty
                </h2>
                <p>
                  Wszystkie ceny wyświetlane na platformie podane są w walucie
                  wskazanej w chwili zamówienia. Zamówienie wymaga opłacenia
                  pełnej kwoty przed realizacją usługi. Zasady anulacji,
                  zwrotów, ustawowego prawa odstąpienia oraz reklamacji reguluje
                  nasza{" "}
                  <Link
                    href={localePath(locale, "/refund-policy")}
                    className="text-brand-blue hover:underline font-medium"
                  >
                    Polityka anulacji, zwrotów i reklamacji
                  </Link>
                  .
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Konta użytkowników
                </h2>
                <p>
                  Odpowiadasz za zachowanie poufności danych logowania do
                  swojego konta oraz za niezwłoczne powiadomienie nas o każdym
                  nieuprawnionym dostępie. Zastrzegamy sobie prawo do zawieszenia
                  lub usunięcia kont naruszających niniejszy Regulamin.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Towary zakazane
                </h2>
                <p>
                  Zobowiązujesz się nie wysyłać towarów nielegalnych,
                  niebezpiecznych ani zakazanych przez prawo lub warunki
                  przewoźnika. Nadawca ponosi odpowiedzialność za zgodność
                  zawartości przesyłki z obowiązującymi przepisami.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Ograniczenie odpowiedzialności
                </h2>
                <p>
                  W najszerszym zakresie dozwolonym przez obowiązujące prawo
                  odpowiedzialność Momentum nie obejmuje szkód pośrednich ani
                  następczych. Żadne postanowienie niniejszego Regulaminu nie
                  wyłącza ani nie ogranicza bezwzględnie obowiązujących praw
                  konsumentów.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. Zmiany Regulaminu
                </h2>
                <p>
                  Możemy okresowo aktualizować niniejszy Regulamin. Zmiany
                  publikowane są na tej stronie wraz z nową datą aktualizacji i
                  nie ograniczają wstecznie praw z wcześniejszych rezerwacji.
                </p>

                <h2 className="text-lg font-bold text-gray-900">9. Kontakt</h2>
                <p>
                  W przypadku pytań dotyczących Regulaminu skontaktuj się z nami
                  pod adresem{" "}
                  <a
                    href="mailto:info@momentumlogservices.com"
                    className="text-brand-blue hover:underline"
                  >
                    info@momentumlogservices.com
                  </a>
                  .
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-6">
                <Link
                  href={localePath(locale, "/refund-policy")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Polityka anulacji, zwrotów i reklamacji
                </Link>
                <Link
                  href={localePath(locale, "/privacy")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Polityka prywatności
                </Link>
                <Link
                  href={localePath(locale)}
                  className="text-sm font-bold text-brand-blue hover:underline ml-auto"
                >
                  &larr; Powrót na stronę główną
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-black text-gray-900 mb-6">
                Terms and Conditions
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Last updated: December 2, 2026
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <h2 className="text-lg font-bold text-gray-900">
                  1. Introduction
                </h2>
                <p>
                  Welcome to Momentum Logistics Services Sp. z o.o.
                  (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). By
                  accessing or using our website and services, you agree to be
                  bound by these Terms and Conditions. If you do not agree with
                  any part of these terms, please do not use our services.
                </p>
                <LegalCompanyInfo locale={locale} />

                <h2 className="text-lg font-bold text-gray-900">
                  2. Use of Services
                </h2>
                <p>
                  Our services are intended for users who are at least 18 years
                  old. By using our services, you represent that you meet this
                  age requirement. You agree to use our services only for lawful
                  purposes and in accordance with these Terms.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Shipment and Delivery
                </h2>
                <p>
                  Momentum Logistics Services Sp. z o.o. provides transport
                  services directly and through external shipping carriers.
                  While we strive to provide accurate delivery estimates, all
                  shipments are subject to the agreed service conditions and
                  applicable law.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Pricing and Payment
                </h2>
                <p>
                  All prices displayed on our platform are in the currency
                  indicated at the time of checkout. You agree to pay the full
                  amount for your shipment before services are rendered.
                  Cancellations, refunds, statutory withdrawal rights and
                  complaints are governed by our{" "}
                  <Link
                    href={localePath(locale, "/refund-policy")}
                    className="text-brand-blue hover:underline font-medium"
                  >
                    Cancellations, Refunds and Complaints Policy
                  </Link>
                  .
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. User Accounts
                </h2>
                <p>
                  You are responsible for maintaining the confidentiality of
                  your account credentials. You agree to notify us immediately
                  of any unauthorized use of your account. We reserve the right
                  to suspend or terminate accounts that violate these Terms.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Prohibited Items
                </h2>
                <p>
                  You agree not to ship any illegal, hazardous, or prohibited
                  items. You are solely responsible for ensuring that the
                  contents of your shipments comply with all applicable laws and
                  carrier regulations.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Limitation of Liability
                </h2>
                <p>
                  To the maximum extent permitted by applicable law, Momentum
                  Logistics Services Sp. z o.o. shall not be liable for any
                  indirect, incidental, special, or consequential damages
                  arising out of or related to your use of our services. Nothing
                  in these Terms excludes or restricts mandatory consumer rights
                  under applicable law.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. Changes to Terms
                </h2>
                <p>
                  We reserve the right to update or modify these Terms at any
                  time. Changes will be posted on this page with an updated
                  &quot;Last updated&quot; date and will not retrospectively
                  reduce rights attached to existing bookings.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  9. Contact Us
                </h2>
                <p>
                  If you have questions about these Terms, please contact us at{" "}
                  <a
                    href="mailto:info@momentumlogservices.com"
                    className="text-brand-blue hover:underline"
                  >
                    info@momentumlogservices.com
                  </a>
                  .
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-6">
                <Link
                  href={localePath(locale, "/refund-policy")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Cancellations, Refunds &amp; Complaints Policy
                </Link>
                <Link
                  href={localePath(locale, "/privacy")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Privacy Policy
                </Link>
                <Link
                  href={localePath(locale)}
                  className="text-sm font-bold text-brand-blue hover:underline ml-auto"
                >
                  &larr; Back to Home
                </Link>
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
