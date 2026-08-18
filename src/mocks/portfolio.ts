export interface Work {
  id: number;
  name: string;
  number: string;
  category: string;
  previewImage: string;
}

export const works: Work[] = [
  {
    id: 1,
    name: "HuiTou 慧投AI",
    number: "01",
    category: "2025-2026  /  AI智能广告投放系统  /  中科昊萌  /  UIUX",
    previewImage: "https://readdy.ai/api/search-image?query=Modern%20AI%20advertising%20dashboard%20interface%20with%20campaign%20analytics%20charts%20and%20data%20visualization%20panels%20on%20dark%20background%2C%20clean%20minimal%20tech%20UI%20design%20preview%2C%20professional%20SaaS%20product%20screenshot%20aesthetic%2C%20warm%20accent%20highlights&width=600&height=450&seq=work-huitou-01&orientation=landscape",
  },
  {
    id: 2,
    name: "中科昊萌官网",
    number: "02",
    category: "2026  /  官网  /  中科昊萌  /  UIUX",
    previewImage: "https://readdy.ai/api/search-image?query=Corporate%20technology%20company%20website%20homepage%20design%20mockup%20on%20dark%20background%2C%20modern%20minimal%20landing%20page%20with%20hero%20section%20and%20product%20showcase%2C%20professional%20web%20design%20preview%2C%20clean%20typography%20and%20geometric%20elements&width=600&height=450&seq=work-haomeng-02&orientation=landscape",
  },
  {
    id: 3,
    name: "DOUBAO 豆包编程AI",
    number: "03",
    category: "2025  /  开发者体验产品设计  /  字节跳动  /  UX优化",
    previewImage: "https://readdy.ai/api/search-image?query=Developer%20coding%20AI%20interface%20with%20IDE%20layout%20showing%20code%20editor%20and%20AI%20assistant%20chat%20panel%20on%20dark%20background%2C%20programming%20tool%20UI%20mockup%20with%20syntax%20highlighting%2C%20modern%20developer%20experience%20design&width=600&height=450&seq=work-doubao-03&orientation=landscape",
  },
  {
    id: 4,
    name: "Immersive Art",
    number: "04",
    category: "2025  /  沉浸式音乐情绪可视化  /  爱丁堡大学  /  设计+开发",
    previewImage: "https://readdy.ai/api/search-image?query=Immersive%20music%20emotion%20visualization%20abstract%20digital%20art%20with%20flowing%20light%20particles%20and%20color%20waves%20on%20dark%20background%2C%20generative%20art%20installation%20preview%2C%20ethereal%20glowing%20organic%20shapes%20and%20aurora%20effects&width=600&height=450&seq=work-immersive-04&orientation=landscape",
  },
  {
    id: 5,
    name: "MSTI",
    number: "05",
    category: "2024  /  用户数据驱动体验创新  /  爱丁堡大学  /  数据分析+体验设计",
    previewImage: "https://readdy.ai/api/search-image?query=Data%20driven%20user%20experience%20dashboard%20with%20analytics%20graphs%20user%20behavior%20metrics%20and%20journey%20maps%20on%20dark%20background%2C%20UX%20research%20interface%20mockup%20with%20heatmap%20visualizations%2C%20modern%20data%20design%20preview&width=600&height=450&seq=work-msti-05&orientation=landscape",
  },
  {
    id: 6,
    name: "NEWFIT",
    number: "06",
    category: "2022-2023  /  基于AI精准感知多场景运动健康系统  /  浙大城市学院  /  多端产品设计",
    previewImage: "https://readdy.ai/api/search-image?query=AI%20powered%20fitness%20health%20app%20interface%20with%20workout%20tracking%20health%20metrics%20and%20activity%20rings%20on%20dark%20background%2C%20sports%20app%20UI%20mockup%20with%20cardio%20and%20strength%20training%20modules%2C%20modern%20wellness%20design&width=600&height=450&seq=work-newfit-06&orientation=landscape",
  },
  {
    id: 7,
    name: "东太湖IP设计",
    number: "07",
    category: "2022-2023  /  东太湖文化旅游中心  /  IP设计",
    previewImage: "https://readdy.ai/api/search-image?query=Chinese%20cultural%20tourism%20brand%20IP%20character%20mascot%20design%20with%20traditional%20elements%20and%20modern%20illustration%20style%20on%20dark%20background%2C%20cute%20friendly%20character%20with%20lake%20and%20nature%20motifs%2C%20brand%20identity%20artwork%20preview&width=600&height=450&seq=work-dongtaihu-07&orientation=landscape",
  },
];

