const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const aboutProfile = {
  name: "Vedanth J Mandpe",
  role: "Developer & web designer",
  location: "Nagpur, Maharashtra, India",

  introduction:
    "I’m Vedanth J Mandpe, a creative and passionate developer from Nagpur, Maharashtra, India. I enjoy solving problems and exploring creative, interactive web development. My focus is on building experiences that bring together thoughtful design, engaging interactions, and a genuine curiosity about technology.",

  education:
    "I completed my schooling at Saint Vincent Palloti School in Nagpur. I am currently pursuing my final year of a BSc in Computer Science at Saint Francis De' Sales College, Nagpur, while continuing to explore web development and interface design.",

  experience:
    "My experience includes HTML, CSS, JavaScript, Tailwind CSS, React.js, GSAP, Locomotive Scroll, and ScrollTrigger. I also have experience with C++, C#, and Java, alongside basic knowledge of Git.",

  thanks:
    "Thank you for visiting my portfolio and spending time exploring OxygenOS. I appreciate your interest in my work, my learning journey, and the ideas behind this experience.",

  gifs: {
    welcome: asset("about/Namaste-animation.gif"),
    education: asset("about/Reading-animation.gif"),
    tools: asset("about/Coding-animation.gif"),
  },

  facts: [
    { label: "Based in", value: "Nagpur, Maharashtra, India" },
    { label: "Focus", value: "Creative & interactive web development" },
    { label: "Currently studying", value: "BSc Computer Science — final year" },
    { label: "College", value: "Saint Francis De' Sales College, Nagpur" },
    { label: "Portfolio environment", value: "OxygenOS" },
  ],

  toolGroups: [
    {
      title: "Web foundations",
      tools: ["HTML", "CSS", "JavaScript"],
    },
    {
      title: "Interfaces",
      tools: ["Tailwind CSS", "React.js"],
    },
    {
      title: "Motion & scrolling",
      tools: ["GSAP", "Locomotive Scroll", "ScrollTrigger"],
    },
    {
      title: "Programming languages",
      tools: ["C++", "C#", "Java"],
    },
    {
      title: "Version control",
      tools: ["Git — basic knowledge"],
    },
  ],
};