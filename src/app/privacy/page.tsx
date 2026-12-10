import type { Metadata } from "next";
import { LegalLayout } from "@/components/ui/LegalLayout";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${LEGAL.appName} handles your information.`,
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <section>
        <h2>Our promise in one line</h2>
        <p>
          We collect what we need to run Nook, we don&apos;t sell it, we don&apos;t
          show ads, and we don&apos;t use AI to profile you or to decide what you
          see.
        </p>
      </section>

      <section>
        <h2>1. Who we are</h2>
        <p>
          {LEGAL.appName} is operated by {LEGAL.operator}. You can reach us at{" "}
          {LEGAL.supportEmail}.
        </p>
      </section>

      <section>
        <h2>2. What we collect</h2>
        <ul>
          <li>
            <strong>Account details:</strong> your email, name, username and
            profile photo. Passwords are handled by our authentication
            provider and are stored hashed, never in plain text.
          </li>
          <li>
            <strong>What you add:</strong> photos, clips, voice notes, text
            notes, check-ins, joint posts, lanterns (reactions), follows and
            Nook memberships.
          </li>
          <li>
            <strong>Safety information:</strong> reports you send and people
            you block.
          </li>
          <li>
            <strong>Technical data:</strong> basic logs such as IP address and
            device type that our hosting providers keep to run and secure the
            service, and small items stored on your device to keep you signed
            in and remember your theme.
          </li>
        </ul>
        <p>
          We do not use advertising trackers and we do not collect your
          contacts.
        </p>
      </section>

      <section>
        <h2>3. Who can see your content</h2>
        <ul>
          <li>
            <strong>Private Nooks:</strong> only members can see the Drop Zone,
            posts and check-ins.
          </li>
          <li>
            <strong>Public Nooks:</strong> joint posts can be seen by anyone
            who has the link, and the Nook appears in Discover. The Drop Zone
            and check-ins stay members-only.
          </li>
          <li>
            Check-ins are visible to the members of that Nook. Reports are
            visible only to the people who review them.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. How we use it</h2>
        <ul>
          <li>to run Nook: sign you in, show your Nooks, deliver your posts;</li>
          <li>to keep people safe: handle reports, stop spam and abuse;</li>
          <li>to improve the app, using aggregate numbers such as how many people use a feature.</li>
        </ul>
        <p>
          We may use automated security tools to detect spam, fake accounts
          and illegal material. We do not use AI to create content or to rank
          what you see.
        </p>
      </section>

      <section>
        <h2>5. Who we share it with</h2>
        <p>
          We use trusted service providers to run Nook: Supabase (database,
          file storage and sign-in), Vercel (hosting), and an email provider
          that sends sign-in and confirmation emails. They only process data
          for us. We may also share information when the law requires it or to
          protect people from serious harm. We never sell your data.
        </p>
      </section>

      <section>
        <h2>6. Keeping it and deleting it</h2>
        <p>
          We keep your information while your account is open. To delete your
          account and your content, email {LEGAL.supportEmail}. Some
          information may remain briefly in backups or where we must keep it
          for safety or legal reasons.
        </p>
      </section>

      <section>
        <h2>7. Your rights</h2>
        <p>
          You can ask to see, correct, export or delete your personal data. We
          aim to handle personal data in line with applicable data protection
          law, including the Nigeria Data Protection Act 2023. Email us and we
          will respond as soon as we can.
        </p>
      </section>

      <section>
        <h2>8. Age</h2>
        <p>
          Nook is for people aged {LEGAL.minimumAge} and over. If you believe a
          younger child is using it, tell us and we will act.
        </p>
      </section>

      <section>
        <h2>9. Security</h2>
        <p>
          We use access controls so private Nooks stay private, encrypted
          connections, and monitoring for abuse. No system is perfectly secure,
          so please use a strong, unique password.
        </p>
      </section>

      <section>
        <h2>10. Changes</h2>
        <p>
          If we change this policy we will update the date above and, for big
          changes, tell you in the app.
        </p>
      </section>
    </LegalLayout>
  );
}
