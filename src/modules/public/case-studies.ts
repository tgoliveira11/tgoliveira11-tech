import { PROFESSIONAL_EXPERIENCE, PROFESSIONAL_PROJECTS, PUBLISHED_WRITING, formatYearMonth } from "./professional-profile";

const maintenance = {
  id: "gol-aircraft-maintenance",
  name: "From Paper Records to a Maintenance Data Platform at GOL",
  problem: "GOL’s aircraft maintenance teams recorded completed work on paper. Reviewing an incident meant piecing together maintenance reports, warehouse records and the separate incident system.",
  approach: "We digitized the historical reports with OCR and checked the imported data against maintenance and incident records. Azure pipelines transformed stock and maintenance data. Periodic loads followed the historical import. Electronic forms gradually took over as the source of new reports.",
  technologies: ["Azure", "OCR", "Data pipelines", "Machine learning"],
  relatedWritingId: null,
} as const;

export const COMPETENCIES = ["AI", "Leadership", "Architecture", "Cloud", "Data", "Product", "Delivery", "Fintech"] as const;
export type Competency = typeof COMPETENCIES[number];
const projects = [...PROFESSIONAL_PROJECTS.slice(0, 2), maintenance, ...PROFESSIONAL_PROJECTS.slice(2)];
type Project = typeof projects[number];
type Story = {
  company: string;
  title: string;
  skills: Competency[];
  ownership: string;
  impact: string;
  scope: string;
  flow: [string, string, string];
  decision: string;
  lesson: string;
};

const stories: Record<Project["id"], Story> = {
  "enterprise-ai": {
    company: "TELUS Digital",
    title: "Leading Enterprise AI Engineering",
    skills: ["AI", "Leadership", "Architecture"],
    ownership: "I lead a distributed organization of 20 across the US and India, guiding architecture, staffing and delivery with Product and Delivery.",
    impact: "Teams share engineering standards for testing, CI/CD, observability and operational readiness.",
    scope: "I coordinate four people in the US and sixteen in India. My responsibilities include coaching engineers, allocating capacity and aligning roadmap priorities with Product and Delivery.",
    flow: ["Conversational requests", "LLM orchestration and APIs", "Structured enterprise data"],
    decision: "Refactoring the US product while teams in India deliver features creates dependencies across releases. I use joint roadmap and backlog planning to bring those dependencies into scope before release decisions.",
    lesson: "A credible AI release review needs to cover what happens when a tool fails and how the team will trace the failure.",
  },
  "gol-multi-cloud": {
    company: "GOL Airlines via CBYK",
    title: "Multi-cloud Architecture & Delivery",
    skills: ["Cloud", "Architecture", "Delivery"],
    ownership: "I led solution architecture and technical delivery for concurrent GOL workstreams through CBYK.",
    impact: "Incremental roadmaps connected business priorities to dependencies across data, security, platform and operations teams.",
    scope: "I worked with business, engineering, data, infrastructure, security and operations teams. I translated requirements into architecture options and tracked cross-team delivery with Jira and Scrum.",
    flow: ["Business requirements", "Cloud architecture and APIs", "Incremental delivery plans"],
    decision: "Cloud services offered different cost and resilience profiles. I weighed those differences against security constraints and the order in which teams could deliver integrations.",
    lesson: "A target architecture becomes actionable when teams can see which dependencies must be resolved before each release.",
  },
  "gol-aircraft-maintenance": {
    company: "GOL Airlines",
    title: "Paper Records to Maintenance Data",
    skills: ["Data", "AI", "Architecture"],
    ownership: "I designed the OCR workflows, data stores and transformations for the maintenance platform on Azure.",
    impact: "Electronic forms replaced paper reports in scope. Teams could trace an incident to the work performed and the parts used.",
    scope: "My architectural scope covered importing historical reports, reconciling operational records and designing transformations for recurring loads.",
    flow: ["Paper reports and operational records", "Azure pipelines and work orders", "Aircraft maintenance history"],
    decision: "Aircraft registration identified the aircraft and the warehouse code identified the part. Neither identified the specific repair. The work order connected both records to the incident where one existed.",
    lesson: "Preserving work order context made it possible to examine parts frequently replaced together using machine learning, while keeping the underlying service history available for review.",
  },
  "saas-modernization": {
    company: "Zuri",
    title: "From Client-Server to SaaS",
    skills: ["Product", "Cloud", "Leadership"],
    ownership: "I led the cross-functional engineering team and planned incremental releases with Product.",
    impact: "The team refactored the application and its integrations for SaaS and introduced automated testing and delivery standards.",
    scope: "I worked with Product on backlog priorities and release plans. I also coached engineers on system design and code ownership as the team introduced quality standards.",
    flow: ["Client-server application", "Azure services and APIs", "SaaS delivery"],
    decision: "Incremental releases required coordination across old and new integrations. They also gave Product and Engineering smaller changes to evaluate together.",
    lesson: "Testing and observability belong in the migration plan from the first release. They help teams see where changed integration behavior needs attention.",
  },
  "b2b-mobility": {
    company: "TecleTaxi Corporativo",
    title: "Building a B2B Mobility Business",
    skills: ["Product", "Leadership", "Delivery"],
    ownership: "As co-founder, I led product strategy, technology, delivery, operations and organizational growth.",
    impact: "We commercialized the platform and grew to about 50 people across disciplines. I led the 2015 funding round.",
    scope: "I worked across engineering, design, commercial teams and operations. I set product priorities and defined indicators for availability, incident resolution, adoption and contract growth.",
    flow: ["Web and mobile trip requests", "AWS platform and geolocation", "Payments and operational controls"],
    decision: "New mobility features competed with payment automation and operational controls. Customer validation shaped the roadmap and Kanban made competing demands visible.",
    lesson: "A trip ends for the passenger before it ends for the business. A corporate product also has to support the people who reconcile and oversee payments.",
  },
  frontpay: {
    company: "Interfactory · FrontPay",
    title: "Mobile Payments & Integrations",
    skills: ["Fintech", "Delivery", "Architecture"],
    ownership: "I contributed to the architecture foundation and later led delivery across Brazil, Belarus and Switzerland.",
    impact: "I coordinated the mobile payments and financial integration workstreams and contributed to European patent initiatives.",
    scope: "I owned planning, resource coordination, delivery risks and stakeholder communication across the three countries. My earlier architect role covered the technical foundation.",
    flow: ["Native mobile applications", "Payment APIs and services", "Financial integrations"],
    decision: "Parallel work across countries allowed teams to advance together but increased integration risk. Iterative planning made cross-team dependencies part of delivery decisions.",
    lesson: "For a payment flow, progress on individual screens says little about readiness until the dependencies at the financial integration boundary are clear.",
  },
};

export const CASES = projects.map(project => {
  const story = stories[project.id];
  const experienceId = "experienceId" in project ? project.experienceId : null;
  const job = PROFESSIONAL_EXPERIENCE.find(role => role.id === experienceId);
  return {
    ...project, ...story, experienceId,
    role: job?.title ?? "Lead Architect",
    period: job ? formatYearMonth(job.start) + " – " + (job.end ? formatYearMonth(job.end) : "Present") : "One year",
    summary: story.ownership + " " + story.impact,
    writing: project.relatedWritingId ? PUBLISHED_WRITING[project.relatedWritingId] : null,
  };
});
