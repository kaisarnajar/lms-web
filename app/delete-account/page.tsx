import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { BRAND_CONFIG } from "@/config/brand";

const pageUrl = `${BRAND_CONFIG.websiteUrl.replace(/\/$/, "")}/delete-account`;

export const metadata: Metadata = {
  title: "Delete Your Account",
  description: `How to delete your ${BRAND_CONFIG.name} account, and what happens to your data.`,
  alternates: { canonical: pageUrl },
};

const listClass = "mt-3 list-disc space-y-2 pl-6 text-muted";
const linkClass = "font-semibold text-primary underline";

// Google Play links here, so it must open without signing in.
export default function DeleteAccountInfoPage() {
  const { email } = BRAND_CONFIG.contact;
  const mailto = `mailto:${email}?subject=${encodeURIComponent("Delete my account")}`;

  return (
    <div className="bg-background">
      <PageHero
        title="Delete Your Account"
        description={`How to delete your ${BRAND_CONFIG.name} account from the website or the app, and what happens to your data.`}
      />
      <div className="page-shell space-y-8 py-10 sm:py-12">
        <section className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">On the website</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-muted">
            <li>
              Open the{" "}
              <Link href="/profile/delete-account" className={linkClass}>
                account deletion form
              </Link>{" "}
              and sign in if asked.
            </li>
            <li>Enter your password, or type DELETE if you sign in with Google.</li>
            <li>Confirm. Your account is deleted immediately and cannot be restored.</li>
          </ol>
        </section>

        <section className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">In the app</h2>
          <p className="mt-3 text-muted">
            Open the Account tab, choose &ldquo;Delete my account&rdquo; and confirm in the same way.
          </p>
        </section>

        <section className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">If you cannot sign in</h2>
          <p className="mt-3 text-muted">
            Write to{" "}
            <a href={mailto} className={linkClass}>
              {email}
            </a>{" "}
            from the e-mail address of the account and ask us to delete it. A parent or guardian can ask for a
            child&apos;s account.
          </p>
        </section>

        <section className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">What is deleted</h2>
          <ul className={listClass}>
            <li>Your name, e-mail address, password and profile photo</li>
            <li>Your father&apos;s name, date of birth, address and WhatsApp number</li>
            <li>Your sign-ins on every device, your cart, and applications still waiting for the academy</li>
            <li>Your name and contact details on fatwa questions and contact messages</li>
          </ul>
        </section>

        <section className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">What is kept</h2>
          <ul className={listClass}>
            <li>Payment records and receipts, because the academy must keep financial records</li>
            <li>Past book orders, including their delivery details</li>
            <li>Course records such as attendance and marks, no longer under your name</li>
            <li>The text of your fatwa questions, messages and reviews, no longer under your name</li>
          </ul>
          <p className="mt-4 text-muted">
            If a fee payment or book order is still being processed, you can delete the account once it is settled.
            See also our{" "}
            <Link href="/privacy-policy" className={linkClass}>
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
