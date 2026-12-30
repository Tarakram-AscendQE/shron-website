import { Band } from "@/components/common/Band";
import { EssayBody } from "@/components/common/EssayBody";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Container } from "@/components/common/Layout";
import { Lead, Muted } from "@/components/common/Text";
import { config } from "@/config/env";
import { LEGAL_NAME, LOCATION } from "@/constants/site";

function EmailLink() {
  return <a href={`mailto:${config.email}`}>{config.email}</a>;
}

export default function PrivacyPage() {
  return (
    <>
      <Hero variant="solo">
        <Eyebrow>Privacy notice</Eyebrow>
        <h1>What this website collects, and why.</h1>
        <Lead wide>
          In short: only what you choose to send, used only to reply to you or to send what you asked for.
        </Lead>
        <Muted>Last updated: December 2026</Muted>
      </Hero>
      <Band tone="white">
        <Container style={{textAlign: "left"}}>
          <EssayBody >
            <h2>Who is responsible</h2>
            <p>
              {`This website is run by ${LEGAL_NAME}, ${LOCATION}. For any question about your personal information, write to `}
              <EmailLink />.
            </p>
            <h2>What is collected</h2>
            <p>
              <strong>Messages and applications.</strong> When you use the form on the Apply page, you send your name,
              email address, role, organization, country and time zone, your area of interest, and your message.
            </p>
            <p>
              <strong>Essay subscriptions.</strong> When you subscribe to essays, you send your email address.
            </p>
            <p>
              <strong>Technical records.</strong> The company that hosts this website keeps standard server records,
              such as IP address, browser type, and the time of a visit, to keep the site secure and working.
            </p>
            <p>This website does not use advertising cookies, tracking cookies, or analytics that identify you.</p>
            <h2>How it is used</h2>
            <p>
              Your information is used only for the purpose you gave it. That means replying to your message,
              considering your application or waitlist request, and arranging a program, advisory work, coaching, or a
              speaking engagement. If you subscribed, it also means sending you essays.
            </p>
            <p>
              It is not sold. It is not used for advertising. It is not passed to other organizations for their own use.
            </p>
            <h2>The legal basis</h2>
            <p>
              Where the law requires a legal basis, there are two. The first is that you asked for something, and your
              information is needed to respond. The second is your consent, which you give when you subscribe to essays.
              You can withdraw consent at any time.
            </p>
            <h2>Who else handles it</h2>
            <p>
              A small number of service providers process information on behalf of SHRON Ventures. They are the website
              host, the form service that delivers your message, the newsletter service that sends essays, and the email
              service. They may use it only to provide that service. Some of them may store information outside your
              country, including in India and the United States.
            </p>
            <h2>How long it is kept</h2>
            <p>
              Messages and applications are kept for up to 24 months after the last contact, and then deleted. If you
              join a program or begin advisory work, the records needed for that work, and for tax and legal duties, are
              kept for as long as the law requires. Subscription emails are kept until you unsubscribe.
            </p>
            <h2>Your choices and rights</h2>
            <p>
              You can ask to see the information held about you, to correct it, or to delete it. You can unsubscribe
              from essays at any time. Depending on where you live, you may have further rights. These come from laws
              such as the GDPR in Europe and the United Kingdom, the Digital Personal Data Protection Act in India, and
              state privacy laws in the United States. They include the right to complain to your data protection
              authority.
            </p>
            <p>
              To use any of these rights, write to <EmailLink />. You will receive a reply within 30 days.
            </p>
            <h2>Children</h2>
            <p>
              This website and its programs are for working professionals. They are not intended for anyone under 18.
            </p>
            <h2>Changes to this notice</h2>
            <p>If this notice changes, the new version will be published on this page with a new date.</p>
          </EssayBody>
        </Container>
      </Band>
    </>
  );
}
