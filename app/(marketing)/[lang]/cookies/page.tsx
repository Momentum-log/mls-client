import React from "react";
import Container from "@/components/shared/container";
import LegalCompanyInfo from "@/components/site/legal-company-info";
import {
  resolveLocalePage,
  type LocalePageProps,
} from "@/components/site/copy";

/**
 * Localized Cookie Policy page (`/en/cookies`, `/pl/cookies`).
 */
export default async function LocalizedCookiesPage({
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
                Polityka cookies
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Ostatnia aktualizacja: 2 grudnia 2026 r.
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <LegalCompanyInfo locale={locale} />
                <h2 className="text-lg font-bold text-gray-900">
                  1. Czym są pliki cookies?
                </h2>
                <p>
                  Pliki cookies to niewielkie pliki tekstowe zapisywane na Twoim
                  urządzeniu podczas odwiedzania strony internetowej. Pomagają
                  one zapamiętać Twoje preferencje (np. wybrany język i walutę)
                  oraz usprawniają korzystanie z serwisu.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  2. Jak wykorzystujemy pliki cookies
                </h2>
                <p>
                  Momentum Logistics Services Sp. z o.o. wykorzystuje pliki
                  cookies w celu:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Zapewnienia prawidłowego działania strony</li>
                  <li>
                    Zapamiętania Twoich ustawień i preferencji językowych
                  </li>
                  <li>Analizy ruchu i sposobu korzystania z serwisu</li>
                  <li>Personalizacji doświadczeń użytkownika</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Rodzaje wykorzystywanych plików cookies
                </h2>
                <p>
                  <strong>Niezbędne pliki cookies:</strong> Konieczne do
                  prawidłowego działania serwisu, w tym bezpieczeństwa i sesji
                  logowania.
                </p>
                <p>
                  <strong>Pliki cookies analityczne:</strong> Pomagają nam
                  zrozumieć, jak odwiedzający korzystają ze strony, zbierając
                  anonimowe dane statystyczne.
                </p>
                <p>
                  <strong>Pliki cookies preferencji:</strong> Zapamiętują Twój
                  język (np. polski/angielski) oraz region przy kolejnych
                  wizytach.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Zarządzanie plikami cookies
                </h2>
                <p>
                  Większość przeglądarek pozwala kontrolować pliki cookies w
                  swoich ustawieniach — możesz usunąć istniejące pliki lub
                  zablokować nowe. Wyłączenie cookies może wpłynąć na działanie
                  niektórych funkcji strony.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Pliki cookies podmiotów trzecich
                </h2>
                <p>
                  Możemy korzystać z usług podmiotów trzecich, które zapisują
                  własne pliki cookies. Zasady ich wykorzystania określają
                  polityki prywatności tych dostawców.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Zmiany polityki cookies
                </h2>
                <p>
                  Możemy okresowo aktualizować niniejszą Politykę cookies.
                  Zmiany będą publikowane na tej stronie z nową datą
                  aktualizacji.
                </p>

                <h2 className="text-lg font-bold text-gray-900">7. Kontakt</h2>
                <p>
                  W przypadku pytań napisz na{" "}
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
                Cookie Policy
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Last updated: December 2, 2026
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <LegalCompanyInfo locale={locale} />
                <h2 className="text-lg font-bold text-gray-900">
                  1. What Are Cookies?
                </h2>
                <p>
                  Cookies are small text files stored on your device when you
                  visit a website. They help the site remember your preferences
                  and improve your browsing experience.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  2. How We Use Cookies
                </h2>
                <p>Momentum Logistics Services Sp. z o.o. uses cookies to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Ensure the website functions properly</li>
                  <li>Remember your preferences and settings</li>
                  <li>Analyze website traffic and usage patterns</li>
                  <li>Personalize your experience</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Types of Cookies We Use
                </h2>
                <p>
                  <strong>Essential Cookies:</strong> Necessary for the website
                  to function. They enable core features like security and
                  accessibility.
                </p>
                <p>
                  <strong>Analytics Cookies:</strong> Help us understand how
                  visitors interact with our website by collecting anonymous
                  data.
                </p>
                <p>
                  <strong>Preference Cookies:</strong> Remember your settings
                  and preferences for a better experience on future visits.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Managing Cookies
                </h2>
                <p>
                  Most browsers allow you to control cookies through settings.
                  You can delete existing cookies and block new ones. Please
                  note that disabling cookies may affect the functionality of
                  our website.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Third-Party Cookies
                </h2>
                <p>
                  We may use third-party services (e.g., analytics providers)
                  that set their own cookies. We do not control these cookies,
                  and their use is governed by the respective third-party
                  privacy policies.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Changes to This Policy
                </h2>
                <p>
                  We may update this Cookie Policy from time to time. Changes
                  will be posted on this page with a revised &quot;Last
                  updated&quot; date.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Contact Us
                </h2>
                <p>
                  If you have questions about our Cookie Policy, please contact
                  us at{" "}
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
