import { site } from "@/config/site";

/** Real ekso.framer.website/projects — images from Framer CDN for now (test). */
export const projects = [
  {
    title: "Leapsome",
    meta: "Jan 23–Jun 24 · Web App · HRIS",
    image:
      "https://framerusercontent.com/images/UIRWk7avGZ0ZdsJJJb01TIHFWA.png?width=1800&height=1140",
    nda: true,
  },
  {
    title: "Yandex Services",
    meta: "Mar 21–Jul 22 · Web & Mobile · On-demand",
    image:
      "https://framerusercontent.com/images/6lcBXC5K4jspkJ54ZRs1hvPw0.png?width=1800&height=1140",
    nda: true,
  },
  {
    title: "Mera Performance",
    meta: "Aug 20–Mar 21 · Productivity",
    image:
      "https://framerusercontent.com/images/cQfA33T7as5MqfqhBJPY4aeDKA.png?width=1800&height=1140",
    nda: false,
  },
  {
    title: "Sberdisk",
    meta: "Sep 20–Jan 21 · Web & Mobile · Cloud",
    image:
      "https://framerusercontent.com/images/9Rm0I9kEazgcQ9rgFpzSMVDgjc.png?width=1800&height=1140",
    nda: true,
  },
  {
    title: "Plastic Surgery Institute",
    meta: "Dec 19–Jun 20 · Medicine",
    image:
      "https://framerusercontent.com/images/ituKf4SYpm0GXOkJeDFb1zgqtrA.png?width=1800&height=1140",
    nda: true,
  },
  {
    title: "Rival CrossFit",
    meta: "Oct 19 · Mobile App · Sport",
    image:
      "https://framerusercontent.com/images/Hqc0p0fEZXsJq84tNdbjqxVrs.png?width=1800&height=1140",
    nda: false,
  },
  {
    title: "Otkritie Bank",
    meta: "Dec 18–Aug 19 · Mobile App · Finance",
    image:
      "https://framerusercontent.com/images/IFxv0AG0C9jWa09RtK6KNPAKc30.png?width=1800&height=1140",
    nda: false,
  },
] as const;

/** Languages in the Contacts block (edit order/names here). */
export const languages = [
  { name: "English", level: "C1", flagSrc: "/flags/us.svg" },
  { name: "Russian", level: "C2", flagSrc: "/flags/ru.svg" },
  { name: "German", level: "B1", flagSrc: "/flags/de.svg" },
] as const;

/** Contacts block before the footer. `external` opens in a new tab. */
export const contacts = [
  { label: "Email", value: site.email, href: `mailto:${site.email}`, external: false },
  { label: "CV", value: "Download PDF", href: site.cvUrl, external: true },
] as const;

/** mailto form in the Contacts block — subject is prefilled and editable. */
export const contactForm = { email: site.email, subject: "Let's work together" } as const;

/** Icon-only link row under the Contacts list. */
export const iconLinks = [
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/ekso/" },
  { label: "Figma", icon: "figma", href: "https://www.figma.com/@ekso" },
  { label: "GitHub", icon: "github", href: "https://github.com/ek-so" },
  { label: "Dribbble", icon: "dribbble", href: "https://dribbble.com/ekso" },
  { label: "Behance", icon: "behance", href: "https://www.behance.net/ekso-design" },
] as const;

export const services = [
  "Figma",
  "Framer",
  "Webflow",
  "Rive",
  "Blender",
  "ChatGPT",
  "Claude",
  "Framer Development",
  "Brand Design",
  "Web Apps",
  "Landing Pages",
  "Motion Graphics",
  "3D Design",
  "UX / UI Consultation",
] as const;

/** Real testimonials from ekso.framer.website (names not published there — role + company only). */
export const reviews = [
  {
    body: "Kate is an exceptionally passionate and consistently demonstrating a keen focus on delighting users through thorough UX research and the creation of intuitive UI and user experiences. Her commitment to excellence is evident in the multiple initiatives she has led and driven including design system and feature designs which result in substantial improvements to platform navigation and overall user experience.",
    role: "Head of Product",
    company: "Leapsome",
    avatar:
      "https://framerusercontent.com/images/3U5IaRfj7x7LhMtEj8BnpWGo.jpeg?width=100&height=100",
  },
  {
    body: "Working with Kate on Leapsome has been an absolute pleasure. Before she joined the team, we didn’t have a dedicated designer, and her arrival felt like a breath of fresh air. We collaborated closely on both UI/UX and building out our design system, and her impact was immediately felt. On top of that, Kate is open, friendly, and an absolute joy to work with. Without a doubt, she’s the best designer I’ve ever worked with, and her contributions have been invaluable.",
    role: "Senior Software Developer",
    company: "Leapsome",
    avatar:
      "https://framerusercontent.com/images/yUZDm7Vn7BicWo0wfsWXOvDVI.jpeg?width=100&height=100",
  },
  {
    body: "Kate is an exceptional designer. She joined my team during a critical period when we faced a significant product challenge and were in the midst of pivoting our business model. Kate adapted quickly and took responsibility for her part, helping the team accelerate the process. I also want to appreciate her eagerness to learn rapidly and product mindset! Kate is a highly open-minded product designer who is prepared to tackle challenges alongside her team.",
    role: "Art Director",
    company: "Yandex",
    avatar:
      "https://framerusercontent.com/images/I9DEuJNtFdAeMx0mV51PqW4fYM.jpeg?width=100&height=100",
  },
  {
    body: "Kate brings calm clarity to messy product problems. She partners closely with engineering, asks the right questions early, and ships interfaces that feel obvious once you see them. A rare mix of craft and product sense.",
    role: "Engineering Manager",
    company: "Elastic",
    avatar: "/placeholders/avatar-1.jpg",
  },
  {
    body: "I’ve worked with many designers; Kate stands out for how quickly she turns research into decisive UI. Stakeholders trusted her judgment, and the team moved faster because of it.",
    role: "Product Lead",
    company: "Redmadrobot",
    avatar: "/placeholders/avatar-2.jpg",
  },
] as const;

