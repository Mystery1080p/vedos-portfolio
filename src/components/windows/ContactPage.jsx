import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Send,
} from "lucide-react";
import { useState } from "react";
import {
  contactProfile,
  getContactLinks,
} from "../../data/contact";

function ContactPage() {
  const [imageFailed, setImageFailed] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  const links = getContactLinks();

  const copyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setCopyStatus(
          "Please select and copy the email address shown above."
        );
        return;
      }

      await navigator.clipboard.writeText(contactProfile.email);
      setCopyStatus("Email address copied.");
    } catch {
      setCopyStatus(
        "Copy was unavailable. Please select the email address manually."
      );
    }
  };

  return (
    <div className="oxygen-contact">
      <header className="oxygen-contact-heading">
        <p className="oxygen-contact-eyebrow">
          OxygenOS correspondence
        </p>

        <h1>Let’s get in touch.</h1>

        <p className="oxygen-contact-intro">
          {contactProfile.message}
        </p>
      </header>

      <section
        className="oxygen-contact-card"
        aria-label="Contact Vedanth"
      >
        <div className="oxygen-contact-card-heading">
          <span className="oxygen-contact-mail-orb">
            <Mail size={27} aria-hidden="true" />
          </span>

          <div>
            <p>New conversation</p>
            <h2>Contact {contactProfile.name}</h2>
          </div>
        </div>

        <div className="oxygen-contact-card-body">
          <figure className="oxygen-contact-illustration">
            {imageFailed ? (
              <Mail
                size={72}
                strokeWidth={1}
                aria-hidden="true"
              />
            ) : (
              <img
                src={contactProfile.gif}
                alt=""
                onError={() => setImageFailed(true)}
              />
            )}

            <figcaption>
              A little hello can become something meaningful.
            </figcaption>
          </figure>

          <div className="oxygen-contact-details">
            <p className="oxygen-contact-field-label">To</p>

            <a
              className="oxygen-contact-email"
              href={links.gmail}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Compose an email to ${contactProfile.email} in Gmail, opens in a new tab`}
            >
              {contactProfile.email}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>

            <p className="oxygen-contact-description">
              For hiring enquiries, agency opportunities, or a
              conversation about a project.
            </p>

            <div className="oxygen-contact-actions">
              <a
                className="oxygen-contact-button"
                href={links.gmail}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Send size={17} aria-hidden="true" />
                Compose in Gmail
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>

            <div className="oxygen-contact-utilities">
              <button
                type="button"
                onClick={copyEmail}
              >
                {copyStatus === "Email address copied." ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                Copy email
              </button>

              <a href={links.mailto}>
                Use default email app
              </a>
            </div>

            <p
              className="oxygen-contact-copy-status"
              role="status"
              aria-live="polite"
            >
              {copyStatus}
            </p>

            <p className="oxygen-contact-provider-note">
              Opens a draft in your selected email service. You may
              need to sign in. Review your message before sending.
            </p>
          </div>
        </div>
      </section>

      <section
        className="oxygen-contact-github"
        aria-labelledby="oxygen-contact-github-title"
      >
        <div className="oxygen-contact-github-heading">
          {/* <Github size={23} aria-hidden="true" /> */}

          <div>
            <h2 id="oxygen-contact-github-title">
              Code and projects
            </h2>

            <p>My GitHub profile will be linked here when ready.</p>
          </div>
        </div>

        {contactProfile.githubUrl ? (
          <a
            className="oxygen-contact-button is-secondary"
            href={contactProfile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit GitHub
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <span className="oxygen-contact-coming-soon">
            GitHub — coming soon
          </span>
        )}
      </section>

      <footer className="oxygen-contact-footer">
        Thank you for taking a moment to connect.
      </footer>
    </div>
  );
}

export default ContactPage;