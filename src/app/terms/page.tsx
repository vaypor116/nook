import type { Metadata } from "next";
import { LegalLayout } from "@/components/ui/LegalLayout";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The rules for using ${LEGAL.appName}.`,
};

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use">
      <section>
        <h2>1. What Nook is</h2>
        <p>
          {LEGAL.appName} is a social app for small groups of real people,
          called Nooks. Members share photos, clips, voice notes and thoughts,
          check in on their goals, and publish joint posts together. {LEGAL.appName}{" "}
          is run by {LEGAL.operator} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By
          creating an account or using the app you agree to these terms.
        </p>
      </section>

      <section>
        <h2>2. Who can use it</h2>
        <p>
          You must be at least <strong>{LEGAL.minimumAge} years old</strong>.
          You need to give us a real email address and keep your login private.
          You are responsible for what happens on your account.
        </p>
      </section>

      <section>
        <h2>3. Your content</h2>
        <ul>
          <li>You own what you post. You must have the right to share it.</li>
          <li>
            You give us permission to store, process and show your content to
            the people you choose (your Nook members, or everyone for public
            Nooks), only so we can run the app.
          </li>
          <li>
            Joint posts credit everyone who contributed. If you delete one of
            your drops, it also disappears from any post that used it.
          </li>
          <li>
            We do not sell your content and we do not run ads. Nook does not
            use AI to create content or recommend things to you.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Nooks and roles</h2>
        <p>
          The person who creates a Nook is its owner. Owners and editors decide
          who joins, who can post and what gets published. Each Nook is limited
          in size so it stays small and human. Owners are expected to keep
          their Nook respectful.
        </p>
      </section>

      <section>
        <h2>5. Rules</h2>
        <p>Do not use Nook to:</p>
        <ul>
          <li>post anything illegal, or anything that sexualises children (we report this to the authorities);</li>
          <li>harass, threaten, bully or hate on people;</li>
          <li>share nude or sexual content, or anyone&apos;s private images without consent;</li>
          <li>pretend to be someone else, or pass off other people&apos;s work as yours;</li>
          <li>spam, scam, or run bots or automated accounts;</li>
          <li>try to break, scrape or overload the service, or get into accounts that aren&apos;t yours.</li>
        </ul>
      </section>

      <section>
        <h2>6. Reporting and enforcement</h2>
        <p>
          Every post, drop, check-in and member can be reported, and you can
          block people so you no longer see their content. We may remove
          content, restrict features or close accounts that break these rules,
          and we may use automated tools to help detect spam, abuse and illegal
          material. If we take action we will try to tell you why.
        </p>
      </section>

      <section>
        <h2>7. Safety</h2>
        <p>
          Nook is not an emergency service. If you or someone else is in
          danger, contact your local emergency services.
        </p>
      </section>

      <section>
        <h2>8. This is an early version</h2>
        <p>
          Nook is being tested and improved. Features can change, and the
          service may sometimes be unavailable. We try hard to look after your
          content, but please keep your own copies of anything important.
        </p>
      </section>

      <section>
        <h2>9. Liability</h2>
        <p>
          To the extent the law allows, we provide Nook &ldquo;as is&rdquo; and
          are not responsible for losses that come from using it, or from what
          other users post. Nothing in these terms limits rights you have under
          the law that cannot be limited.
        </p>
      </section>

      <section>
        <h2>10. Ending your account</h2>
        <p>
          You can stop using Nook at any time. To delete your account and your
          data, email us at {LEGAL.supportEmail}.
        </p>
      </section>

      <section>
        <h2>11. Changes and governing law</h2>
        <p>
          We may update these terms and will show the new date above. If you
          keep using Nook after a change, you accept it. These terms are
          governed by the laws of {LEGAL.governingLaw}.
        </p>
      </section>

      <section>
        <h2>12. Contact</h2>
        <p>Questions or concerns: {LEGAL.supportEmail}</p>
      </section>
    </LegalLayout>
  );
}
