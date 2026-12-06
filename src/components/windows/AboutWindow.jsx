import { useId, useRef, useState } from "react";
import { aboutProfile } from "../../data/about";
import "../../styles/about.css";
import ContactPage from "./ContactPage";
import "../../styles/contact.css";
import { useSystemStore } from "../../store/useSystemStore";

function ArticleGif({ src, caption, className = "" }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`oxygen-wiki-figure ${className}`}>
      <div className="oxygen-wiki-gif-frame">
        {failed ? (
          <div className="oxygen-wiki-image-fallback">
            Illustration unavailable
          </div>
        ) : (
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
      </div>

      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function AboutWindow() {
  const articleRef = useRef(null);
  const idPrefix = useId();
  const [showContents, setShowContents] = useState(true);
    
  const activeTab = useSystemStore((state) => state.aboutActiveTab);
const setActiveTab = useSystemStore(
  (state) => state.setAboutActiveTab
);

const activateTab = (tab, moveFocus = false) => {
  setActiveTab(tab);

  if (moveFocus) {
    document
      .getElementById(`${idPrefix}-tab-${tab}`)
      ?.focus();
  }
};

const handleTabKeyDown = (event) => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();

    activateTab(
      activeTab === "profile" ? "contact" : "profile",
      true
    );
  }

  if (event.key === "Home") {
    event.preventDefault();
    activateTab("profile", true);
  }

  if (event.key === "End") {
    event.preventDefault();
    activateTab("contact", true);
  }
};

  const sections = [
    { key: "introduction", label: "Introduction" },
    { key: "education", label: "Education" },
    { key: "tools", label: "Tools and experience" },
    { key: "thanks", label: "A note to visitors" },
  ];

  const sectionId = (key) => `${idPrefix}-${key}`;

  const moveToSection = (key) => {
    const container = articleRef.current;
    const target = document.getElementById(sectionId(key));

    if (!container || !target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    container.scrollTo({
      top:
        container.scrollTop +
        targetRect.top -
        containerRect.top -
        18,
      behavior: "auto",
    });

    target.focus({ preventScroll: true });
  };

  return (
    <div className="oxygen-wiki">
      <header className="oxygen-wiki-toolbar">
  <div
    className="oxygen-wiki-tabs"
    role="tablist"
    aria-label="Profile and contact"
    onKeyDown={handleTabKeyDown}
  >
    <button
      id={`${idPrefix}-tab-profile`}
      type="button"
      role="tab"
      aria-selected={activeTab === "profile"}
      aria-controls={`${idPrefix}-panel-profile`}
      tabIndex={activeTab === "profile" ? 0 : -1}
      className={`oxygen-wiki-tab ${
        activeTab === "profile" ? "is-active" : ""
      }`}
      onClick={() => activateTab("profile")}
    >
      Profile
    </button>

    <button
      id={`${idPrefix}-tab-contact`}
      type="button"
      role="tab"
      aria-selected={activeTab === "contact"}
      aria-controls={`${idPrefix}-panel-contact`}
      tabIndex={activeTab === "contact" ? 0 : -1}
      className={`oxygen-wiki-tab ${
        activeTab === "contact" ? "is-active" : ""
      }`}
      onClick={() => activateTab("contact")}
    >
      Contact Me
    </button>
  </div>

  <span className="oxygen-wiki-toolbar-note">
    OxygenOS / {activeTab === "profile" ? "About Me" : "Contact Me"}
  </span>
</header>

      <article
  id={`${idPrefix}-panel-profile`}
  className="oxygen-wiki-article"
  ref={articleRef}
  role="tabpanel"
  aria-labelledby={`${idPrefix}-tab-profile`}
  tabIndex={0}
  hidden={activeTab !== "profile"}
>
        <header className="oxygen-wiki-page-heading">
          <p className="oxygen-wiki-kicker">
            The personal encyclopedia of OxygenOS
          </p>

          <h1 id={`${idPrefix}-title`}>{aboutProfile.name}</h1>

          <p className="oxygen-wiki-subtitle">
            From OxygenOS, a personal portfolio environment.
          </p>
        </header>

        <div className="oxygen-wiki-layout">
          <div className="oxygen-wiki-main">
            <nav
              className="oxygen-wiki-contents"
              aria-label="About Me contents"
            >
              <div className="oxygen-wiki-contents-heading">
                <h2>Contents</h2>

                <button
                  type="button"
                  className="oxygen-wiki-link"
                  aria-expanded={showContents}
                  aria-controls={`${idPrefix}-contents`}
                  onClick={() => setShowContents((value) => !value)}
                >
                  [{showContents ? "hide" : "show"}]
                </button>
              </div>

              {showContents && (
                <ol id={`${idPrefix}-contents`}>
                  {sections.map((section) => (
                    <li key={section.key}>
                      <button
                        type="button"
                        className="oxygen-wiki-link"
                        onClick={() => moveToSection(section.key)}
                      >
                        {section.label}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </nav>

            <section
              className="oxygen-wiki-section"
              aria-labelledby={sectionId("introduction")}
            >
              <h2
                id={sectionId("introduction")}
                tabIndex={-1}
              >
                Introduction
              </h2>

              <p>{aboutProfile.introduction}</p>
            </section>

            <section
              className="oxygen-wiki-section"
              aria-labelledby={sectionId("education")}
            >
              <h2
                id={sectionId("education")}
                tabIndex={-1}
              >
                Education
              </h2>

              <div className="oxygen-wiki-section-layout">
                <p>{aboutProfile.education}</p>

                <ArticleGif
                  src={aboutProfile.gifs.education}
                  caption="Education and ongoing learning."
                  className="oxygen-wiki-section-figure"
                />
              </div>
            </section>

            <section
              className="oxygen-wiki-section"
              aria-labelledby={sectionId("tools")}
            >
              <h2
                id={sectionId("tools")}
                tabIndex={-1}
              >
                Tools and experience
              </h2>

              <p>{aboutProfile.experience}</p>

              <div className="oxygen-wiki-section-layout">
                <dl className="oxygen-wiki-tools">
                  {aboutProfile.toolGroups.map((group) => (
                    <div key={group.title}>
                      <dt>{group.title}</dt>
                      <dd>{group.tools.join(" · ")}</dd>
                    </div>
                  ))}
                </dl>

                <ArticleGif
                  src={aboutProfile.gifs.tools}
                  caption="Tools used throughout my learning and development."
                  className="oxygen-wiki-section-figure"
                />
              </div>
            </section>

            <section
              className="oxygen-wiki-section"
              aria-labelledby={sectionId("thanks")}
            >
              <h2
                id={sectionId("thanks")}
                tabIndex={-1}
              >
                A note to visitors
              </h2>

              <div className="oxygen-wiki-thanks">
                <p>{aboutProfile.thanks}</p>
                <p className="oxygen-wiki-signature">
                  — {aboutProfile.name}
                </p>
              </div>
            </section>
          </div>

          <aside
            className="oxygen-wiki-infobox"
            aria-label="Profile summary"
          >
            <h2>{aboutProfile.name}</h2>

            <ArticleGif
              src={aboutProfile.gifs.welcome}
              caption="Welcome to my corner of the web."
              className="oxygen-wiki-profile-figure"
            />

            <p className="oxygen-wiki-role">
              {aboutProfile.role}
            </p>

            <h3>Personal information</h3>

            <dl className="oxygen-wiki-facts">
              {aboutProfile.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <footer className="oxygen-wiki-footer">
          <p>
            Personal profile written for OxygenOS. This page is not
            affiliated with Wikipedia.
          </p>

          <button
            type="button"
            className="oxygen-wiki-link"
            onClick={() => {
              articleRef.current?.scrollTo({
                top: 0,
                behavior: "auto",
              });
            }}
          >
            Back to top
          </button>
        </footer>
      </article>
      <section
  id={`${idPrefix}-panel-contact`}
  className="oxygen-wiki-contact-panel"
  role="tabpanel"
  aria-labelledby={`${idPrefix}-tab-contact`}
  tabIndex={0}
  hidden={activeTab !== "contact"}
>
  <ContactPage />
</section>
    </div>
  );
}

export default AboutWindow;