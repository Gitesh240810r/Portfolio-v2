export type ArtifactShape =
  | 'torus-knot'
  | 'icosahedron'
  | 'orbital-prism'
  | 'helix-lattice';

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  industry: string;
  year: string;
  headlineMetric: string;
  summary: string;
  imageSrc: string;
  imageAlt: string;
  challenge: string;
  solution: string;
  impact: string[];
  stack: string[];
  accentHex: string;
  accentColor: number;
  artifactShape: ArtifactShape;
}

export interface ServicePillar {
  id: string;
  index: string;
  title: string;
  tagline: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
}

export const CREATOR_PROFILE = {
  name: 'Alex Mercer',
  shortMark: 'AM',
  roleTitle: 'Designer & Creative Technologist',
  email: 'alex@mercer.design',
  heroEyebrow: 'DESIGNER & CREATIVE TECHNOLOGIST',
  heroSubheadline:
    'Interactive WebGL launches, spatial interfaces, and bold digital products engineered to convert.',
};

export const ABOUT_PROFILE = {
  heading: 'Design taste meets systems engineering.',
  bioPrimary:
    'I’m Alex Mercer, an independent designer and creative technologist with 7+ years building tactile 3D web experiences for ambitious product teams.',
  bioSecondary:
    'Working directly without agency layers means faster iteration—from early WebGL lookdev prototypes to production-tuned TypeScript code.',
  focusAreas: ['Three.js & GLSL', 'Design Systems', 'Product Launches', 'React & TypeScript'],
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'solaris-ev-configurator',
    title: 'Solaris GT Configurator',
    client: 'Solaris Mobility',
    industry: 'Automotive',
    year: '2026',
    headlineMetric: '+52% Deposits',
    summary: 'Real-time WebGL trim, paint, and studio lighting customizer.',
    imageSrc: '/projects/solaris.jpg',
    imageAlt: '3D studio render of the Solaris GT electric grand tourer',
    challenge:
      'Prospective buyers hesitated to place reservations from static galleries that failed to show bespoke carbon trim and lighting details.',
    solution:
      'Designed and built a physically-based Three.js configurator with instant colorway switching, smooth camera presets, and live pricing sync.',
    impact: [
      'Reservation conversion increased 52% within 30 days',
      'Sub-1.8s first interactive frame on mobile',
      'Reduced pre-sale support inquiries by 38%',
    ],
    stack: ['Three.js', 'GLSL', 'TypeScript'],
    accentHex: '#3B82F6',
    accentColor: 0x3b82f6,
    artifactShape: 'torus-knot',
  },
  {
    id: 'nexus-spatial-treasury',
    title: 'Nexus Spatial Telemetry',
    client: 'Nexus FinTech',
    industry: 'FinTech',
    year: '2026',
    headlineMetric: '3.4x Demos',
    summary: 'Interactive 3D orbital liquidity view for enterprise CFOs.',
    imageSrc: '/projects/nexus.jpg',
    imageAlt: '3D visualization of glowing orbital rings and financial data nodes',
    challenge:
      'Prospects struggled to distinguish Nexus from legacy spreadsheet dashboards during short product walkthroughs.',
    solution:
      'Created an interactive WebGL node-and-flux interface paired with a calm, high-contrast UI to inspect capital corridors in real time.',
    impact: [
      '3.4x increase in qualified enterprise demo bookings',
      'Featured centerpiece of Nexus’s Series B launch',
      'Full keyboard navigation and semantic accessibility',
    ],
    stack: ['WebGL', 'React', 'TypeScript'],
    accentHex: '#0EA5E9',
    accentColor: 0x0ea5e9,
    artifactShape: 'orbital-prism',
  },
  {
    id: 'aura-acoustic-launch',
    title: 'Aura One Hardware Launch',
    client: 'Aura Acoustics',
    industry: 'Hardware',
    year: '2025',
    headlineMetric: '$2.4M Sellout',
    summary: 'Scroll-choreographed 3D exploded acoustic chamber reveal.',
    imageSrc: '/projects/aura.jpg',
    imageAlt: '3D exploded view render of the Aura One machined aluminum acoustic ring',
    challenge:
      'Aura needed to communicate premium acoustic craftsmanship online at an $890 price point prior to retail distribution.',
    solution:
      'Built an interactive exploded-view 3D showcase synchronized with scroll progress and seamless pre-order checkout.',
    impact: [
      '2,700-unit production run sold out in 48 hours',
      'Visitors explored 4.6 layers on average pre-checkout',
      'Zero layout shift with progressive WebGL streaming',
    ],
    stack: ['Three.js', 'Shaders', 'Vite'],
    accentHex: '#E11D48',
    accentColor: 0xe11d48,
    artifactShape: 'icosahedron',
  },
  {
    id: 'verdant-molecular-atlas',
    title: 'Verdant Molecule Atlas',
    client: 'Verdant Therapeutics',
    industry: 'Biotech',
    year: '2025',
    headlineMetric: '4.1x Engagement',
    summary: 'Procedural 3D lattice explorer for scientific briefings.',
    imageSrc: '/projects/verdant.jpg',
    imageAlt: '3D crystal double-helix geometric lattice render',
    challenge:
      'Static scientific figures flattened complex spatial interactions, slowing partner onboarding and technical briefings.',
    solution:
      'Engineered a 60fps procedural helix-lattice renderer with intuitive pointer inspection across desktop and tablet.',
    impact: [
      'Adopted across 14 pharma partnership briefings',
      'Cut technical walkthrough time by 75%',
      'Smooth 60fps across desktop and iPad Pro',
    ],
    stack: ['Three.js', 'Procedural 3D', 'React'],
    accentHex: '#10B981',
    accentColor: 0x10b981,
    artifactShape: 'helix-lattice',
  },
];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'webgl-launches',
    index: '01',
    title: '3D Product Launches',
    tagline: 'Scroll-driven WebGL storytelling engineered to convert.',
  },
  {
    id: 'configurators',
    index: '02',
    title: 'WebGL Configurators',
    tagline: 'Real-time material, lighting, and variant customizers.',
  },
  {
    id: 'design-engineering',
    index: '03',
    title: 'Design Engineering',
    tagline: 'Clean React & TypeScript interfaces with tactile motion.',
  },
  {
    id: 'performance-audit',
    index: '04',
    title: '60 FPS Optimization',
    tagline: 'Shader tuning, asset compression, and instant load speed.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Alex turned our hardware story into a tactile 3D launch that paid for itself on day one.',
    author: 'Elena Vance',
    role: 'CEO, Aura Acoustics',
    company: 'Sold out in 48h',
  },
  {
    id: 't2',
    quote:
      'Runs at 60fps on iPhone and lifted reservation deposits by 52% within the first month.',
    author: 'Marcus Thorne',
    role: 'VP Product, Solaris Mobility',
    company: '+52% Deposits',
  },
  {
    id: 't3',
    quote:
      'Every week brought a live interactive build we could test immediately. Effortless collaboration.',
    author: 'Priya Nair',
    role: 'Head of Brand, Nexus FinTech',
    company: '3.4x Demos',
  },
];
