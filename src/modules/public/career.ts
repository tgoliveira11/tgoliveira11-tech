import { CURRENT_ROLE, PROFESSIONAL_EXPERIENCE, PROFESSIONAL_PROFILE } from "./professional-profile";

type RoleId = typeof PROFESSIONAL_EXPERIENCE[number]["id"];
type CareerEntry = { heading: string; story: string; achievements: string[] };

export const career = {
  telus: {
    heading: "Leading teams that put enterprise AI into production",
    story: "I lead 20 people across the US and India. One team is refactoring the product while others build the AI services and integrations it depends on. I work with Product and Delivery to decide what can ship together, then help engineers define how they will test, monitor and support each release.",
    achievements: [
      "Lead a distributed organization of 20 across the US and India. Own staffing, coaching, delivery risk and production readiness.",
      "Guide conversational AI and agentic systems on GCP using Python, Go, LLM orchestration and Text-to-SQL.",
      "Set engineering standards for automated tests, GitHub Actions, OpenTelemetry and security.",
    ],
  },
  cbyk: {
    heading: "Turning architecture decisions into a delivery plan",
    story: "At GOL, a decision about where to run a service also affected the people responsible for data, security and operations. I worked across those teams to compare cost and resilience across four clouds and sequence the integrations each release depended on.",
    achievements: [
      "Led solution architecture and technical delivery for GOL Airlines across AWS, Azure, GCP and OCI.",
      "Planned incremental releases across data platforms, APIs and microservices with security and operations teams.",
    ],
  },
  zuri: {
    heading: "Moving a client-server product to SaaS",
    story: "I returned to engineering consulting with a founder’s perspective on product delivery. At Zuri I led a cross-functional team through a SaaS migration, working with Product to break the rewrite into releases and coaching engineers on the design and tests behind each change.",
    achievements: [
      "Led a cross-functional team modernizing a client-server product with Azure, .NET Core, SQL Server and APIs.",
      "Introduced automated testing, CI/CD and observability while coaching engineers on system design.",
    ],
  },
  tecletaxi: {
    heading: "Taking a mobility company from idea to market",
    story: "As co-founder, I had to decide which problems corporate customers would pay us to solve. We connected trip management, payment automation and operational controls in one service. I led a funding round in 2015 and helped grow the company to about 50 people across engineering, product, commercial and operational roles.",
    achievements: [
      "Co-founded and commercialized a B2B mobility and payments platform spanning AWS, web and native mobile apps.",
      "Led a 2015 funding round and helped grow a multidisciplinary organization to approximately 50 professionals.",
    ],
  },
  "interfactory-delivery": {
    heading: "Taking responsibility for delivery across teams",
    story: "Moving from architecture into project management made me responsible for the order in which teams delivered their work. On FrontPay, I coordinated mobile development and financial integrations across a distributed project portfolio.",
    achievements: ["Managed distributed teams across Brazil, Belarus and Switzerland delivering mobile payments, digital identity and web projects, including FrontPay."],
  },
  "interfactory-architecture": {
    heading: "Designing identity and payment systems",
    story: "I moved into architecture to connect authentication services with financial products. Decisions about identity, integration and security laid the groundwork for FrontPay.",
    achievements: ["Designed single sign-on, biometric and voice authentication, digital accounts and prepaid card integrations."],
  },
  cadmus: {
    heading: "From writing software to leading delivery",
    story: "At Cadmus I grew from building applications and integration services to leading architecture and delivery for enterprise clients in industries including banking, logistics and retail.",
    achievements: ["Led web platform delivery and built enterprise integrations with C#, .NET and SQL Server."],
  },
  eself: {
    heading: "Building my first web platforms",
    story: "I began my career building web applications and digital platforms for organizations including Microsoft Brazil and Reuters.",
    achievements: ["Developed web applications for Microsoft Brazil, Reuters, CIAB and MSN Brazil."],
  },
} satisfies Record<RoleId, CareerEntry>;

export const resumeHeadline = "Engineering leadership · Enterprise AI · Cloud architecture";
export const executiveSummary = `Engineering and delivery leader with ${PROFESSIONAL_PROFILE.statedMinimumYears}+ years in software development, architecture and product leadership. Currently leading enterprise AI engineering at ${CURRENT_ROLE.organization}. Previously co-founded a B2B payments and mobility company and led multi-cloud architecture for GOL Airlines.`;
export const competencies = [
  "Engineering management and coaching", "Technical program delivery", "Enterprise AI and LLM systems",
  "Multi-cloud architecture", "Product development", "Reliability and CI/CD",
];
export const education = PROFESSIONAL_PROFILE.education.map(item =>
  item.program + " · " + item.institution + (item.year ? ", " + item.year : " (incomplete)"));
export const certifications = PROFESSIONAL_PROFILE.certifications.map(item => item.name);
export const languages = PROFESSIONAL_PROFILE.languages.map(item => item.name + " · " + item.proficiency);
