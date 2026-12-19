export const PROFILE = {
  name: 'Aravintth Thiyagarajan',
  first: 'ARAVINTTH',
  role: 'Software Developer',
  email: 'aravintththiyagarajan@gmail.com',
  phone: '+918072611599',
  whatsapp: 'https://wa.me/918072611599',
  linkedin: 'https://www.linkedin.com/in/aravintth',
  github: 'https://github.com/aravintth10',
  site: 'auroie.in',
  about:
    'I draw, I build, I tinker, and I like taking something from a rough doodle to a thing that actually works. Code, design, a whole AI?, whatever the idea needs. Currently an Associate Software Developer Intern at Mphasis. ',
}

export const STATS = [
  { n: 2000, suffix: '+', label: 'products tested daily by my backend' },
  { n: 70, suffix: '%', label: 'less manual inspection effort' },
  { n: 12, suffix: '+', label: 'REST APIs shipped' },
  { n: 10000, suffix: '+', label: 'production records served' },
]

export type Photo = { src: string; cap: string }
export type Job = {
  company: string; role: string; when: string; place: string; tint: string
  points: string[]                       // short version, on the card
  folder?: { details: string[]; photos: Photo[]; note?: string }   // opens when the card is clicked
}

export const EXPERIENCE: Job[] = [
  {
    company: 'Mphasis',
    role: 'Associate Software Developer Intern',
    when: 'Now',
    place: 'Current',
    points: ['Building and shipping as part of a professional engineering team.'],
    tint: 'burg',
  },
  {
    company: 'Universal Automation',
    role: 'SDE Intern',
    when: 'Dec 2025 – Feb 2026',
    place: 'Hosur',
    points: [
      'FastAPI backend for an automated industrial leak-testing system, 2,000+ products a day.',
      'Real-time PLC data over RS232 with pyserial, sub-second Pass/Fail validation.',
      'Live production dashboard that cut issue identification time by 60%.',
    ],
    folder: {
      details: [
        'Designed and developed a FastAPI backend for an automated industrial leak-testing system, processing 2,000+ products daily and reducing manual inspection effort by 70%.',
        'Built serial communication with pyserial over RS232 to capture real-time PLC sensor data, with automated Pass/Fail validation in under a second.',
        'Developed and integrated 12+ REST APIs for production logs, shift management and product traceability, supporting 10,000+ production records.',
        'Built a real-time monitoring dashboard for throughput, rejection rates and production trends, reducing issue identification time by 60%.',
      ],
      photos: [
        { src: '/img/FinalProductCast.jpeg', cap: 'The final product, up and running' },
        { src: '/img/UAWorkspace.jpeg', cap: 'My workspace' },
      ],
    },
    tint: 'ink',
  },
  {
    company: 'Caterpillar',
    role: 'SDE Intern',
    when: 'Jan 2025',
    place: 'Chennai',
    points: [
      'Prototype that automated 70% of SME certificate renewal reminders.',
      'ETL and lookups feeding interactive Power BI dashboards.',
      'Worked with the SPPD team to turn business needs into scalable solutions.',
    ],
    folder: {
      details: [
        'Proposed a prototype to automate SME certificate renewal reminders by validating certificate status and triggering scheduled emails.',
        'Reduced manual follow-ups by automating 70% of scheduled renewal notifications.',
        'Worked under the guidance of the Strategic Procurement & Product Deployment (SPPD) team to translate business requirements into scalable technical solutions.',
        'Performed ETL, data transformation and lookups to build interactive Power BI dashboards for tracking business metrics, and joined the daily standups.',
      ],
      photos: [{ src: '/img/cat.webp', cap: 'Just me' }],
      note: 'Sorry, work pictures were not allowed here. So you only get me.',
    },
    tint: 'sage',
  },
]

