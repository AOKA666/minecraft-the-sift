// The contact page: the form is the page's tool and sits right under the
// hero — email, message, send — and the sections around it say what to write
// about and what this inbox cannot help with.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDate } from "@/lib/format";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import ContactForm from "./ContactForm";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const lastUpdated = (content.schema as { dateModified?: string } | undefined)?.dateModified;

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main" tabIndex={-1}>
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="display-line">{content.h1}</h1>
            <p className="hero-intro">{inline(content.heroText)}</p>
            {lastUpdated ? (
              <p className="table-note">
                {t.pageLastUpdated}{" "}
                <time dateTime={lastUpdated}>{formatDate(lastUpdated, locale)}</time>
              </p>
            ) : null}
          </div>
        </div>
        <ContactForm
          labels={{
            title: t.contactFormTitle,
            name: t.contactNameLabel,
            namePlaceholder: t.contactNamePlaceholder,
            email: t.contactEmailLabel,
            emailPlaceholder: t.contactEmailPlaceholder,
            message: t.contactMessageLabel,
            messagePlaceholder: t.contactMessagePlaceholder,
            submit: t.contactSubmit,
            working: t.contactWorking,
            done: t.contactDone,
            fail: t.contactFail,
            needEmail: t.contactNeedEmail,
            needMessage: t.contactNeedMessage,
            needName: t.contactNeedName,
          }}
        />
        {content.sections.map((section, index) =>
          renderContentSection(section, { content, words, locale, index }),
        )}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
