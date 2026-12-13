import { PrismaClient, CourseLevel, LessonType, UserRole, DiscountType, NotificationChannel } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ensureTasksForCourse } from "../src/lib/tasks";
import { getDomainVideoSet } from "../src/lib/domainVideos";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Web Dev", slug: "web-dev", description: "Modern HTML, CSS, JavaScript, TypeScript, and responsive frontend engineering.", icon: "Globe" },
  { name: "Python", slug: "python", description: "Python scripting, automation, backend APIs, and object-oriented programming.", icon: "Terminal" },
  { name: "Java", slug: "java", description: "Core Java, Spring Boot microservices, and enterprise backend architecture.", icon: "Coffee" },
  { name: "AI", slug: "ai", description: "Machine learning, deep learning, LLMs, and applied artificial intelligence.", icon: "Brain" },
  { name: "Data Science", slug: "data-science", description: "Statistical modeling, predictive analytics, and end-to-end ML pipelines.", icon: "BarChart3" },
  { name: "Data Analytics", slug: "data-analytics", description: "SQL, Excel, Power BI, Tableau, and business intelligence dashboards.", icon: "PieChart" },
  { name: "Cyber Security", slug: "cyber-security", description: "Ethical hacking, network defense, OWASP security, and SOC fundamentals.", icon: "Shield" },
  { name: "Cloud", slug: "cloud", description: "AWS, Azure, Docker, Kubernetes, CI/CD, and cloud-native infrastructure.", icon: "Cloud" },
  { name: "MERN", slug: "mern", description: "MongoDB, Express, React, and Node.js full-application engineering.", icon: "Layers" },
  { name: "Full Stack", slug: "full-stack", description: "Next.js, PostgreSQL, REST/GraphQL APIs, and scalable deployment.", icon: "Code2" },
  { name: "Robotics", slug: "robotics", description: "Embedded C++, ROS2, Arduino/Raspberry Pi, and autonomous control systems.", icon: "Cpu" },
  { name: "Blockchain", slug: "blockchain", description: "Solidity smart contracts, Web3 dApps, and decentralized security.", icon: "Blocks" },
  { name: "EV", slug: "ev", description: "Electric vehicle powertrains, BMS, battery modeling, and motor control.", icon: "Zap" },
  { name: "VLSI", slug: "vlsi", description: "Verilog HDL, RTL design, FPGA synthesis, and physical verification.", icon: "CircuitBoard" },
  { name: "App Dev", slug: "app-dev", description: "React Native, Flutter, Kotlin, and cross-platform mobile apps.", icon: "Smartphone" },
  { name: "Graphic Design", slug: "graphic-design", description: "UI/UX systems, Figma prototyping, branding, and visual communication.", icon: "Palette" },
];

