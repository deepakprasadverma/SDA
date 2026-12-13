export interface DomainVideoItem {
  title: string;
  url: string;
}

export interface DomainVideoSet {
  roadmap: DomainVideoItem;
  core: DomainVideoItem;
  project: DomainVideoItem;
  advanced: DomainVideoItem;
}

export const DOMAIN_VIDEOS: Record<string, DomainVideoSet> = {
  "web-dev": {
    roadmap: {
      title: "Web Development Roadmap & Technologies Guide",
      url: "https://www.youtube.com/watch?v=8sXRyHI3bLw",
    },
    core: {
      title: "Modern HTML5 & CSS3 Responsive Architecture",
      url: "https://www.youtube.com/watch?v=q_uF-lZ56gM",
    },
    project: {
      title: "Frontend Web Development Bootcamp (HTML, CSS & JS)",
      url: "https://www.youtube.com/watch?v=zJSY8tbf_ys",
    },
    advanced: {
      title: "In-Depth Web Project (TypeScript, React & Deployment)",
      url: "https://www.youtube.com/watch?v=MsnQ5uepIaE",
    },
  },
  python: {
    roadmap: {
      title: "Python Backend & FastAPI Complete Roadmap",
      url: "https://www.youtube.com/watch?v=tLKKmouUams",
    },
    core: {
      title: "Python FastAPI REST API Architecture & Routing",
      url: "https://www.youtube.com/watch?v=7AMjmCTumuo",
    },
    project: {
      title: "Build a Full-Stack Python FastAPI Web Application",
      url: "https://www.youtube.com/watch?v=iukOehU5aF4",
    },
    advanced: {
      title: "Python Data Structures, Algorithms & Problem Solving",
      url: "https://www.youtube.com/watch?v=pkYVOmU3MgA",
    },
  },
  java: {
    roadmap: {
      title: "Complete Java, Spring Boot & Microservices Roadmap",
      url: "https://www.youtube.com/watch?v=q6z_UCBM5Ek",
    },
    core: {
      title: "Spring Boot & Spring Data JPA Complete Course",
      url: "https://www.youtube.com/watch?v=5rNk7m_zlAg",
    },
    project: {
      title: "Spring Framework & Enterprise Microservices Build",
      url: "https://www.youtube.com/watch?v=Jl9OKQ92SJU",
    },
    advanced: {
      title: "Production Spring Boot Microservices & Testing",
      url: "https://www.youtube.com/watch?v=ZKQWwCUEABY",
    },
  },
  ai: {
    roadmap: {
      title: "Generative AI Roadmap: LLMs, RAG, Fine-Tuning & Agents",
      url: "https://www.youtube.com/watch?v=6r3cm1sXYz0",
    },
    core: {
      title: "Prompt Engineering Masterclass for LLM Workflows",
      url: "https://www.youtube.com/watch?v=_ZvnD73m40o",
    },
    project: {
      title: "Learn RAG From Scratch: Retrieval & Vector Pipelines",
      url: "https://www.youtube.com/watch?v=sVcwVQRHIc8",
    },
    advanced: {
      title: "Build Advanced Tool-Calling AI Agents & Deploy",
      url: "https://www.youtube.com/watch?v=B0TJC4lmzEM",
    },
  },
  "data-science": {
    roadmap: {
      title: "Complete Data Science & Machine Learning Roadmap",
      url: "https://www.youtube.com/watch?v=BpIpB6gV0EM",
    },
    core: {
      title: "Python for Data Science: NumPy, Pandas & Matplotlib",
      url: "https://www.youtube.com/watch?v=LHBE6Q9XlzI",
    },
    project: {
      title: "Hands-on EDA, A/B Testing & Statistical Modeling",
      url: "https://www.youtube.com/watch?v=FTpmwX94_Yo",
    },
    advanced: {
      title: "Machine Learning with Python & Scikit-Learn Full Course",
      url: "https://www.youtube.com/watch?v=hDKCxebp88A",
    },
  },
  "data-analytics": {
    roadmap: {
      title: "Data Analyst Complete Roadmap: SQL, Excel, Power BI",
      url: "https://www.youtube.com/watch?v=cnjhHZNJEDk",
    },
    core: {
      title: "Data Analyst Bootcamp: SQL, Tableau & Power BI",
      url: "https://www.youtube.com/watch?v=PSNXoAs2FtQ",
    },
    project: {
      title: "Applied Data Analysis & BI Reporting Walkthrough",
      url: "https://www.youtube.com/watch?v=EsDFiZPljYo",
    },
    advanced: {
      title: "Data Analysis with Python, Pandas & Visualization",
      url: "https://www.youtube.com/watch?v=r-uOLxNrNk8",
    },
  },
  "cyber-security": {
    roadmap: {
      title: "Cyber Security & Ethical Hacking Career Roadmap",
      url: "https://www.youtube.com/watch?v=5xWnmUEi1Qw",
    },
    core: {
      title: "Computer Networking & Security Protocols for Hackers",
      url: "https://www.youtube.com/watch?v=9SitdzzReNQ",
    },
    project: {
      title: "Ethical Hacking & Network Penetration Testing Lab",
      url: "https://www.youtube.com/watch?v=_J0N1v12hVw",
    },
    advanced: {
      title: "Network Defense, OWASP & Vulnerability Assessment",
      url: "https://www.youtube.com/watch?v=GtUll7yuZtQ",
    },
  },
  cloud: {
    roadmap: {
      title: "Cloud & DevOps Engineer Complete Roadmap",
      url: "https://www.youtube.com/watch?v=6eroP2XGtTI",
    },
    core: {
      title: "AWS Cloud Practitioner Architecture & Core Services",
      url: "https://www.youtube.com/watch?v=7HKot-brXFE",
    },
    project: {
      title: "Docker Containerization & Compose Full Course",
      url: "https://www.youtube.com/watch?v=3c-iBn73dDE",
    },
    advanced: {
      title: "Kubernetes Orchestration & Production Cloud Deploy",
      url: "https://www.youtube.com/watch?v=X48VuDVv0do",
    },
  },
  mern: {
    roadmap: {
      title: "MERN Stack Complete Roadmap & Architecture",
      url: "https://www.youtube.com/watch?v=O3BUHwfHf84",
    },
    core: {
      title: "Node.js, Express & MongoDB REST API Engineering",
      url: "https://www.youtube.com/watch?v=-0exw-9YJBo",
    },
    project: {
      title: "MERN Full-Stack Application & Auth Implementation",
      url: "https://www.youtube.com/watch?v=F9gB5b4jgOI",
    },
    advanced: {
      title: "MERN Stack Production Build & Cloud Deployment",
      url: "https://www.youtube.com/watch?v=CvCiNeLnZ00",
    },
  },
  "full-stack": {
    roadmap: {
      title: "Modern Full Stack Roadmap with Next.js & TypeScript",
      url: "https://www.youtube.com/watch?v=1WmNXEVia8I",
    },
    core: {
      title: "TypeScript, React & Full-Stack Component Systems",
      url: "https://www.youtube.com/watch?v=MsnQ5uepIaE",
    },
    project: {
      title: "Full-Stack APIs, Database & Authentication Build",
      url: "https://www.youtube.com/watch?v=F9gB5b4jgOI",
    },
    advanced: {
      title: "CI/CD Pipelines, GitHub Actions & Production Deploy",
      url: "https://www.youtube.com/watch?v=oQQNG9Vj3Q0",
    },
  },
  robotics: {
    roadmap: {
      title: "Embedded Systems & Robotics Engineering Roadmap",
      url: "https://www.youtube.com/watch?v=Dzn0woX-WW0",
    },
    core: {
      title: "Arduino Programming, Sensors & Actuator Interfacing",
      url: "https://www.youtube.com/watch?v=fJWR7dBuc18",
    },
    project: {
      title: "Autonomous Smart Robot Build & Motor Control Lab",
      url: "https://www.youtube.com/watch?v=W651F7pfnBQ",
    },
    advanced: {
      title: "ROS2 Robot Operating System Complete Roadmap",
      url: "https://www.youtube.com/watch?v=bfDPdywp1mA",
    },
  },
  blockchain: {
    roadmap: {
      title: "Blockchain, Solidity & Web3 Developer Roadmap",
      url: "https://www.youtube.com/watch?v=umepbfKp5rI",
    },
    core: {
      title: "Solidity Smart Contracts & Remix IDE Basics",
      url: "https://www.youtube.com/watch?v=5dcRMHUhA20",
    },
    project: {
      title: "Smart Contracts, Hardhat Testing & dApp Integration",
      url: "https://www.youtube.com/watch?v=M576WGiDBdQ",
    },
    advanced: {
      title: "Full-Stack Web3 Auditing & Mainnet Deployment",
      url: "https://www.youtube.com/watch?v=umepbfKp5rI",
    },
  },
  ev: {
    roadmap: {
      title: "Electric Vehicle & Battery Management Systems Intro",
      url: "https://www.youtube.com/watch?v=ntmlyPuaCMg",
    },
    core: {
      title: "BMS Hardware Architecture & Cell Safety (IIT Madras)",
      url: "https://www.youtube.com/watch?v=cS5tkvbC4ts",
    },
    project: {
      title: "EV Motors, Inverters & Controllers (IIT Madras)",
      url: "https://www.youtube.com/watch?v=9JFSJmD3m1E",
    },
    advanced: {
      title: "EV Charger, BMS & Motor Controller Design (IISc)",
      url: "https://www.youtube.com/watch?v=VAHbsqvyqDE",
    },
  },
  vlsi: {
    roadmap: {
      title: "VLSI Design Roadmap: RTL, Verilog & Physical Design",
      url: "https://www.youtube.com/watch?v=AFyG3wRuq40",
    },
    core: {
      title: "Introduction to Synthesizable RTL Design in Verilog",
      url: "https://www.youtube.com/watch?v=FE7QoJ6udac",
    },
    project: {
      title: "Complete Verilog HDL & FPGA Verification Course",
      url: "https://www.youtube.com/watch?v=i-46z3tTYGM",
    },
    advanced: {
      title: "Advanced RTL Architecture, Testbenches & Timing",
      url: "https://www.youtube.com/watch?v=8U_-WHUfjRs",
    },
  },
  "app-dev": {
    roadmap: {
      title: "Mobile App Development Roadmap: React Native & Expo",
      url: "https://www.youtube.com/watch?v=sm5Y7Vtuihg",
    },
    core: {
      title: "Flutter Cross-Platform Mobile App Course",
      url: "https://www.youtube.com/watch?v=pTJJsmejUOQ",
    },
    project: {
      title: "Building Production iOS & Android Apps with Navigation",
      url: "https://www.youtube.com/watch?v=obH0Po_RdWk",
    },
    advanced: {
      title: "Full-Stack Mobile App with Auth, DB & Cloud Build",
      url: "https://www.youtube.com/watch?v=4GtVeULrNks",
    },
  },
  "graphic-design": {
    roadmap: {
      title: "UI/UX Design Roadmap: Wireframing & Product Thinking",
      url: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
    },
    core: {
      title: "Figma UI Design Systems, Typography & Color Theory",
      url: "https://www.youtube.com/watch?v=jwCmIBJ8Jtc",
    },
    project: {
      title: "Responsive Web & Mobile Prototyping in Figma",
      url: "https://www.youtube.com/watch?v=D56hs0Twfco",
    },
    advanced: {
      title: "Complete Portfolio & Design Case Study Masterclass",
      url: "https://www.youtube.com/watch?v=mT_Jjn8RJdo",
    },
  },
  bundle: {
    roadmap: {
      title: "Visual Data Structures & Algorithms Roadmap",
      url: "https://www.youtube.com/watch?v=ybe6EGe_wjo",
    },
    core: {
      title: "Complete DSA & Coding Interview Preparation Course",
      url: "https://www.youtube.com/watch?v=pkYVOmU3MgA",
    },
    project: {
      title: "GitHub Portfolio, CI/CD & Project Deployment Guide",
      url: "https://www.youtube.com/watch?v=oQQNG9Vj3Q0",
    },
    advanced: {
      title: "Tech Industry Architecture & Placement Readiness",
      url: "https://www.youtube.com/watch?v=8sXRyHI3bLw",
    },
  },
};

export function getDomainVideoSet(
  categorySlug?: string | null,
  isBundle?: boolean
): DomainVideoSet {
  if (isBundle) return DOMAIN_VIDEOS.bundle;
  if (categorySlug && DOMAIN_VIDEOS[categorySlug]) {
    return DOMAIN_VIDEOS[categorySlug];
  }
  return DOMAIN_VIDEOS["web-dev"];
}

export function getYouTubeVideoId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? match[1] : null;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeVideoId(url);
  return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : null;
}
