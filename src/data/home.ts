export const projects = [
  {
    title: "Mango",
    meta: "Branding / Packaging",
    image: "/placeholders/project-1.jpg",
    tone: "warm",
  },
  {
    title: "Kora",
    meta: "Branding / Merchandise",
    image: "/placeholders/project-2.jpg",
    tone: "cool",
  },
  {
    title: "Adèle Roche",
    meta: "Branding / Print",
    image: "/placeholders/project-3.jpg",
    tone: "soft",
  },
  {
    title: "The Rocha",
    meta: "Branding / Packaging",
    image: "/placeholders/project-4.jpg",
    tone: "neutral",
  },
  {
    title: "Northline",
    meta: "Product / Systems",
    image: "/placeholders/project-2.jpg",
    tone: "cool",
  },
  {
    title: "Fieldnotes",
    meta: "Brand / Digital",
    image: "/placeholders/project-1.jpg",
    tone: "warm",
  },
  {
    title: "Orbit",
    meta: "Product / Motion",
    image: "/placeholders/project-3.jpg",
    tone: "soft",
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

export const featuredQuote = {
  body: "Working with Kate felt like having a seasoned design partner who truly understood our vision and brought it to life in ways we hadn't even imagined.",
  name: "Thomas Weber",
  role: "Co-founder of KYMA",
  avatar: "/placeholders/avatar-2.jpg",
} as const;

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

export const quotes = [
  {
    body: "The new UI design cut our customer support tickets in half. It's been a game-changer for us.",
    name: "Martina Martinez",
    role: "Customer Manager at SupportEase",
  },
  {
    body: "Working with Kate felt like having a seasoned design partner who truly understood our vision and brought it to life.",
    name: "Thomas Weber",
    role: "Co-founder of KYMA",
  },
  {
    body: "Our website conversion rate improved significantly thanks to Kate's expertise.",
    name: "Ben Harper",
    role: "CTO of Nexus",
  },
  {
    body: "Kate's design approach brought clarity to our complex workflows. Our users are thrilled.",
    name: "Michael Wong",
    role: "Data Scientist at DataSphere",
  },
  {
    body: "The rebranding exceeded our expectations. It's given us a competitive edge in our industry.",
    name: "Natalie Rivera",
    role: "Brand Manager at UnityBrands",
  },
  {
    body: "The redesign transformed our brand image. We've seen a 30% increase in engagement since launch.",
    name: "Emma Kraft",
    role: "CMO of TechVista",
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