export interface Award {
  id: number;
  organization: string;
  awards: string[];
}

export const awards: Award[] = [
  {
    id: 1,
    organization: "Awwwards",
    awards: [
      "1x Site of the Month",
      "14x Site of the Day",
      "7x Developer Award",
      "2x Mobile Excellence",
      "2x Independent of the Year nominee (2018 + 2019)",
    ],
  },
  {
    id: 2,
    organization: "CSS Design Awards",
    awards: [
      "1x Designer of the Year WINNER (2018 + 2019 + 2021 + 2022)",
      "1x Best Portfolio Site of the Year WINNER (2017)",
      "14x Site of the Day",
      "24x Site of the Day",
      "1x Site of the Year Runner Up",
      "1x Part of the Judging panel — Senior Judge",
    ],
  },
  {
    id: 3,
    organization: "FWA",
    awards: [
      "3x FWA of the Day",
    ],
  },
  {
    id: 4,
    organization: "Communication Arts",
    awards: [
      "7x Webpick",
    ],
  },
  {
    id: 5,
    organization: "Site Inspire",
    awards: [
      "2x Featured",
    ],
  },
];

export interface ProcessStep {
  id: number;
  number: string;
  title: string;
  description: string;
  image: string;
}

export const processSteps: ProcessStep[] = [
  {
    id: 1,
    number: "01",
    title: "Briefing",
    description:
      "Send me a detailed brief with the following contents: what you are, what you sell, business goals, target audiences, core values, brand guidelines, scope of the project, reference websites you like and anything else you think is important.",
    image: "https://readdy.ai/api/search-image?query=Creative%20design%20mood%20board%20with%20swatches%20and%20sketches%20on%20dark%20surface%2C%20minimal%20aesthetic%2C%20warm%20lighting%2C%20editorial%20photography&width=600&height=400&seq=process-briefing-01&orientation=landscape",
  },
  {
    id: 2,
    number: "02",
    title: "Evaluation",
    description:
      "I will take a close look at your brief and assess whether the project is in the terms and conditions and whether it is interesting enough. If it is, you will receive a first estimate of the costs and a timeline for the project.",
    image: "https://readdy.ai/api/search-image?query=Designer%20evaluating%20project%20documents%20on%20laptop%20screen%2C%20dark%20workspace%20environment%2C%20minimal%20modern%20desk%20setup%2C%20soft%20warm%20lighting%2C%20editorial%20photography&width=600&height=400&seq=process-evaluation-02&orientation=landscape",
  },
  {
    id: 3,
    number: "03",
    title: "Concept",
    description:
      "After the briefing and evaluation, I will create a concept for your project. This includes the first design drafts, wireframes, and a mood board to ensure we are on the same page before moving forward.",
    image: "https://readdy.ai/api/search-image?query=Abstract%20wireframe%20sketches%20and%20design%20concept%20drawings%20on%20dark%20paper%2C%20minimal%20creative%20studio%20setup%2C%20warm%20neutral%20tones%2C%20editorial%20photography&width=600&height=400&seq=process-concept-03&orientation=landscape",
  },
  {
    id: 4,
    number: "04",
    title: "Design",
    description:
      "Based on the approved concept, I will design the complete user interface with attention to every detail. This includes all pages, components, interactions, and responsive breakpoints for a seamless experience.",
    image: "https://readdy.ai/api/search-image?query=UI%20design%20mockups%20on%20screen%20with%20colorful%20interface%20elements%2C%20dark%20modern%20workspace%2C%20creative%20digital%20design%20studio%2C%20warm%20lighting%2C%20editorial%20photography&width=600&height=400&seq=process-design-04&orientation=landscape",
  },
];