export const PROJECTS = [
  {
    no: '01',
    name: 'LUMI',
    sub: 'Local AI computer agent',
    text: 'Runs open-source models on-device to operate a computer from plain language: OCR, screen understanding, mouse and keyboard control, multi-step tasks.',
    tags: ['Python', 'React', 'Ollama', 'Qwen3-VL', 'PyAutoGUI', 'OCR', 'OpenCV'],
  },
  {
    no: '02',
    name: 'Leak-Test Backend',
    sub: 'Industrial automation',
    text: 'Serial + PLC pipeline with automatic Pass/Fail, 12+ REST APIs for logs, shifts and traceability, and a real-time monitoring dashboard.',
    tags: ['FastAPI', 'pyserial', 'RS232', 'REST', 'Dashboard'],
  },
  {
    no: '03',
    name: 'Renewal Automator',
    sub: 'Business workflow',
    text: 'Validates certificate status and triggers scheduled reminder emails, plus Power BI reporting on top of cleaned data.',
    tags: ['Python', 'ETL', 'Power BI', 'Automation'],
  },
]

export const STACK_A = ['Python', 'FastAPI', 'Flask', 'PostgreSQL', 'REST APIs', 'Docker', 'SQL', 'MongoDB']
export const STACK_B = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Vite', 'AWS', 'Git', 'Power BI']

export const MOMENTS = [
  { src: '/img/portrait.webp', cap: 'Always the professional one' },
  { src: '/img/ace.webp', cap: 'Recognition on stage' },
  { src: '/img/exec.webp', cap: 'Promotion to Executive Associate' },
  { src: '/img/leader.webp', cap: "Theme changed? Start from first? One night? I'll handle.." },
  { src: '/img/books.webp', cap: 'Lost in the shelves' },
  { src: '/img/UAWorkspace.jpeg', cap: 'Where the leak-tester lives' },
  { src: '/img/cat.webp', cap: 'What a charm' },
  { src: '/img/tinker1.webp', cap: 'Wired in early' },
  { src: '/img/tinker2.webp', cap: 'Keyboard first' },
  { src: '/img/planting.webp', cap: 'Planting day' },
  { src: '/img/helper.webp', cap: 'Chess with the kids' },
]

export const CERTS = [
  { name: 'AWS Technical Essentials', file: 'AWS_Technical_Essentials.pdf' },
  { name: 'AWS CLI', file: 'AWS_CLI.pdf' },
  { name: 'Microsoft Azure AI Fundamentals', file: 'AzurePrepCertificate.pdf' },
  { name: 'Walmart · Software Engineering', file: 'Walmart_Advance_Software_Engineering.pdf' },
  { name: 'Blackbird · Software Engineering', file: 'Blackbird_Software_Engineering.pdf' },
  { name: 'Ansible', file: 'Ansible.pdf' },
  { name: 'Data Science', file: 'DS.pdf' },
]

export type WorkItem = {
  id: string
  kind: 'experience' | 'project' | 'cert' | 'moment'
  title: string
  sub: string
  meta?: string
  text?: string
  points?: string[]
  tags?: string[]
  tint?: string
  src?: string
  href?: string
  photos?: Photo[]
  note?: string
}

export const WORK: WorkItem[] = [
  ...EXPERIENCE.map((x): WorkItem => ({ id: 'exp-' + x.company, kind: 'experience', title: x.company, sub: x.role, meta: x.when, points: x.folder?.details ?? x.points, photos: x.folder?.photos, note: x.folder?.note, tint: x.tint })),
  ...PROJECTS.map((p): WorkItem => ({ id: 'proj-' + p.no, kind: 'project', title: p.name, sub: p.sub, meta: p.no, text: p.text, tags: p.tags })),
  ...CERTS.map((c): WorkItem => ({ id: 'cert-' + c.file, kind: 'cert', title: c.name, sub: 'Certificate', href: `/certificates/${c.file}` })),
  ...MOMENTS.map((m, i): WorkItem => ({ id: 'mom-' + i, kind: 'moment', title: m.cap, sub: 'Moment', src: m.src })),
]
