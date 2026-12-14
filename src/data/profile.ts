export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  logo: string;
  invertDark?: boolean;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface EducationItem {
  school: string;
  shortName: string;
  degree: string;
  period: string;
  details: string;
  logo: string;
}

export const PROFILE = {
  name: 'Yufan Shi',
  displayName: 'Yufan Shi',
  monogram: 'YS',
  role: 'M.S. in ECE',
  affiliation: 'UC San Diego',
  coordinates: '32.88°N 117.23°W',
  location: 'San Diego, CA',
  headline: 'AI agents, serving systems, and multimodal retrieval.',
  bio: "I'm a graduate student in Electrical and Computer Engineering at UC San Diego and a former SWE / AI Application Intern at Microsoft. Most of my work sits between agent orchestration and system reliability — KV-cache management under memory budgets, hybrid retrieval, and deterministic evaluation harnesses.",
  email: 'peteryufan28@gmail.com',
  github: 'https://github.com/YufanPeter',
  linkedin: 'https://www.linkedin.com/in/yufan-shi/',
  avatar: '/images/github-avatar.jpg',
  ogImage: '/images/yufan-shi-og.png',
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: 'Microsoft',
    role: 'Apps Development Intern',
    period: '2026',
    location: 'Autonomous Agents & Evaluation',
    logo: '/images/microsoft.svg',
    summary:
      'Worked on an AI-native autonomous deployment agent system and an Agentic Readiness Benchmark for production engineering workflows.',
    highlights: [
      'Designed agent workflows and reliability checks for AI-native autonomous deployment pipelines.',
      'Contributed to the Agentic Readiness Benchmark to evaluate multi-step agent execution and operational safety.',
    ],
    tags: ['Autonomous Agents', 'Agent Evaluation', 'AI Systems'],
  },
  {
    company: 'Microsoft',
    role: 'Software Engineer Intern',
    period: 'Mar 2026 – 2026',
    location: 'AIOps & Multi-Agent RCA',
    logo: '/images/microsoft.svg',
    summary:
      'Built a hierarchical multi-agent root cause analysis (RCA) system for cloud incidents.',
    highlights: [
      'Split incident attribution across specialist change-signal agents feeding an aggregation layer that synthesizes the root-cause hypothesis.',
      'Added historical incident retrieval, confidence filtering, caching, fallbacks, and a reviewer verification pass — reducing problematic RCA samples by ~10% and lifting pass rate by ~30%.',
    ],
    tags: ['Multi-Agent', 'AIOps', 'RAG', 'Reliability'],
  },
  {
    company: 'FlagOS Community',
    role: 'Open Source Contributor',
    period: 'Jul – Aug 2026',
    location: 'BAAI · Triton GPU Operators',
    logo: '/images/flagos.png',
    invertDark: true,
    summary:
      'Contributed cross-chip Triton GPU operators to FlagGems and built automated PR review tooling for kernel verification.',
    highlights: [
      'Authored 16 pull requests (10 merged) implementing Triton kernels (_batch_norm_with_update, _addmm_activation, _assert_tensor_metadata) and operator migrations.',
      'Built FlagGems-PR-Review, an 8-script static/CI verification suite and interactive review skill checking cross-chip portability, Triton block sizes, and CI failures.',
    ],
    tags: ['Triton', 'PyTorch', 'GPU Kernels', 'Open Source'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    school: 'University of California San Diego',
    shortName: 'UCSD',
    degree: 'M.S. in Electrical and Computer Engineering',
    period: '2025 – 2027',
    details: 'GPA 3.7 / 4.0',
    logo: '/images/ucsd-seal.svg',
  },
  {
    school: 'University of Liverpool',
    shortName: 'Liverpool',
    degree: 'B.S. in Computer Science',
    period: '2021 – 2025',
    details: 'GPA 3.76 / 4.0 · Top 10% Academic Scholarship',
    logo: '/images/liverpool-crest.svg',
  },
];

export const PUBLICATION = {
  title: 'On-Device Large Language Models: A Survey of Model Compression and System Optimization',
  venue: 'Artificial Intelligence Review',
  year: '2026',
  doi: '10.1007/s10462-026-11538-1',
  url: 'https://doi.org/10.1007/s10462-026-11538-1',
  summary:
    'Survey covering quantization, pruning, distillation, KV-cache optimization, and on-device system scheduling under edge memory and compute constraints.',
  bibtex: `@article{shi2026ondevice,
  title={On-Device Large Language Models: A Survey of Model Compression and System Optimization},
  author={Shi, Yufan and others},
  journal={Artificial Intelligence Review},
  year={2026},
  doi={10.1007/s10462-026-11538-1}
}`,
};