export interface FAQItem {
  id: number;
  number: string;
  question: string;
  answer: string;
  askedBy: string;
  image?: string;
}

export const faqItems: FAQItem[] = [
  {
    id: 1,
    number: "01",
    question: "Daniel, how much is a website?",
    answer:
      "That depends on the scope and complexity of your project. A simple portfolio starts around €5,000, while complex corporate websites with custom interactions can range from €15,000 to €50,000+. Let's discuss your needs first.",
    askedBy: "asked by clients",
  },
  {
    id: 2,
    number: "02",
    question: "Daniel, how long does it take to make such awesome websites?",
    answer:
      "Typically 4-12 weeks depending on the project size. I don't rush creativity — good design takes time. We'll establish a realistic timeline during the briefing phase.",
    askedBy: "asked by clients",
  },
  {
    id: 3,
    number: "03",
    question: "Daniel, can you also deal with bigger projects?",
    answer:
      "Absolutely. I collaborate with a trusted network of specialists for large-scale projects. Whether it's a full e-commerce platform or a corporate ecosystem, we can handle it.",
    askedBy: "asked by clients",
  },
  {
    id: 4,
    number: "04",
    question: "Daniel, are you a designer or developer?",
    answer:
      "Both. I started as a designer and taught myself development to bring my designs to life exactly as envisioned. This hybrid approach ensures design integrity throughout the entire process.",
    askedBy: "asked by clients",
  },
  {
    id: 5,
    number: "05",
    question: "Daniel, what web design trends can we expect to see in the near future?",
    answer:
      "I see a shift toward more immersive 3D experiences, thoughtful micro-interactions, and brutalist minimalism. But trends come and go — I focus on timeless design that serves your brand's unique story.",
    askedBy: "asked by clients",
  },
  {
    id: 6,
    number: "06",
    question: "Daniel, is that really you in the framed picture above?",
    answer:
      "Yes, that's me! I believe personal connection matters in creative work. You should know who you're collaborating with.",
    askedBy: "asked by curious visitors",
    image: "https://readdy.ai/api/search-image?query=Professional%20creative%20director%20portrait%20in%20modern%20studio%20setting%2C%20warm%20natural%20lighting%2C%20confident%20expression%2C%20minimal%20dark%20background%2C%20editorial%20headshot%20style&width=300&height=300&seq=faq-portrait-06&orientation=squarish",
  },
  {
    id: 7,
    number: "07",
    question: "Daniel, why did you name your studio after yourself? Are you that narcissistic?",
    answer:
      "Haha, fair question! I believe in taking full responsibility for the work I put out. When your name is on it, you care deeply about every pixel.",
    askedBy: "asked by witty clients",
  },
  {
    id: 8,
    number: "08",
    question: "Daniel, how do I become as awesome as you?",
    answer:
      "Practice relentlessly, stay curious, fail often, and never stop learning. Also, drink good coffee. That helps.",
    askedBy: "asked by aspiring designers",
  },
  {
    id: 9,
    number: "09",
    question: "Daniel, did you use drugs while designing this website?",
    answer:
      "Just caffeine and passion. Lots of both.",
    askedBy: "asked by impressed visitors",
  },
  {
    id: 10,
    number: "10",
    question: "Daniel, why don't you have as many followers on Twitter as I do?",
    answer:
      "Quality over quantity. I'd rather have 1,000 engaged followers than 100,000 passive ones. Also, I'm probably too busy designing to tweet constantly.",
    askedBy: "asked by social media experts",
  },
];