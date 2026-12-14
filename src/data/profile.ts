export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  logo: string;
  /** Invert in dark mode for black-on-transparent logos. */
  invertDark?: boolean;
  /** Inset solid square logos so they match the visual weight of round crests. */
  inset?: boolean;
  summary: string;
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
  headline: 'M.S. ECE student at UC San Diego working on agentic AI, agentic systems, agent infrastructure, and AI applications.',
  email: 'peteryufan28@gmail.com',
  github: 'https://github.com/YufanPeter',
  linkedin: 'https://www.linkedin.com/in/yufan-shi/',
  avatar: '/images/github-avatar.jpg',
  ogImage: '/images/yufan-shi-og.png',
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: 'Microsoft',
    role: 'Software Engineer Intern · Windows 365',
    period: 'Aug – Oct 2026',
    logo: '/images/microsoft.svg',
    inset: true,
    summary: 'Agentic readiness benchmark for 80+ Azure DevOps repos, scored by multi-LLM judges.',
  },
  {
    company: 'FlagOS Community',
    role: 'Open Source Contributor · BAAI FlagGems',
    period: 'Jul 2026',
    logo: '/images/flagos.png',
    invertDark: true,
    summary: 'Merged 16 PRs of Triton GPU kernels, 1.2× faster than PyTorch CUDA kernels.',
  },
  {
    company: 'Microsoft',
    role: 'Apps Development Intern · M365',
    period: 'Mar – Jun 2026',
    logo: '/images/microsoft.svg',
    inset: true,
    summary: 'Multi-agent incident root cause analysis, raising Top-3 hit rate from 40% to ~85%.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    school: 'University of California San Diego',
    shortName: 'UCSD',
    degree: 'M.S. in Electrical and Computer Engineering',
    period: 'Sep 2025 – Mar 2027',
    details: 'GPA 3.7 / 4.0',
    logo: '/images/ucsd-seal.svg',
  },
  {
    school: 'University of Liverpool',
    shortName: 'Liverpool',
    degree: 'B.S. in Computer Science',
    period: 'Sep 2021 – Jun 2025',
    details: 'GPA 3.8 / 4.0 · Academic Achievement Award (Top 10%)',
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