const INSTRUCTORS = [
  {
    name: "Aarav Mehta",
    slug: "aarav-mehta",
    title: "Principal Full Stack Architect",
    bio: "10+ years building high-scale SaaS and fintech systems. Mentored 4,500+ engineering students across India.",
    expertise: ["Full Stack", "MERN", "Web Dev", "Cloud"],
    experienceYears: 10,
    rating: 4.9,
    totalStudents: 4820,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
  {
    name: "Dr. Priya Nair",
    slug: "priya-nair",
    title: "Lead AI & Data Science Mentor",
    bio: "PhD in Applied Machine Learning with hands-on research in NLP, computer vision, and production MLOps.",
    expertise: ["AI", "Data Science", "Python", "Data Analytics"],
    experienceYears: 9,
    rating: 4.9,
    totalStudents: 3910,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
  {
    name: "Rohan Kulkarni",
    slug: "rohan-kulkarni",
    title: "Staff Security & Cloud Engineer",
    bio: "Certified cloud security practitioner specializing in DevSecOps, penetration testing, and Kubernetes hardening.",
    expertise: ["Cyber Security", "Cloud", "Java"],
    experienceYears: 8,
    rating: 4.8,
    totalStudents: 2760,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
  {
    name: "Sneha Deshmukh",
    slug: "sneha-deshmukh",
    title: "Senior Mobile & Product Design Lead",
    bio: "Cross-platform mobile architect and design systems specialist focused on accessible, fast consumer apps.",
    expertise: ["App Dev", "Graphic Design", "Web Dev"],
    experienceYears: 7,
    rating: 4.8,
    totalStudents: 2490,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
  {
    name: "Vikramaditya Rao",
    slug: "vikramaditya-rao",
    title: "Principal Embedded, EV & VLSI Engineer",
    bio: "Former automotive powertrain and semiconductor verification lead guiding core engineering internships.",
    expertise: ["EV", "VLSI", "Robotics"],
    experienceYears: 12,
    rating: 4.9,
    totalStudents: 2150,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
  {
    name: "Neha Sharma",
    slug: "neha-sharma",
    title: "Senior Java & Blockchain Developer",
    bio: "Enterprise Java microservices engineer and Solidity auditor helping students build production-grade backends.",
    expertise: ["Java", "Blockchain", "Full Stack"],
    experienceYears: 8,
    rating: 4.8,
    totalStudents: 2340,
    linkedinUrl: "https://www.linkedin.com",
    githubUrl: "https://github.com",
  },
];

interface CourseTemplate {
  categorySlug: string;
  instructorSlug: string;
  tracks: {
    title: string;
    durationMonths: number;
    level: CourseLevel;
    hours: number;
    strikePrice: number;
    discountPrice: number;
    isFeatured?: boolean;
  }[];
}

const COURSE_TEMPLATES: CourseTemplate[] = [
  {
    categorySlug: "web-dev",
    instructorSlug: "aarav-mehta",
    tracks: [
      { title: "Modern Frontend Web Development Internship", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 2999, discountPrice: 999, isFeatured: true },
      { title: "Responsive UI Engineering with TypeScript & Tailwind", durationMonths: 2, level: "INTERMEDIATE", hours: 80, strikePrice: 4999, discountPrice: 1799 },
      { title: "Production Web Architecture & Performance Mastery", durationMonths: 3, level: "ADVANCED", hours: 120, strikePrice: 6999, discountPrice: 2499 },
    ],
  },
  {
    categorySlug: "python",
    instructorSlug: "priya-nair",
    tracks: [
      { title: "Python Programming & Automation Internship", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 2999, discountPrice: 999, isFeatured: true },
      { title: "Python Backend APIs with FastAPI & PostgreSQL", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 4999, discountPrice: 1899 },
      { title: "Scalable Python Systems & Testing Track", durationMonths: 3, level: "ADVANCED", hours: 125, strikePrice: 6999, discountPrice: 2599 },
    ],
  },
  {
    categorySlug: "java",
    instructorSlug: "neha-sharma",
    tracks: [
      { title: "Core Java & Object-Oriented Systems Internship", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3299, discountPrice: 1099 },
      { title: "Java Spring Boot & REST Microservices Internship", durationMonths: 2, level: "INTERMEDIATE", hours: 90, strikePrice: 5499, discountPrice: 1999, isFeatured: true },
      { title: "Enterprise Java, Kafka & Distributed Systems", durationMonths: 3, level: "ADVANCED", hours: 130, strikePrice: 7499, discountPrice: 2799 },
    ],
  },
  {
    categorySlug: "ai",
    instructorSlug: "priya-nair",
    tracks: [
      { title: "Applied Artificial Intelligence Foundations", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1199 },
      { title: "Generative AI, RAG & LLM App Engineering", durationMonths: 2, level: "INTERMEDIATE", hours: 90, strikePrice: 5999, discountPrice: 2299, isFeatured: true },
      { title: "Deep Learning, Transformers & Production AI", durationMonths: 3, level: "ADVANCED", hours: 135, strikePrice: 7999, discountPrice: 2999 },
    ],
  },
  {
    categorySlug: "data-science",
    instructorSlug: "priya-nair",
    tracks: [
      { title: "Data Science & Exploratory Modeling Internship", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1199 },
      { title: "Machine Learning & Predictive Modeling Track", durationMonths: 2, level: "INTERMEDIATE", hours: 90, strikePrice: 5999, discountPrice: 2199, isFeatured: true },
      { title: "End-to-End Data Science & MLOps Capstone", durationMonths: 3, level: "ADVANCED", hours: 130, strikePrice: 7999, discountPrice: 2899 },
    ],
  },
  {
    categorySlug: "data-analytics",
    instructorSlug: "priya-nair",
    tracks: [
      { title: "SQL, Excel & Data Analytics Internship", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 2999, discountPrice: 999 },
      { title: "Power BI, Tableau & Business Intelligence Track", durationMonths: 2, level: "INTERMEDIATE", hours: 80, strikePrice: 4999, discountPrice: 1799, isFeatured: true },
      { title: "Product & Financial Data Analytics Mastery", durationMonths: 3, level: "ADVANCED", hours: 115, strikePrice: 6499, discountPrice: 2399 },
    ],
  },
  {
    categorySlug: "cyber-security",
    instructorSlug: "rohan-kulkarni",
    tracks: [
      { title: "Cyber Security & Ethical Hacking Fundamentals", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1199, isFeatured: true },
      { title: "Web App Penetration Testing & OWASP Top 10", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5499, discountPrice: 2099 },
      { title: "SOC Operations, Threat Hunting & Incident Response", durationMonths: 3, level: "ADVANCED", hours: 125, strikePrice: 7499, discountPrice: 2799 },
    ],
  },
  {
    categorySlug: "cloud",
    instructorSlug: "rohan-kulkarni",
    tracks: [
      { title: "Cloud Computing Essentials on AWS & Linux", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 3299, discountPrice: 1099 },
      { title: "DevOps with Docker, Kubernetes & GitHub Actions", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5499, discountPrice: 2099, isFeatured: true },
      { title: "Multi-Cloud Architecture, Terraform & SRE", durationMonths: 3, level: "ADVANCED", hours: 125, strikePrice: 7499, discountPrice: 2799 },
    ],
  },
  {
    categorySlug: "mern",
    instructorSlug: "aarav-mehta",
    tracks: [
      { title: "MERN Stack Rapid Prototyping Internship", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1199 },
      { title: "MERN Stack E-Commerce & Auth Engineering", durationMonths: 2, level: "INTERMEDIATE", hours: 90, strikePrice: 5499, discountPrice: 1999, isFeatured: true },
      { title: "Production MERN SaaS with Real-Time Sockets", durationMonths: 3, level: "ADVANCED", hours: 130, strikePrice: 7499, discountPrice: 2699 },
    ],
  },
  {
    categorySlug: "full-stack",
    instructorSlug: "aarav-mehta",
    tracks: [
      { title: "Full Stack Next.js & Prisma Fundamentals", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1199 },
      { title: "Full Stack TypeScript SaaS Internship", durationMonths: 2, level: "INTERMEDIATE", hours: 95, strikePrice: 5999, discountPrice: 2199, isFeatured: true },
      { title: "Enterprise Full Stack Systems & Scaling", durationMonths: 3, level: "ADVANCED", hours: 140, strikePrice: 7999, discountPrice: 2999 },
    ],
  },
  {
    categorySlug: "robotics",
    instructorSlug: "vikramaditya-rao",
    tracks: [
      { title: "Embedded Robotics & Arduino Control Internship", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 3499, discountPrice: 1299 },
      { title: "ROS2 Autonomous Navigation & Sensor Fusion", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5999, discountPrice: 2299 },
      { title: "Industrial Robotics, Kinematics & Edge AI", durationMonths: 3, level: "ADVANCED", hours: 120, strikePrice: 7999, discountPrice: 2999 },
    ],
  },
  {
    categorySlug: "blockchain",
    instructorSlug: "neha-sharma",
    tracks: [
      { title: "Blockchain & Web3 Smart Contract Basics", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 3499, discountPrice: 1299 },
      { title: "Solidity, Hardhat & DeFi dApp Internship", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5999, discountPrice: 2199 },
      { title: "Smart Contract Auditing & Layer-2 Architecture", durationMonths: 3, level: "ADVANCED", hours: 120, strikePrice: 7999, discountPrice: 2899 },
    ],
  },
  {
    categorySlug: "ev",
    instructorSlug: "vikramaditya-rao",
    tracks: [
      { title: "Electric Vehicle Architecture & Powertrain Basics", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 3499, discountPrice: 1299 },
      { title: "Battery Management Systems (BMS) & Simulink", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5999, discountPrice: 2299 },
      { title: "EV Motor Control, Inverters & Thermal Design", durationMonths: 3, level: "ADVANCED", hours: 125, strikePrice: 7999, discountPrice: 2999 },
    ],
  },
  {
    categorySlug: "vlsi",
    instructorSlug: "vikramaditya-rao",
    tracks: [
      { title: "Digital Logic & Verilog HDL Internship", durationMonths: 1, level: "BEGINNER", hours: 45, strikePrice: 3499, discountPrice: 1299 },
      { title: "RTL Design, Testbenches & SystemVerilog", durationMonths: 2, level: "INTERMEDIATE", hours: 90, strikePrice: 5999, discountPrice: 2299 },
      { title: "ASIC Verification (UVM) & Static Timing Analysis", durationMonths: 3, level: "ADVANCED", hours: 130, strikePrice: 8499, discountPrice: 3199 },
    ],
  },
  {
    categorySlug: "app-dev",
    instructorSlug: "sneha-deshmukh",
    tracks: [
      { title: "Mobile App Development with Flutter Basics", durationMonths: 1, level: "BEGINNER", hours: 40, strikePrice: 3299, discountPrice: 1099 },
      { title: "React Native Cross-Platform App Internship", durationMonths: 2, level: "INTERMEDIATE", hours: 85, strikePrice: 5499, discountPrice: 1999, isFeatured: true },
      { title: "Native Android (Kotlin) & App Store Publishing", durationMonths: 3, level: "ADVANCED", hours: 125, strikePrice: 7499, discountPrice: 2699 },
    ],
  },
  {
    categorySlug: "graphic-design",
    instructorSlug: "sneha-deshmukh",
    tracks: [
      { title: "Graphic Design & Brand Identity Internship", durationMonths: 1, level: "BEGINNER", hours: 35, strikePrice: 2799, discountPrice: 899 },
      { title: "UI/UX Product Design & Figma Systems Track", durationMonths: 2, level: "INTERMEDIATE", hours: 75, strikePrice: 4499, discountPrice: 1699, isFeatured: true },
      { title: "Design Systems, Motion UI & Portfolio Capstone", durationMonths: 3, level: "ADVANCED", hours: 110, strikePrice: 5999, discountPrice: 2299 },
    ],
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  console.log("Seeding database for Spark Digital Architecture...");

  // 1. Users (Admin + Demo Student + Mentor)
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  const studentPasswordHash = await bcrypt.hash("Student@123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@sparkdigitalarchitecture.com" },
    update: {},
    create: {
      name: "Platform Administrator",
      username: "admin",
      email: "admin@sparkdigitalarchitecture.com",
      passwordHash: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
      phone: "+919876543210",
      referralCode: "ADMIN2026",
      consentAcceptedAt: new Date(),
    },
  });

  const demoStudent = await prisma.user.upsert({
    where: { email: "student@sparkdigitalarchitecture.com" },
    update: {},
    create: {
      name: "Ananya Verma",
      username: "ananya_verma",
      email: "student@sparkdigitalarchitecture.com",
      passwordHash: studentPasswordHash,
      role: UserRole.STUDENT,
      phone: "+919811223344",
      college: "Vinoba Bhave University, Hazaribag",
      year: "3rd Year",
      branch: "Computer Science & Engineering",
      referralCode: "ANANYA250",
      walletBalance: 500,
      totalEarned: 500,
      consentAcceptedAt: new Date(),
    },
  });

  const referredStudent = await prisma.user.upsert({
    where: { email: "rahul.demo@sparkdigitalarchitecture.com" },
    update: {},
    create: {
      name: "Rahul Nair",
      username: "rahul_nair",
      email: "rahul.demo@sparkdigitalarchitecture.com",
      passwordHash: studentPasswordHash,
      role: UserRole.STUDENT,
      phone: "+919822334455",
      college: "PSG College of Technology",
      year: "Final Year",
      branch: "Information Technology",
      referralCode: "RAHUL250",
      referredById: demoStudent.id,
      consentAcceptedAt: new Date(),
    },
  });

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const cat = CATEGORIES[i];
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, icon: cat.icon, sortOrder: i + 1 },
      create: { ...cat, sortOrder: i + 1 },
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 3. Instructors
  const instructorMap = new Map<string, string>();
  for (const inst of INSTRUCTORS) {
    const saved = await prisma.instructor.upsert({
      where: { slug: inst.slug },
      update: {
        name: inst.name,
        title: inst.title,
        bio: inst.bio,
        expertise: inst.expertise,
        experienceYears: inst.experienceYears,
        rating: inst.rating,
        totalStudents: inst.totalStudents,
      },
      create: inst,
    });
    instructorMap.set(inst.slug, saved.id);
  }

  // 4. Courses (~48 internship courses across all 16 categories + 2 special programs/bundles = 50)
  const createdCourses: { id: string; title: string; slug: string; durationMonths: number; discountPrice: number }[] = [];

  for (let tIdx = 0; tIdx < COURSE_TEMPLATES.length; tIdx++) {
    const template = COURSE_TEMPLATES[tIdx];
    const categoryId = categoryMap.get(template.categorySlug)!;
    const instructorId = instructorMap.get(template.instructorSlug)!;
    const domainVideos = getDomainVideoSet(template.categorySlug, false);

    for (let k = 0; k < template.tracks.length; k++) {
      const track = template.tracks[k];
      const slug = slugify(`${track.title}-${track.durationMonths}m`);
      const enrolledCount = 45 + ((tIdx * 17 + k * 23) % 180);
      const reviewCount = 12 + ((tIdx * 5 + k * 7) % 45);
      const rating = Number((4.6 + ((tIdx + k) % 4) * 0.1).toFixed(1));

      const existing = await prisma.course.findUnique({ where: { slug } });
      if (!existing) {
        const course = await prisma.course.create({
          data: {
            title: track.title,
            slug,
            shortDescription: `Hands-on ${track.durationMonths}-month guided internship program with live projects, mentor reviews, and verifiable certification.`,
            description: `${track.title} is an industry-aligned ${track.durationMonths}-month training and internship program designed for college students and early-career engineers. You will complete structured video lessons, interactive quizzes, and a real-world capstone project reviewed 1-on-1 by an industry mentor.`,
            categoryId,
            instructorId,
            level: track.level,
            durationMonths: track.durationMonths,
            totalHours: track.hours,
            strikePrice: track.strikePrice,
            discountPrice: track.discountPrice,
            thumbnailUrl: `/images/domains/${template.categorySlug}.svg`,
            isFeatured: Boolean(track.isFeatured),
            isInternship: true,
            isBundle: false,
            rating,
            reviewCount,
            enrolledCount,
            outcomes: [
              `Build and deploy a production-ready ${template.categorySlug.replace("-", " ")} capstone project`,
              "Master industry workflows, Git version control, and technical documentation",
              "Receive 1-on-1 mentor feedback and project submission evaluation",
              "Earn a QR-verified Internship & Training Completion Certificate",
            ],
            prerequisites: [
              "Basic computer literacy and curiosity to build real projects",
              track.level === "BEGINNER"
                ? "No prior experience required — starts from fundamentals"
                : "Foundational programming or domain familiarity recommended",
            ],
            modules: {
              create: [
                {
                  title: "Module 1: Foundations & Environment Setup",
                  sortOrder: 1,
                  lessons: {
                    create: [
                      {
                        title: domainVideos.roadmap.title,
                        type: LessonType.VIDEO,
                        videoUrl: domainVideos.roadmap.url,
                        content: "Domain roadmap, internship milestones, project expectations, and assessment rubric.",
                        durationMinutes: 18,
                        sortOrder: 1,
                        isFreePreview: true,
                      },
                      {
                        title: "Core Architecture & Tooling Setup",
                        type: LessonType.READING,
                        content: "Step-by-step setup guide for local tooling, repository structure, linting, and best practices used by engineering teams.",
                        durationMinutes: 25,
                        sortOrder: 2,
                        isFreePreview: true,
                      },
                    ],
                  },
                },
                {
                  title: "Module 2: Applied Engineering & Checkpoint Quiz",
                  sortOrder: 2,
                  lessons: {
                    create: [
                      {
                        title: domainVideos.core.title,
                        type: LessonType.VIDEO,
                        videoUrl: domainVideos.core.url,
                        content: "Deep-dive implementation walkthrough covering clean architecture, testing, and debugging.",
                        durationMinutes: 42,
                        sortOrder: 1,
                      },
                      {
                        title: "Module 2 Competency Check",
                        type: LessonType.QUIZ,
                        content: "Verify your understanding before moving to the capstone project.",
                        durationMinutes: 15,
                        sortOrder: 2,
                        quizQuestions: {
                          create: [
                            {
                              question: "Which practice best ensures reproducible project builds across team members?",
                              options: [
                                "Pinning dependency versions and documenting setup steps",
                                "Sharing compiled binaries over chat",
                                "Editing production files directly without version control",
                                "Skipping environment configuration files",
                              ],
                              correctIndex: 0,
                              explanation: "Version-pinned dependencies and clear documentation ensure consistent builds on every machine.",
                            },
                            {
                              question: "What is the primary purpose of a capstone project review?",
                              options: [
                                "To memorize theoretical definitions only",
                                "To validate real-world implementation, code quality, and problem solving",
                                "To bypass testing requirements",
                                "To avoid using version control",
                              ],
                              correctIndex: 1,
                              explanation: "Capstone reviews evaluate practical engineering execution, code quality, and architecture.",
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  title: "Module 3: Capstone Internship Project & Submission",
                  sortOrder: 3,
                  lessons: {
                    create: [
                      {
                        title: "Capstone Specification & Architecture Brief",
                        type: LessonType.READING,
                        content: "Build a complete, documented project with clean UI/API design, README, and demo recording. Submit your GitHub repository and live deployment URL for mentor grading.",
                        durationMinutes: 30,
                        sortOrder: 1,
                      },
                      {
                        title: "Final Capstone Project Submission",
                        type: LessonType.ASSIGNMENT,
                        content: "Submit your GitHub repo link, live preview URL, and implementation notes for 1-on-1 mentor review and certificate issuance.",
                        durationMinutes: 120,
                        sortOrder: 2,
                      },
                    ],
                  },
                },
              ],
            },
          },
        });
        createdCourses.push(course);
      } else {
        createdCourses.push(existing);
      }
    }
  }

  // Add 2 extra courses (1 Placement Material Digital Bundle + 1 Prompt Engineering Bootcamp = 50 total)
  const fullStackCatId = categoryMap.get("full-stack")!;
  const aiCatId = categoryMap.get("ai")!;
  const aaravId = instructorMap.get("aarav-mehta")!;
  const priyaId = instructorMap.get("priya-nair")!;

  const placementBundle = await prisma.course.upsert({
    where: { slug: "complete-placement-material-bundle" },
    update: {},
    create: {
      title: "Complete Placement Material & Interview Prep Bundle",
      slug: "complete-placement-material-bundle",
      shortDescription: "500+ DSA sheets, ATS resume templates, HR & system design guides, and company-wise mock tests.",
      description: "A comprehensive digital placement preparation bundle crafted by hiring engineers. Includes curated DSA roadmaps, SQL & OOPs interview banks, ATS-ready LaTeX/Word resume templates, aptitude packs, and system design primers.",
      categoryId: fullStackCatId,
      instructorId: aaravId,
      level: "INTERMEDIATE",
      durationMonths: 1,
      totalHours: 60,
      strikePrice: 1999,
      discountPrice: 499,
      isFeatured: false,
      isInternship: false,
      isBundle: true,
      thumbnailUrl: "/images/domains/bundle.svg",
      rating: 4.9,
      reviewCount: 64,
      enrolledCount: 310,
      outcomes: [
        "ATS-friendly resume templates & cold-email outreach scripts",
        "Topic-wise DSA, DBMS, OS, and Computer Networks cheat sheets",
        "50+ HR behavioral question frameworks and mock interview prompts",
      ],
      prerequisites: ["Final or pre-final year students preparing for campus or off-campus drives"],
      modules: {
        create: [
          {
            title: "Resume, Portfolio & DSA Roadmap",
            sortOrder: 1,
            lessons: {
              create: [
                {
                  title: "ATS Resume Blueprint & GitHub Profile Checklist",
                  type: LessonType.READING,
                  content: "Downloadable resume checklist, bullet-point action verb formulas, and portfolio optimization guide.",
                  durationMinutes: 25,
                  sortOrder: 1,
                  isFreePreview: true,
                },
                {
                  title: "Core CS Subjects & System Design Quick Reference",
                  type: LessonType.READING,
                  content: "Structured revision notes for DBMS normalization, OS concurrency, HTTP/REST, and scaling patterns.",
                  durationMinutes: 45,
                  sortOrder: 2,
                },
              ],
            },
          },
        ],
      },
    },
  });
  createdCourses.push(placementBundle);

  const promptCourse = await prisma.course.upsert({
    where: { slug: "ai-agents-prompt-engineering-1m" },
    update: {},
    create: {
      title: "AI Agents & Prompt Engineering Internship",
      slug: "ai-agents-prompt-engineering-1m",
      shortDescription: "Design structured prompts, tool-calling AI agents, and evaluation pipelines in 4 weeks.",
      description: "Practical 1-month internship focused on building reliable LLM workflows, structured JSON extraction, evaluation harnesses, and multi-step AI agents.",
      categoryId: aiCatId,
      instructorId: priyaId,
      level: "BEGINNER",
      durationMonths: 1,
      totalHours: 40,
      strikePrice: 3299,
      discountPrice: 1149,
      isFeatured: true,
      isInternship: true,
      isBundle: false,
      thumbnailUrl: "/images/domains/ai.svg",
      rating: 4.9,
      reviewCount: 28,
      enrolledCount: 142,
      outcomes: [
        "Design deterministic tool-calling AI workflows",
        "Build evaluation benchmarks to prevent hallucinations",
        "Deploy a working AI assistant capstone project",
      ],
      prerequisites: ["Basic Python or JavaScript familiarity"],
      modules: {
        create: [
          {
            title: "Prompt Engineering & Agent Workflows",
            sortOrder: 1,
            lessons: {
              create: [
                {
                  title: "Structured Prompting & Tool-Calling Architecture",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/watch?v=_ZvnD73m40o",
                  durationMinutes: 28,
                  sortOrder: 1,
                  isFreePreview: true,
                },
                {
                  title: "Building & Evaluating Multi-Step AI Agents",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/watch?v=B0TJC4lmzEM",
                  durationMinutes: 35,
                  sortOrder: 2,
                },
              ],
            },
          },
        ],
      },
    },
  });
  createdCourses.push(promptCourse);

  // Make all courses free (₹0) for now while preserving strikePrice MRP
  await prisma.course.updateMany({
    data: { discountPrice: 0 },
  });

  // 5. Coupons
  await prisma.coupon.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      description: "20% instant student discount on any internship or course",
      discountType: DiscountType.PERCENT,
      discountValue: 20,
      minOrderAmount: 499,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "CAMPUS200" },
    update: {},
    create: {
      code: "CAMPUS200",
      description: "Flat ₹200 off for campus drive participants",
      discountType: DiscountType.FIXED,
      discountValue: 200,
      minOrderAmount: 999,
      isActive: true,
    },
  });

  // 6. Demo Student Enrollment, Sample Order, Reviews, Certificates
  const firstCourse = createdCourses[0];
  const secondCourse = createdCourses[1];

  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: "ORD-2026-1001" } });
  if (!existingOrder && firstCourse) {
    const subtotal = firstCourse.discountPrice;
    const gstAmount = Math.round(subtotal * 0.18);
    const order = await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-1001",
        invoiceNumber: "INV-2026-1001",
        userId: demoStudent.id,
        subtotal,
        discountAmount: 0,
        gstAmount,
        totalAmount: subtotal + gstAmount,
        paymentGateway: "DEMO",
        gatewayOrderId: "demo_ord_1001",
        gatewayPaymentId: "demo_pay_1001",
        status: "PAID",
        billingName: demoStudent.name,
        billingEmail: demoStudent.email,
        billingPhone: demoStudent.phone,
        billingState: "Karnataka",
        items: {
          create: [
            {
              courseId: firstCourse.id,
              title: firstCourse.title,
              price: firstCourse.discountPrice,
            },
          ],
        },
      },
    });

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: demoStudent.id, courseId: firstCourse.id } },
      update: { offerLetterCode: "OFR-2026-DEMO01" },
      create: {
        userId: demoStudent.id,
        courseId: firstCourse.id,
        orderId: order.id,
        offerLetterCode: "OFR-2026-DEMO01",
        progressPercent: 25,
        completedLessonIds: [],
        status: "ACTIVE",
      },
    });
  }

  // Ensure sequential tasks exist for all seeded courses
  for (const c of createdCourses) {
    await ensureTasksForCourse(c.id, c.title, c.durationMonths);
  }

  // Seed Task 1 submission for demoStudent on firstCourse so Task 2 is unlocked and Tasks 3 & 4 remain locked
  if (firstCourse) {
    const firstCourseTask1 = await prisma.internshipTask.findUnique({
      where: { courseId_taskNumber: { courseId: firstCourse.id, taskNumber: 1 } },
    });
    if (firstCourseTask1) {
      const existingSub = await prisma.taskSubmission.findFirst({
        where: { userId: demoStudent.id, taskId: firstCourseTask1.id },
      });
      if (!existingSub) {
        await prisma.taskSubmission.create({
          data: {
            userId: demoStudent.id,
            courseId: firstCourse.id,
            taskId: firstCourseTask1.id,
            subtaskCode: "1A",
            submissionUrl: "https://github.com/sparkdigitalarchitecture/starter-lab",
            notes: "Initialized repository and setup architecture blueprint.",
            marksAwarded: 48,
            maxMarks: 50,
            bonusPoints: 15,
            penaltyApplied: "No penalty (Early/On-time)",
            status: "APPROVED",
            isBest: true,
            feedback: "Clean folder structure and documentation! Task 2 unlocked.",
          },
        });
      }
    }
  }

  if (secondCourse) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: demoStudent.id, courseId: secondCourse.id } },
      update: { offerLetterCode: "OFR-2026-DEMO02", lorCode: "LOR-2026-DEMO02" },
      create: {
        userId: demoStudent.id,
        courseId: secondCourse.id,
        offerLetterCode: "OFR-2026-DEMO02",
        lorCode: "LOR-2026-DEMO02",
        progressPercent: 100,
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });
  }

  // Demo + Verifiable Certificates
  const demoCerts = [
    {
      certificateCode: "CERT-2026-DEMO01",
      userId: demoStudent.id,
      courseId: secondCourse?.id,
      studentName: "Ananya Verma",
      courseTitle: secondCourse?.title || "Responsive UI Engineering with TypeScript & Tailwind",
      durationText: "2 Months (80 Hours)",
      grade: "A+",
      isDemo: true,
      isValid: true,
    },
    {
      certificateCode: "CERT-2026-DEMO02",
      studentName: "Rohan Mehta (Sample)",
      courseTitle: "Generative AI, RAG & LLM App Engineering",
      durationText: "2 Months (90 Hours)",
      grade: "A+",
      isDemo: true,
      isValid: true,
    },
    {
      certificateCode: "CERT-2026-DEMO03",
      studentName: "Sneha Iyer (Sample)",
      courseTitle: "MERN Stack E-Commerce & Auth Engineering",
      durationText: "2 Months (90 Hours)",
      grade: "A",
      isDemo: true,
      isValid: true,
    },
  ];

  for (const cert of demoCerts) {
    await prisma.certificate.upsert({
      where: { certificateCode: cert.certificateCode },
      update: {},
      create: cert,
    });
  }

  // 7. Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: "Karthik Subramanian",
          role: "Software Engineer Intern",
          collegeOrCompany: "VIT Vellore",
          quote: "The mentor code reviews on my MERN capstone helped me turn a basic CRUD project into a clean, deployed app I proudly demoed in interviews.",
          rating: 5,
          courseTitle: "MERN Stack E-Commerce & Auth Engineering",
        },
        {
          name: "Ishita Banerjee",
          role: "Data Analyst Trainee",
          collegeOrCompany: "Jadavpur University",
          quote: "Very structured syllabus with practical SQL and Power BI datasets. College documentation and verification certificate arrived right on time.",
          rating: 5,
          courseTitle: "Power BI, Tableau & Business Intelligence Track",
        },
        {
          name: "Aditya Deshpande",
          role: "Final Year ECE Student",
          collegeOrCompany: "COEP Pune",
          quote: "Finding a genuinely practical VLSI and EV internship with working simulation assignments was tough until I joined here.",
          rating: 5,
          courseTitle: "RTL Design, Testbenches & SystemVerilog",
        },
      ],
    });
  }

  // 8. Blog Posts
  const blogPosts = [
    {
      title: "How to Build a Capstone Project That Stands Out in Campus Placements",
      slug: "capstone-project-for-campus-placements",
      excerpt: "Learn what technical interviewers actually look for in GitHub repositories, live demos, and architecture trade-offs.",
      content: `Recruiters review dozens of identical to-do apps every day. To stand out during campus and off-campus drives, focus on three measurable signals:\n\n1. Real problem scope: Include authentication, role-based access, database persistence, and validation.\n2. Clean documentation: Write a concise README with architecture notes, environment setup, and screenshots.\n3. Live deployment & metrics: Share a working URL along with test results and performance notes.`,
      category: "Placements",
      authorName: "Aarav Mehta",
      tags: ["Placements", "Projects", "GitHub"],
      readTimeMinutes: 5,
    },
    {
      title: "1-Month vs 3-Month Internships: Which Track Fits Your Semester?",
      slug: "1-month-vs-3-month-internships-guide",
      excerpt: "Choosing the right training duration based on your academic calendar, prerequisite skills, and career goals.",
      content: `Short 1-month internships work best during semester breaks when you want rapid skill immersion and a focused mini-capstone. Longer 2- and 3-month tracks allow deeper architectural work, multiple mentor checkpoints, and stronger portfolio outcomes for final-year placements.`,
      category: "Career Advice",
      authorName: "Dr. Priya Nair",
      tags: ["Internships", "Roadmap", "Students"],
      readTimeMinutes: 4,
    },
    {
      title: "ATS Resume Checklist for Engineering Interns in 2026",
      slug: "ats-resume-checklist-engineering-interns",
      excerpt: "A practical 10-point guide to formatting, impact verbs, and project descriptions that pass automated screening.",
      content: `Keep your resume to one page, use standard section headings, quantify project outcomes (latency, accuracy, test coverage), and link directly to deployed demos and verified internship certificates.`,
      category: "Resume Tips",
      authorName: "Sneha Deshmukh",
      tags: ["Resume", "ATS", "Hiring"],
      readTimeMinutes: 6,
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 9. Career Openings
  const existingOpenings = await prisma.careerOpening.count();
  if (existingOpenings === 0) {
    await prisma.careerOpening.createMany({
      data: [
        {
          title: "Technical Mentor — Full Stack & Cloud",
          department: "Academics & Mentorship",
          location: "Remote / Bengaluru",
          employmentType: "Part-Time / Full-Time",
          experience: "2–5 Years",
          description: "Review student capstone projects, host weekly doubt-clearing sessions, and update practical lab curricula.",
          requirements: ["Strong TypeScript, React, Node.js, and PostgreSQL skills", "Passion for teaching and code review"],
        },
        {
          title: "Student Success & Placement Coordinator",
          department: "Placements",
          location: "Noida / Hybrid",
          employmentType: "Full-Time",
          experience: "1–3 Years",
          description: "Coordinate campus placement drives, resume workshops, and employer hiring pipelines.",
          requirements: ["Excellent communication and coordination skills", "Experience with EdTech or campus hiring"],
        },
      ],
    });
  }

  // 10. Support Ticket sample
  await prisma.supportTicket.upsert({
    where: { ticketNumber: "TKT-2026-1001" },
    update: {},
    create: {
      ticketNumber: "TKT-2026-1001",
      userId: demoStudent.id,
      subject: "College NOC & Internship Letter Format",
      category: "Documentation",
      priority: "MEDIUM",
      status: "RESOLVED",
      messages: [
        {
          senderRole: "STUDENT",
          senderName: demoStudent.name,
          message: "Could you share how I can submit my college internship approval form?",
          createdAt: new Date().toISOString(),
        },
        {
          senderRole: "ADMIN",
          senderName: "Student Support Desk",
          message: "Welcome! You can upload or mention your college details in your dashboard profile, and our documentation desk issues signed internship letters within 24 hours.",
          createdAt: new Date().toISOString(),
        },
      ],
    },
  });

  // 11. Site Metrics (honestly seeded from real DB counts + verifiable resource inventory)
  const totalCourses = await prisma.course.count({ where: { status: "PUBLISHED" } });
  const totalInstructors = await prisma.instructor.count();
  const totalEnrollments = await prisma.enrollment.count();
  const totalCertificates = await prisma.certificate.count({ where: { isValid: true } });

  const metrics = [
    { key: "instructors_count", label: "Industry Mentors & Instructors", value: totalInstructors, suffix: "", isAutoComputed: true },
    { key: "material_gb", label: "GB Structured Study Material", value: 120, suffix: " GB", isAutoComputed: false },
    { key: "courses_count", label: "Internship & Training Tracks", value: totalCourses, suffix: "", isAutoComputed: true },
    { key: "libraries_count", label: "Curated Project Labs & Toolkits", value: 48, suffix: "", isAutoComputed: false },
    { key: "total_interns", label: "Active & Enrolled Learners", value: totalEnrollments, suffix: "", isAutoComputed: true },
    { key: "certificates_issued", label: "Verifiable Certificates Issued", value: totalCertificates, suffix: "", isAutoComputed: true },
    { key: "referral_reward_inr", label: "Referral Reward (INR)", value: 250, suffix: "", isAutoComputed: false },
  ];

  for (const m of metrics) {
    await prisma.siteMetric.upsert({
      where: { key: m.key },
      update: { label: m.label, value: m.value, suffix: m.suffix, isAutoComputed: m.isAutoComputed },
      create: m,
    });
  }

  // 12. Notification Templates
  const templates = [
    {
      key: "ORDER_CONFIRMATION_EMAIL",
      channel: NotificationChannel.EMAIL,
      name: "Order Confirmation & Course Access",
      subject: "Enrollment Confirmed — Order {{orderNumber}} | Spark Digital Architecture",
      body: "Hi {{name}}, your order {{orderNumber}} (₹{{amount}}) is confirmed. Your courses are now unlocked in your Student Dashboard. Invoice: {{invoiceNumber}}.",
      variables: ["name", "orderNumber", "amount", "invoiceNumber"],
    },
    {
      key: "FREE_KIT_DELIVERY_EMAIL",
      channel: NotificationChannel.EMAIL,
      name: "Free Internship Kit Delivery (Email)",
      subject: "Your Free Internship Starter Kit is Ready | Spark Digital Architecture",
      body: "Hi {{name}}, thank you for requesting the Free Internship Kit ({{interest}}). Access your starter roadmap, resume templates, and project checklist from the portal.",
      variables: ["name", "interest"],
    },
    {
      key: "FREE_KIT_DELIVERY_WHATSAPP",
      channel: NotificationChannel.WHATSAPP,
      name: "Free Internship Kit Delivery (WhatsApp)",
      subject: null,
      body: "Hi {{name}}, your Free Internship Kit for {{interest}} from Spark Digital Architecture is ready! Check your email or visit our Free Internship Kit page to download.",
      variables: ["name", "interest"],
    },
    {
      key: "CERTIFICATE_ISSUED_EMAIL",
      channel: NotificationChannel.EMAIL,
      name: "Certificate Issued Notification",
      subject: "Your Verified Certificate {{certificateCode}} is Ready!",
      body: "Congratulations {{name}}! Your certificate for {{courseTitle}} ({{certificateCode}}) is ready to download and verify online.",
      variables: ["name", "courseTitle", "certificateCode"],
    },
  ];

  for (const tpl of templates) {
    await prisma.notificationTemplate.upsert({
      where: { key: tpl.key },
      update: {},
      create: tpl,
    });
  }

  console.log(`Seeded ${createdCourses.length} courses across ${CATEGORIES.length} categories, ${INSTRUCTORS.length} instructors, and demo accounts.`);
  console.log(`Admin login: ${adminUser.email} / Admin@12345`);
  console.log(`Student login: ${demoStudent.email} / Student@123`);
  console.log(`Referred student: ${referredStudent.email} / Student@123`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
