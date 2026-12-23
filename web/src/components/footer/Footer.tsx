import { COMPANY_LINKS, CONTACT, SERVICE_LINKS } from "./data";
import { FooterLogo, LegalRow, LinkColumn, SocialList } from "./parts";

const PHONE = { label: CONTACT.phoneDisplay, href: CONTACT.phoneHref };
const EMAIL = { label: CONTACT.email, href: CONTACT.emailHref };

/**
 * Stopka „Wstęga” (iteracja 4, wybrana 2026-12-21) – ta sama na „/” i w podglądzie /footer. Jasna karta, pod linkami
 * krajobraz z wstęgi z hero z drobnym ziarnem: strona kończy się tak, jak się zaczyna.
 */
export function FooterSection() {
  return (
    <footer className="ft">
      <div className="ft2-card">
        <div className="i4-container ft2-in">
          <div className="ft2-top">
            <div className="ft2-brand">
              <FooterLogo />
              <p>Strony, sklepy i&nbsp;aplikacje dla firm, które wolą zajmować się firmą.</p>
            </div>
            <LinkColumn title="Usługi" links={SERVICE_LINKS} />
            <LinkColumn title="Firma" links={COMPANY_LINKS} />
            <LinkColumn title="Kontakt" links={[PHONE, EMAIL]} />
            {/* Na końcu, bo na telefonie stoją pod kontaktem – klawiatura i czytnik ekranu idą w tej samej kolejności. */}
            <SocialList />
          </div>
          <LegalRow />
        </div>
        {/* Wstęga zajmuje to, co zostanie pod linkami – nigdy nie wchodzi na tekst. */}
        <div className="ft2-scene" aria-hidden="true">
          <span className="ft2-wave ft2-waveBack" />
          <span className="ft2-wave ft2-waveMid" />
          <span className="ft2-wave ft2-waveFront" />
          <span className="ft2-grain" />
        </div>
      </div>
    </footer>
  );
}