/** Same “More on Linkedin” target as ekso.framer.website testimonials. */
export const reviewsMoreHref =
  "https://www.linkedin.com/in/ekso/details/recommendations/";

/** Work history from ekso.framer.website — oldest → newest. Company hrefs match Framer. */
export const experience = [
  {
    company: "Freelance",
    /** No public company URL on Framer (only an in-page hash). */
    href: "#",
    role: "Graphic Designer, Freelancer",
    dates: "2011–2014",
    description:
      "Diverse range of clients, including travel agencies, food retail businesses, online shops, and more.",
  },
  {
    company: "TBWA",
    href: "https://tbwa.com/",
    role: "Digital Designer",
    dates: "2015–2017",
    description:
      "Global advertising agency with offices in Asia Pacific, Europe, North America, and other regions.",
  },
  {
    company: "Sber",
    href: "https://www.sberbank.com/about",
    role: "Product Designer",
    dates: "2017–2018",
    description:
      "The largest bank in Russia, with over 70 million MAU on its mobile app alone at the time I worked there.",
  },
  {
    company: "Redmadrobot",
    href: "https://www.redmadrobot.com/",
    role: "Senior UX/UI designer",
    dates: "2018–2021",
    description:
      "Design agency offering full-cycle mobile and web development for major clients like Beeline, Otkritie Bank, AlfaStrakhovanie etc.",
  },
  {
    company: "Yandex",
    href: "https://yandex.com/",
    role: "Senior Product Designer",
    dates: "2021–2022",
    description:
      "Russia’s largest search engine, along with on-demand delivery, media streaming, navigation, cloud services, and more.",
  },
  {
    company: "Leapsome",
    href: "https://www.leapsome.com/",
    role: "Senior Product Designer, Founding Designer",
    dates: "2023–2024",
    description:
      "All-in-one HR platform for performance management, employee engagement, OKRs, payroll, and learning.",
  },
  {
    company: "Elastic",
    href: "https://www.elastic.co/",
    role: "Senior Product Designer",
    dates: "Since 2024",
    description:
      "Search AI Platform to store, analyze, and protect data with powerful solutions for Search, Observability, and Security.",
  },
] as const;

export const about = {
  stat: "1,214",
  statLabel: "Projects shipped across product teams",
  paragraphs: [
    "I love turning ideas into something real through design. What started as a hobby turned into a career when I discovered how design can make things both look great and work better.",
    "I focus on creating user interfaces that serve a real purpose — making sure they're not just pretty, but actually solve problems. Whether I'm working on a mobile app or a website, my goal is to make something that feels natural and easy to use.",
    "I'm a bit of a perfectionist when it comes to the small stuff, but I think that's what makes good design great. This attention to detail helps me build strong relationships with clients, as they know I'll put the same care into their project that they would.",
  ],
  history: [
    {
      company: "KYMA",
      role: "Full-Stack Designer",
      years: "2012–2024",
    },
    {
      company: "Mugen",
      role: "Staff Product Designer",
      years: "2020–2022",
    },
    {
      company: "Axiom",
      role: "Designer",
      years: "2016–2020",
    },
  ],
} as const;

/** Side / pet projects — placeholders until real case links land. */
export const petProjects = [
  {
    title: "AI sketch companion",
    meta: "Side project · Prototype",
    description:
      "A lightweight prototype for turning rough sketches into structured UI flows with AI.",
    image:
      "https://framerusercontent.com/images/cQfA33T7as5MqfqhBJPY4aeDKA.png?width=1800&height=1140",
    href: "https://github.com/ek-so",
  },
  {
    title: "Weekend UI experiments",
    meta: "Figma · Exploration",
    description:
      "Small Figma explorations testing layout systems, motion, and interaction patterns.",
    image:
      "https://framerusercontent.com/images/Hqc0p0fEZXsJq84tNdbjqxVrs.png?width=1800&height=1140",
    href: "https://www.figma.com/@ekso",
  },
  {
    title: "Craft & motion studies",
    meta: "Personal · Motion",
    description:
      "Personal motion and craft studies — short loops exploring timing, weight, and detail.",
    image:
      "https://framerusercontent.com/images/IFxv0AG0C9jWa09RtK6KNPAKc30.png?width=1800&height=1140",
    href: "https://dribbble.com/ekso",
  },
] as const;

/** Placeholder writing / notes for the Thoughts section. */
export const thoughts = [
  {
    title: "Designing with agents in the loop",
    date: "Dec 2026",
    excerpt:
      "Notes on pairing with AI on real product work — where it helps, where it gets in the way, and how to keep craft in the process.",
  },
  {
    title: "Small systems that scale",
    date: "Nov 2026",
    excerpt:
      "Why tight tokens, boring components, and a clear content model beat one-off hero layouts when a portfolio has to grow.",
  },
  {
    title: "Motion as hierarchy",
    date: "Oct 2026",
    excerpt:
      "A few rules for scroll and hover that create presence without noise — and when to leave the page still.",
  },
] as const;


