import React from "react";
import Link from "next/link";
import Container from "@/components/shared/container";
import {
  resolveLocalePage,
  type LocalePageProps,
} from "@/components/site/copy";
import { localePath } from "@/utils/site-locale";

/**
 * Localized Cancellations, Refunds and Complaints Policy page (`/en/refund-policy`, `/pl/refund-policy`).
 */
export default async function LocalizedRefundPolicyPage({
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
                Polityka anulacji, zwrotów i reklamacji
              </h1>
              <p className="text-sm text-gray-500 mb-8">
                Ostatnia aktualizacja: 2 grudnia 2026 r.
              </p>

              <div className="prose prose-gray max-w-none space-y-6 text-gray-700 text-sm leading-relaxed">
                <h2 className="text-lg font-bold text-gray-900">
                  1. Informacje o firmie
                </h2>
                <p>
                  Niniejsza polityka ma zastosowanie do usług wysyłkowych i
                  transportowych zamawianych w:
                </p>
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-1 text-gray-800">
                  <p className="font-bold text-gray-900">
                    Momentum Logistics Services Sp. z o.o.
                  </p>
                  <p>
                    Siedziba: ul. kpt. pilota Żwirki 17, 90-539 Łódź, Polska
                  </p>
                  <p>KRS: 0001197173 · NIP: 7272893300 · REGON: 542847107</p>
                  <p>
                    E-mail:{" "}
                    <a
                      href="mailto:info@momentumlogservices.com"
                      className="text-brand-blue hover:underline"
                    >
                      info@momentumlogservices.com
                    </a>
                  </p>
                  <p>
                    Telefon:{" "}
                    <a
                      href="tel:+48579306288"
                      className="text-brand-blue hover:underline"
                    >
                      +48 579 306 288
                    </a>
                  </p>
                  <p>
                    Strona internetowa:{" "}
                    <a
                      href="https://www.momentumlogservices.com/"
                      className="text-brand-blue hover:underline"
                    >
                      https://www.momentumlogservices.com/
                    </a>
                  </p>
                </div>
                <p>
                  Momentum świadczy usługi transportowe bezpośrednio oraz za
                  pośrednictwem zewnętrznych partnerów kurierskich i
                  logistycznych. Większość przesyłek realizowana jest obecnie za
                  pośrednictwem naszych sieci partnerskich.
                </p>
                <p>
                  W sprawach anulacji, zwrotów, problemów z rezerwacją oraz
                  reklamacji przesyłek klienci powinni kontaktować się z
                  Momentum. Jeżeli w realizację zaangażowany jest przewoźnik
                  partnerski, koordynujemy postępowanie wyjaśniające i
                  reklamacyjne z tym przewoźnikiem.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  2. Anulacja przed odbiorem przesyłki
                </h2>
                <p>
                  Klienci mogą anulować rezerwację przesyłki i otrzymać pełny
                  zwrot środków bez opłaty za anulację, pod warunkiem spełnienia
                  obu poniższych warunków:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    Momentum otrzyma prośbę o anulację przed planowaną godziną
                    odbioru; oraz
                  </li>
                  <li>
                    Przesyłka nie została jeszcze odebrana ani przekazana
                    przewoźnikowi.
                  </li>
                </ul>
                <p>
                  Jeżeli rezerwacja określa przedział czasowy (okno) odbioru,
                  prośba o anulację musi zostać otrzymana przed rozpoczęciem
                  tego okna.
                </p>
                <p>
                  O zachowaniu terminu decyduje chwila otrzymania zgłoszenia
                  przez Momentum, a nie chwila jego przetworzenia przez nasz
                  zespół.
                </p>
                <p>
                  Wygenerowanie etykiety wysyłkowej nie pozbawia prawa do
                  pełnego zwrotu, jeżeli powyższe warunki zostały spełnione.
                </p>
                <p>
                  Po wysłaniu prośby o anulację klient nie może przekazać paczki
                  przewoźnikowi, chyba że następnie uzgodni z Momentum realizację
                  zlecenia.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  3. Jak zgłosić anulację lub zmianę rezerwacji
                </h2>
                <p>
                  Wyślij wiadomość na adres{" "}
                  <a
                    href="mailto:info@momentumlogservices.com"
                    className="text-brand-blue hover:underline"
                  >
                    info@momentumlogservices.com
                  </a>{" "}
                  i podaj:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Imię i nazwisko lub nazwę firmy.</li>
                  <li>Numer rezerwacji.</li>
                  <li>Numer śledzenia przesyłki, jeżeli jest dostępny.</li>
                  <li>Planowaną datę i godzinę odbioru.</li>
                  <li>
                    Jednoznaczne oświadczenie o chęci anulacji lub zmiany
                    rezerwacji.
                  </li>
                </ul>
                <p>
                  Pomoc można uzyskać również telefonicznie pod numerem{" "}
                  <a
                    href="tel:+48579306288"
                    className="text-brand-blue hover:underline"
                  >
                    +48 579 306 288
                  </a>
                  . Wynik anulacji potwierdzamy drogą elektroniczną.
                </p>
                <p>
                  Zmiany daty odbioru, adresów, wymiarów, wagi paczki lub rodzaju
                  usługi mogą wymagać ponownej wyceny albo anulacji i ponownej
                  rezerwacji. Wszelkie różnice w cenie zostaną wyjaśnione przed
                  wyrażeniem zgody przez klienta.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Anulacja w terminie odbioru lub po odbiorze
                </h2>
                <p>
                  Jeżeli prośba o anulację wpłynie w terminie planowanego
                  odbioru lub po jego upływie, możliwość anulacji oraz ewentualny
                  zwrot zależą od statusu usługi, wykonanych już czynności oraz
                  obowiązujących przepisów prawa.
                </p>
                <p>
                  Wyjaśnimy każde proponowane potrącenie oraz jego podstawę
                  prawną lub umowną. Nie nakładamy żadnych nieujawnionych opłat
                  za anulację ani opłat administracyjnych.
                </p>
                <p>
                  Jeżeli paczka została już odebrana, jej zatrzymanie,
                  przekierowanie lub zwrot zależy od jej aktualnej lokalizacji i
                  możliwości operacyjnych przewoźnika.
                </p>
                <p>
                  Przedstawimy dostępne opcje oraz wszelkie dopuszczalne prawem
                  opłaty dodatkowe. Tam, gdzie wymagana jest zgoda klienta,
                  uzyskamy ją przed zleceniem dodatkowej płatnej usługi.
                </p>
                <p>
                  Odbiór paczki nie wyłącza prawa klienta do złożenia reklamacji
                  z tytułu nienależytego wykonania usługi ani do uzyskania
                  zwrotu lub odszkodowania przewidzianego prawem.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Niezrealizowane odbiory i niedostępne usługi
                </h2>
                <p>
                  Jeżeli zaplanowany odbiór nie doszedł do skutku, skontaktuj
                  się z Momentum, podając numer rezerwacji. Zbadamy sprawę i
                  przedstawimy dostępne opcje, w tym zmianę terminu odbioru lub
                  anulację.
                </p>
                <p>
                  Jeżeli Momentum lub jego partner nie może wykonać zamówionej
                  usługi, powiadomimy klienta i zaproponujemy odpowiednie
                  rozwiązanie. Nie zastąpimy usługi usługą istotnie inną bez
                  zgody klienta.
                </p>
                <p>
                  W razie anulacji rezerwacji z powodu niemożności wykonania
                  uzgodnionej usługi, wpłaty za niewykonaną usługę podlegają
                  zwrotowi. Dodatkowe uprawnienia ustawowe pozostają bez zmian.
                </p>
                <p>
                  Jeżeli odbiór nie powiódł się z powodu podania błędnych danych
                  przez klienta, nieprzygotowania paczki lub niespełnienia
                  ujawnionych wymogów usługi, wyjaśnimy dostępne opcje oraz
                  ewentualne uzasadnione prawnie opłaty.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Realizacja zwrotów
                </h2>
                <p>
                  W przypadku anulacji kwalifikujących się do pełnego zwrotu na
                  podstawie punktu 2, Momentum dokona zwrotu bez zbędnej zwłoki,
                  nie później niż w terminie 14 dni kalendarzowych od otrzymania
                  prośby o anulację.
                </p>
                <p>
                  Pozostałe zwroty realizowane są w obowiązującym terminie
                  ustawowym lub terminie potwierdzonym na piśmie, bez
                  ograniczania bezwzględnie obowiązujących praw klienta.
                </p>
                <p>
                  Zwroty dokonywane są co do zasady przy użyciu pierwotnej
                  metody płatności. W przypadku płatności przez PayU zlecimy
                  zwrot w ramach pierwotnej transakcji, o ile jest to obsługiwane.
                </p>
                <p>
                  Inna metoda zwrotu zostanie zastosowana wyłącznie za zgodą
                  klienta i bez dodatkowych opłat za zwrot.
                </p>
                <p>
                  Kwotę zwrotu i szczegóły realizacji potwierdzimy e-mailem. Bank
                  lub dostawca usług płatniczych klienta może wymagać dodatkowego
                  czasu na zaksięgowanie środków.
                </p>
                <p>
                  Żaden zwrot należny prawnie od Momentum nie zostanie
                  uzależniony wyłącznie od uzyskania przez nas rekompensaty od
                  partnera transportowego.
                </p>
                <p>
                  Podwójne płatności i nadpłaty zostaną sprawdzone, a każda
                  nadpłacona kwota zostanie zwrócona.
                </p>
                <p>
                  Zwrot opłat za przesyłkę jest odrębny od odszkodowania za
                  utratę lub uszkodzenie zawartości przesyłki.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Ustawowe prawo odstąpienia od umowy
                </h2>
                <p>
                  Uprawnienie do anulacji opisane w punkcie 2 obowiązuje
                  niezależnie od ustawowego prawa odstąpienia od umowy.
                </p>
                <p>
                  Jeżeli ustawa o prawach konsumenta przyznaje prawo odstąpienia,
                  uprawniony klient może odstąpić od umowy zawartej na odległość
                  w terminie 14 dni od jej zawarcia bez podawania przyczyny.
                </p>
                <p>
                  Aby odstąpić od umowy, wyślij jednoznaczne oświadczenie na nasz
                  adres e-mail lub adres pocztowy, wskazując rezerwację oraz
                  swoją decyzję. Nie jest wymagany żaden szczególny formularz.
                </p>
                <p>
                  Na podstawie art. 38 ust. 1 pkt 12 ustawy o prawach konsumenta
                  ustawowe prawo odstąpienia może być wyłączone w przypadku umów
                  o przewóz rzeczy, jeżeli w umowie oznaczono dzień lub okres
                  świadczenia usługi. Każde mające zastosowanie wyłączenie
                  zostanie ujawnione przed rezerwacją i nie będzie automatycznie
                  stosowane do odrębnej usługi niespełniającej jego warunków.
                </p>
                <p>
                  Jeżeli prawo odstąpienia przysługuje, a klient wyraźnie zażądał
                  rozpoczęcia świadczenia przed upływem terminu do odstąpienia,
                  może być należna proporcjonalna zapłata za świadczenia
                  spełnione do chwili odstąpienia wyłącznie przy spełnieniu
                  wymogów ustawowych.
                </p>
                <p>
                  Utrata prawa odstąpienia po pełnym wykonaniu usługi następuje
                  wyłącznie po uzyskaniu wymaganej uprzedniej zgody,
                  poinformowaniu i potwierdzeniu przez klienta.
                </p>
                <p>
                  W przypadku skutecznego ustawowego odstąpienia zwrot środków
                  nastąpi bez zbędnej zwłoki, w ciągu 14 dni od otrzymania
                  oświadczenia o odstąpieniu, z zastrzeżeniem ewentualnej
                  uzasadnionej prawnie opłaty proporcjonalnej.
                </p>
                <p>
                  Właściwa ochrona konsumencka obejmuje również uprawnionych
                  przedsiębiorców jednoosobowych (JDG) w zakresie wymaganym
                  przepisami prawa.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. Jak złożyć reklamację
                </h2>
                <p>
                  Reklamacje należy zgłaszać bezpośrednio do Momentum, w tym w
                  sprawach dotyczących:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Rezerwacji przesyłki lub płatności.</li>
                  <li>Niezrealizowanych odbiorów lub opóźnień w doręczeniu.</li>
                  <li>
                    Zaginionych, brakujących lub uszkodzonych przesyłek.
                  </li>
                  <li>Błędnych opłat lub obsługi zwrotów.</li>
                  <li>Innych nieprawidłowości w uzgodnionej usłudze.</li>
                </ul>
                <p>Reklamacje można składać:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    E-mailem:{" "}
                    <a
                      href="mailto:info@momentumlogservices.com"
                      className="text-brand-blue hover:underline"
                    >
                      info@momentumlogservices.com
                    </a>
                  </li>
                  <li>
                    Pocztą: Momentum Logistics Services Sp. z o.o., ul. kpt.
                    pilota Żwirki 17, 90-539 Łódź, Polska
                  </li>
                  <li>
                    Telefonicznie:{" "}
                    <a
                      href="tel:+48579306288"
                      className="text-brand-blue hover:underline"
                    >
                      +48 579 306 288
                    </a>
                  </li>
                </ul>
                <p>W miarę dostępności prosimy o dołączenie:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Imienia i nazwiska oraz danych kontaktowych.</li>
                  <li>Numeru rezerwacji i numeru śledzenia.</li>
                  <li>Istotnych dat odbioru i doręczenia.</li>
                  <li>Opisu problemu.</li>
                  <li>Oczekiwanego rozwiązania oraz kwoty roszczenia.</li>
                  <li>
                    Odpowiednich zdjęć, potwierdzeń płatności lub korespondencji.
                  </li>
                </ul>
                <p>
                  W przypadku utraty lub uszkodzenia prosimy o opis zawartości
                  oraz dowód jej wartości, jeśli jest dostępny.
                </p>
                <p>
                  Klienci nie muszą wcześniej kontaktować się z przewoźnikiem
                  partnerskim. Momentum skoordynuje sprawę z przewoźnikiem i
                  wskaże, czy wymagane jest upoważnienie, oświadczenie lub inne
                  działanie ze strony nadawcy lub odbiorcy.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  9. Uszkodzone, zagubione lub opóźnione przesyłki
                </h2>
                <p>Problemy z przesyłką należy zgłaszać jak najszybciej.</p>
                <p>
                  Jeżeli uszkodzenie jest widoczne przy doręczeniu, w miarę
                  możliwości należy sporządzić protokół szkody z doręczającym
                  przewoźnikiem. Prosimy o sfotografowanie paczki, etykiety,
                  opakowania i uszkodzonej zawartości oraz zachowanie ich do
                  oględzin, jeśli jest to praktycznie możliwe.
                </p>
                <p>
                  Niektóre usługi podlegają szczególnym przepisom pocztowym lub
                  przewozowym, w tym konwencjom międzynarodowym, które mogą
                  przewidywać odrębne terminy zgłoszeń, dowodów i roszczeń.
                  Właściwe wymogi udostępniane są w warunkach danej usługi.
                </p>
                <p>
                  Nasza prośba o szybkie zgłoszenie nie wprowadza dodatkowego
                  ogólnego terminu pozbawiającego praw przysługujących z mocy
                  prawa.
                </p>
                <p>
                  Momentum zbada reklamację i skontaktuje się z właściwym
                  partnerem. Korzystanie z partnera nie wyłącza automatycznie
                  własnej odpowiedzialności prawnej ani umownej Momentum.
                </p>
                <p>
                  Odszkodowanie oceniane jest na podstawie obowiązujących
                  przepisów, uzgodnionych warunków usługi oraz ewentualnie
                  wykupionej dodatkowej ochrony przesyłki. Sama deklaracja
                  wartości przesyłki nie oznacza wykupienia pełnego
                  ubezpieczenia.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  10. Rozpatrywanie reklamacji i decyzje
                </h2>
                <p>
                  Potwierdzimy otrzymanie reklamacji oraz zwrócimy się o
                  dodatkowe informacje, jeżeli będą rozsądnie potrzebne do jej
                  oceny.
                </p>
                <p>
                  W przypadku reklamacji konsumenckich objętych art. 7a ustawy o
                  prawach konsumenta udzielimy merytorycznej odpowiedzi w
                  terminie 14 dni kalendarzowych od dnia jej otrzymania. Mają
                  zastosowanie skutki prawne nieudzielenia odpowiedzi w tym
                  terminie.
                </p>
                <p>
                  Jeżeli reklamacja podlega szczególnym przepisom pocztowym lub
                  transportowym, stosuje się ich procedurę i terminy. Przykładowo
                  operatorzy pocztowi mają co do zasady 30 dni na odpowiedź na
                  reklamację usługi pocztowej.
                </p>
                <p>
                  Poinformujemy, która procedura ma zastosowanie. Trwające
                  postępowanie u partnera nie przedłuża automatycznie
                  ustawowego terminu odpowiedzi Momentum.
                </p>
                <p>
                  Decyzję przekażemy e-mailem lub na innym trwałym nośniku;
                  będzie ona zawierać:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Informację o uznaniu lub odrzuceniu reklamacji.</li>
                  <li>Uzasadnienie decyzji.</li>
                  <li>
                    Informację o zwrocie, odszkodowaniu lub działaniu
                    naprawczym.
                  </li>
                  <li>Szczegóły dotyczące wypłaty środków.</li>
                  <li>Dostępne opcje ponownego rozpatrzenia lub odwołania.</li>
                </ul>

                <h2 className="text-lg font-bold text-gray-900">
                  11. Dalsze środki ochrony prawnej
                </h2>
                <p>
                  Klienci niezgadzający się z decyzją mogą poprosić o ponowne
                  rozpatrzenie sprawy i przedstawić dodatkowe dowody. Nie
                  ogranicza to ustawowych środków ochrony prawnej.
                </p>
                <p>
                  Konsumenci mogą skorzystać z pomocy miejskiego lub powiatowego
                  rzecznika konsumentów albo właściwego podmiotu pozasądowego
                  rozwiązywania sporów (ADR). Spory dotyczące usług pocztowych
                  mogą podlegać kompetencji Prezesa Urzędu Komunikacji
                  Elektronicznej (UKE).
                </p>
                <p>
                  Klienci zachowują prawo do dochodzenia roszczeń przed sądem
                  właściwym zgodnie z obowiązującym prawem.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  12. Ochrona praw klienta
                </h2>
                <p>
                  Żadne postanowienie niniejszej polityki nie wyłącza ani nie
                  ogranicza bezwzględnie obowiązujących praw wynikających z
                  prawa polskiego lub międzynarodowych przepisów przewozowych.
                </p>
                <p>
                  Warunki partnerów obowiązują wyłącznie w zakresie, w jakim
                  stanowią część danej umowy i są prawnie wiążące.
                </p>
                <p>
                  Zmiany niniejszej polityki nie ograniczają wstecznie praw
                  przysługujących do wcześniej dokonanych rezerwacji.
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-6">
                <Link
                  href={localePath(locale, "/terms")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Regulamin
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
                    Registered office: ul. kpt. pilota Żwirki 17, 90-539 Łódź,
                    Poland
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
                  Momentum provides transport services directly and through
                  external courier and logistics partners. Most shipments are
                  currently fulfilled through our partner networks.
                </p>
                <p>
                  Customers should contact Momentum regarding cancellations,
                  refunds, booking problems and shipment complaints. Where a
                  partner carrier is involved, we coordinate the investigation
                  and claim with that carrier.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  2. Cancellation before pickup
                </h2>
                <p>
                  Customers may cancel their shipment booking and receive a full
                  refund, without a cancellation fee, provided that both
                  conditions are met:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    Momentum receives the cancellation request before the
                    scheduled pickup time; and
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
                  submitted before the cancellation deadline, rather than the
                  time our team processes it.
                </p>
                <p>
                  Creating a shipping label does not remove eligibility for a
                  full refund where these conditions are satisfied.
                </p>
                <p>
                  After submitting a cancellation request, customers must not
                  hand the package to the carrier unless they subsequently agree
                  with Momentum to proceed.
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
                    A clear statement that you wish to cancel or change the
                    booking.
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
                  for assistance. We will confirm the cancellation outcome by
                  email.
                </p>
                <p>
                  Changes to collection dates, addresses, package dimensions,
                  weight or service type may require a revised quotation or
                  cancellation and rebooking. Any price difference will be
                  explained before the customer agrees to proceed.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  4. Cancellation at or after the pickup time
                </h2>
                <p>
                  Where a cancellation request is received at or after the
                  scheduled pickup time, eligibility for cancellation and any
                  refund will depend on the service status, work already
                  performed and applicable law.
                </p>
                <p>
                  We will explain any proposed deduction and its legal or
                  contractual basis. No undisclosed cancellation or
                  administration fee will be imposed.
                </p>
                <p>
                  If the package has already been collected, stopping,
                  redirecting or returning it may depend on its location and the
                  carrier&apos;s operational capabilities.
                </p>
                <p>
                  We will explain the available options and any lawful
                  additional charges. Where customer agreement is required, we
                  will obtain it before arranging an additional chargeable
                  service.
                </p>
                <p>
                  Collection does not remove the customer&apos;s right to
                  complain about defective performance or obtain any refund or
                  compensation required by law.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  5. Missed collections and unavailable services
                </h2>
                <p>
                  If a scheduled collection does not take place, contact
                  Momentum with your booking reference. We will investigate and
                  explain the options, including rescheduling or cancellation
                  where appropriate.
                </p>
                <p>
                  Where Momentum or its partner cannot provide the booked
                  service, we will notify the customer and offer an appropriate
                  solution. A materially different service will not be
                  substituted without the customer&apos;s agreement.
                </p>
                <p>
                  If the booking is cancelled because the agreed service cannot
                  be provided, payments for the unperformed service will be
                  refunded. Any additional statutory remedies remain available.
                </p>
                <p>
                  Where collection fails because the customer supplied incorrect
                  information, the package was not ready, or the shipment did
                  not meet disclosed service requirements, we will explain the
                  available options and any lawful charges.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  6. Refund processing
                </h2>
                <p>
                  For cancellations qualifying for a full refund under Section
                  2, Momentum will issue the refund without undue delay and no
                  later than 14 calendar days after receiving the cancellation
                  request.
                </p>
                <p>
                  Other refunds will be processed within the applicable legal
                  deadline or the timeframe confirmed in writing, without
                  limiting mandatory customer rights.
                </p>
                <p>
                  Refunds will normally be made using the original payment
                  method. For payments made through PayU, we will arrange the
                  refund against the original transaction where supported.
                </p>
                <p>
                  An alternative refund method will be used only with the
                  customer&apos;s agreement and without an additional refund
                  charge.
                </p>
                <p>
                  We will confirm the refund amount and processing details by
                  email. The customer&apos;s bank or payment provider may
                  require additional processing time before the credit appears.
                </p>
                <p>
                  Any refund legally owed by Momentum will not be made
                  conditional solely on our receiving reimbursement from a
                  transport partner.
                </p>
                <p>
                  Duplicate payments and overpayments will be investigated and
                  any excess amount received will be returned.
                </p>
                <p>
                  A refund of shipment charges is separate from compensation for
                  lost or damaged contents.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  7. Statutory right of withdrawal
                </h2>
                <p>
                  The cancellation benefit in Section 2 applies independently of
                  any statutory right of withdrawal.
                </p>
                <p>
                  Where the Polish Consumer Rights Act grants a right of
                  withdrawal, an eligible customer may withdraw from an online
                  service contract within 14 days of its conclusion without
                  giving a reason.
                </p>
                <p>
                  To withdraw, send a clear statement to our email or postal
                  address identifying the booking and your decision. No
                  particular form is required.
                </p>
                <p>
                  Under Article 38(1)(12) of the Consumer Rights Act, the
                  statutory withdrawal right may be excluded for contracts for
                  the carriage of goods where a specific date or period of
                  performance is agreed. Any applicable exclusion will be
                  disclosed before booking and will not automatically be applied
                  to a separate service that does not meet its conditions.
                </p>
                <p>
                  Where withdrawal rights apply and the customer expressly
                  requests performance before the withdrawal period ends, a
                  proportionate charge for services already performed may be
                  payable only where the statutory requirements have been met.
                </p>
                <p>
                  Loss of the withdrawal right following full performance
                  applies only where the required prior consent, information and
                  acknowledgement have been obtained.
                </p>
                <p>
                  For valid statutory withdrawal, refunds will be made without
                  undue delay and within 14 days of receiving the withdrawal
                  statement, subject to any lawful proportionate charge.
                </p>
                <p>
                  Applicable consumer protections also extend to qualifying sole
                  traders where required by law.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  8. How to submit a complaint
                </h2>
                <p>
                  Customers should report complaints directly to Momentum,
                  including problems concerning:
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
                    By post: Momentum Logistics Services Sp. z o.o., ul. kpt.
                    pilota Żwirki 17, 90-539 Łódź, Poland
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
                  <li>
                    Relevant photographs, payment records or correspondence.
                  </li>
                </ul>
                <p>
                  For loss or damage, include a description of the contents and
                  evidence of their value where available.
                </p>
                <p>
                  Customers do not need to contact the partner carrier first.
                  Momentum will coordinate the matter with the carrier and
                  explain if any authorisation, declaration or other action is
                  needed from the sender or recipient.
                </p>

                <h2 className="text-lg font-bold text-gray-900">
                  9. Damaged, missing or delayed shipments
                </h2>
                <p>Report shipment problems as soon as possible.</p>
                <p>
                  Where damage is visible at delivery, record it with the
                  delivering carrier where reasonably possible. Photograph the
                  package, label, packaging and damaged contents, and retain
                  them where reasonably practical for inspection.
                </p>
                <p>
                  Some services are governed by special postal or transport
                  rules, including international conventions, which may impose
                  specific notice, evidence and claim deadlines. Applicable
                  requirements will be provided with the relevant service
                  conditions.
                </p>
                <p>
                  Our request for prompt reporting does not create an additional
                  blanket deadline that removes rights otherwise available by
                  law.
                </p>
                <p>
                  Momentum will investigate the complaint and liaise with the
                  relevant partner. Using a partner does not automatically
                  exclude Momentum&apos;s own legal or contractual
                  responsibility.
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
                  We will acknowledge receipt and request any further
                  information reasonably necessary to assess the complaint.
                </p>
                <p>
                  For consumer complaints governed by Article 7a of the Consumer
                  Rights Act, we will provide a substantive response within 14
                  calendar days of receipt. The legal consequences of failing to
                  respond within that period apply.
                </p>
                <p>
                  Where special postal or transport legislation governs a
                  complaint, its specific procedure and deadlines apply. For
                  example, postal operators generally have 30 days to respond to
                  postal-service complaints.
                </p>
                <p>
                  We will explain which procedure applies. A pending partner
                  investigation does not automatically extend a mandatory
                  deadline for Momentum&apos;s own response.
                </p>
                <p>
                  Our decision will be provided by email or another durable
                  medium and will explain:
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
                  Customers who disagree with a decision may request a review
                  and submit additional evidence. This does not restrict
                  statutory remedies.
                </p>
                <p>
                  Consumers may seek assistance from a municipal or district
                  consumer ombudsman or an appropriate alternative
                  dispute-resolution body. Postal-service disputes may fall
                  within the competence of the President of the Office of
                  Electronic Communications (UKE).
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
                  Partner conditions apply only where they form part of the
                  relevant contract and are legally enforceable.
                </p>
                <p>
                  Changes to this policy will not retrospectively reduce rights
                  attached to existing bookings.
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-6">
                <Link
                  href={localePath(locale, "/terms")}
                  className="text-sm font-bold text-brand-blue hover:underline"
                >
                  Terms and Conditions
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
