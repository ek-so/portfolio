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
    meta: "Aug 20–Mar 21 · Mobile App · Productivity",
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
    meta: "Dec 19–Jun 20 · Mobile App · Medicine",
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

export const clientAvatars = [
  "/placeholders/avatar-1.jpg",
  "/placeholders/avatar-2.jpg",
  "/placeholders/avatar-3.jpg",
  "/placeholders/avatar-4.jpg",
] as const;

export const logos = [
  "Luminary",
  "45 Degrees",
  "Codecraft",
  "Frequencii",
  "Vortex",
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

export const pricingSteps = [
  {
    title: "Subscribe",
    body: "Subscribe via Stripe and start requesting through my board.",
  },
  {
    title: "Request",
    body: "Request whatever service I offer, from branding to product design.",
  },
  {
    title: "Receive",
    body: "Receive your design within 48 hours on average.",
  },
] as const;

export const pricingPlans = [
  {
    name: "Unlimited Design",
    description:
      "One flat monthly rate for unlimited design requests. Ideal for ongoing design requirements.",
    price: "$8,000",
    period: "/ month",
    cta: "Get Started",
    featured: true,
    perks: [
      "No contracts or commitments",
      "Pause or cancel anytime",
      "Multiple brands",
      "Unlimited requests",
      "Avg 48 hour turnaround",
      "Product & brand design",
    ],
  },
  {
    name: "Single Project",
    description:
      "Comprehensive design services for any project scope. Ideal for one-time design needs.",
    price: "Custom",
    period: "",
    cta: "Get quote",
    featured: false,
    perks: [
      "Clearly defined scope",
      "Fixed timeline",
      "3 revision rounds",
      "Milestone updates",
    ],
  },
] as const;

export const faqs = [
  {
    question: "How long does a typical project take to complete?",
    answer:
      "Project timelines vary based on complexity. A simple project might take 2–3 weeks, while more comprehensive designs can take 1–2 months. I will provide a specific estimate after our initial consultation.",
  },
  {
    question: "Can you work with my existing brand and designs?",
    answer:
      "Absolutely. I'm experienced in working with established brands. I will ensure all new designs align with your existing identity and style.",
  },
  {
    question: "What makes your design process unique?",
    answer:
      "My process stands out due to a collaborative approach. I involve you at every stage, ensuring the final product reflects your vision while benefiting from my expertise.",
  },
  {
    question: "Do you offer ongoing support after the project is completed?",
    answer:
      "Yes. This includes minor adjustments and answering questions about your new designs for up to 30 days after delivery. Longer support can be discussed as a retainer.",
  },
  {
    question: "How do you handle confidentiality and intellectual property rights?",
    answer:
      "All client information and project details are kept confidential. Upon project completion, you own full intellectual property rights to the final designs.",
  },
] as const;

export const posts = [
  {
    title: "How designers and developers can actually collaborate.",
    date: "Mar 6, 2025",
    author: "Kate Sosedova",
    excerpt:
      "Discover proven strategies to bridge the designer-developer gap and ship better products faster.",
    featured: true,
  },
  {
    title: "Why faster isn't always better.",
    date: "Apr 22, 2025",
    author: "Kate Sosedova",
    excerpt: "",
    featured: false,
  },
  {
    title: "Designing for human connection.",
    date: "Apr 1, 2025",
    author: "Kate Sosedova",
    excerpt: "",
    featured: false,
  },
] as const;
