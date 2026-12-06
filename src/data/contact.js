export const contactProfile = {
  name: "Vedanth J Mandpe",
  email: "vedman0000@gmail.com",

  message:
    "Thank you for considering me for your team or project. I’m delighted you’re reaching out and would love to hear about your ideas and opportunities.",

  gif: `${import.meta.env.BASE_URL}about/Email-animation.gif`,

  // Add your actual GitHub profile URL when ready.
  githubUrl: "",

  subject: "Hiring enquiry — OxygenOS portfolio",

  draftBody:
    "Hello Vedanth,\n\nI visited your OxygenOS portfolio and would like to discuss an opportunity.\n\nCompany / agency:\nRole or project:\nAdditional details:\n\nBest regards,\n",
};

export function getContactLinks() {
  const { email, subject, draftBody } = contactProfile;

  const gmailParams = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: email,
    su: subject,
    body: draftBody,
  });

  const outlookParams = new URLSearchParams({
    to: email,
    subject,
    body: draftBody,
  });

  const mailtoParams = new URLSearchParams({
    subject,
    body: draftBody,
  });

  return {
    gmail: `https://mail.google.com/mail/?${gmailParams.toString()}`,

    outlook:
      `https://outlook.office.com/mail/deeplink/compose?` +
      outlookParams.toString(),

    mailto:
      `mailto:${email}?` +
      mailtoParams.toString().replace(/\+/g, "%20"),
  };
}