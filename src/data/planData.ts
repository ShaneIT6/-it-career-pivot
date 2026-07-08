export interface ChecklistItem {
  id: string;
  category: string;
  task: string;
  output: string;
  status: boolean;
  nextStep?: string;
  day?: number;
  priority?: 'High' | 'Medium' | 'Low';
}

export interface DaySchedule {
  time: string;
  focus: string;
  task: string;
  proof: string;
}

export interface DayInstruction {
  day: number;
  title: string;
  focus: string;
  tasks: string[];
}

export interface UdemyDayRule {
  day: number;
  time: string;
  rule: string;
}

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  // Setup tasks (Day 1)
  {
    id: 'setup_email',
    category: 'Setup & Baseline',
    task: 'Professional email',
    output: 'Clean email address suitable for applications',
    status: false,
    nextStep: 'Create LinkedIn profile',
    day: 1,
    priority: 'High'
  },
  {
    id: 'setup_linkedin',
    category: 'Setup & Baseline',
    task: 'LinkedIn profile',
    output: 'Profile photo, location & headline updated',
    status: false,
    nextStep: 'Create GitHub account',
    day: 1,
    priority: 'Medium'
  },
  {
    id: 'setup_github',
    category: 'Setup & Baseline',
    task: 'GitHub account',
    output: 'Account created and ready for projects',
    status: false,
    nextStep: 'Folder structure & Study Tracker',
    day: 1,
    priority: 'High'
  },
  {
    id: 'setup_folders',
    category: 'Setup & Baseline',
    task: 'Create study folders',
    output: 'Full IT Career Pivot folder structure in Google Drive',
    status: false,
    nextStep: 'Initialize study tracker sheet',
    day: 1,
    priority: 'High'
  },
  {
    id: 'setup_tracker',
    category: 'Setup & Baseline',
    task: 'Create study tracker sheet',
    output: 'Google Sheet with date, topic, output, status, next step',
    status: false,
    nextStep: 'Begin Day 1 deliverables',
    day: 1,
    priority: 'Medium'
  },
  // Installation Tools
  {
    id: 'tool_vscode',
    category: 'Install Tools',
    task: 'Install VS Code',
    output: 'VS Code installed & opened successfully',
    status: false,
    nextStep: 'Install Python environment',
    day: 1,
    priority: 'High'
  },
  {
    id: 'tool_python',
    category: 'Install Tools',
    task: 'Install Python',
    output: 'Python CLI runs from terminal / VS Code',
    status: false,
    nextStep: 'Install Git and GitHub Desktop',
    day: 1,
    priority: 'Medium'
  },
  {
    id: 'tool_git',
    category: 'Install Tools',
    task: 'Install Git & GitHub Desktop',
    status: false,
    output: 'Git is installed and available in terminal',
    nextStep: 'Install Node.js',
    day: 1,
    priority: 'High'
  },
  {
    id: 'tool_nodejs',
    category: 'Install Tools',
    task: 'Install Node.js',
    output: 'Node.js installed for web development',
    status: false,
    nextStep: 'Audit your PC specs',
    day: 1,
    priority: 'High'
  },
  // PC Audit & Network commands
  {
    id: 'doc_pc_audit',
    category: 'PC Audit',
    task: 'PC specs audit & documentation',
    output: 'Day 1 - My PC Audit document',
    status: false,
    nextStep: 'Practice networking commands',
    day: 1,
    priority: 'High'
  },
  {
    id: 'cmd_network',
    category: 'Network Commands',
    task: 'Run basic network commands',
    output: 'Day 1 - Basic Network Commands (ipconfig, ping, tracert, nslookup)',
    status: false,
    nextStep: 'Start Udemy HTML/CSS course',
    day: 1,
    priority: 'High'
  },
  {
    id: 'udemy_intro',
    category: 'Start Udemy',
    task: 'Complete Udemy intro & setup',
    output: 'Day 1 - Udemy Course Notes created',
    status: false,
    nextStep: 'Submit Day 1 Summary report',
    day: 1,
    priority: 'Medium'
  },
  {
    id: 'summary_day1',
    category: 'Report Back',
    task: 'Daily summary report',
    output: 'Day 1 Summary message',
    status: false,
    nextStep: 'Proceed to Day 2 specs learning',
    day: 1,
    priority: 'Medium'
  },

  // Day 2
  {
    id: 'guide_slow_pc',
    category: 'Day 2 Deliverables',
    task: 'Slow PC Troubleshooting Guide',
    output: 'Troubleshooting Guide 1: Slow Windows PC',
    status: false,
    nextStep: 'Prepare networking practice',
    day: 2,
    priority: 'High'
  },

  // Day 3
  {
    id: 'guide_wifi',
    category: 'Day 3 Deliverables',
    task: 'Wi-Fi Connection Guide',
    output: 'Troubleshooting Guide 2: Wi-Fi connected but no internet',
    status: false,
    nextStep: 'Start ticketing scenarios',
    day: 3,
    priority: 'High'
  },

  // Day 4
  {
    id: 'tickets_mock',
    category: 'Day 4 Deliverables',
    task: 'Three mock support tickets',
    output: 'Tickets with symptoms, checks performed, action, outcome',
    status: false,
    nextStep: 'Upload files to GitHub',
    day: 4,
    priority: 'High'
  },

  // Day 5
  {
    id: 'repo_github',
    category: 'Day 5 Deliverables',
    task: 'Create Week 1 GitHub Repository',
    output: 'it-career-pivot-week-1 containing HTML page & notes',
    status: false,
    nextStep: 'Prepare first CV draft',
    day: 5,
    priority: 'High'
  },

  // Day 6
  {
    id: 'cv_draft',
    category: 'Day 6 Deliverables',
    task: 'First CV draft',
    output: 'A clean CV displaying transferable sales skills and IT roadmap',
    status: false,
    nextStep: 'Reflect and review',
    day: 6,
    priority: 'High'
  },
  {
    id: 'weekly_reflection',
    category: 'Day 7 Deliverables',
    task: 'Weekly Reflection Questionnaire',
    output: 'Reflection notes summarizing weekly learning points',
    status: false,
    nextStep: 'Prepare Day 1 review with Peter',
    day: 7,
    priority: 'Medium'
  }
];

export const DAY1_SCHEDULE: DaySchedule[] = [
  {
    time: '08:30-09:00',
    focus: 'Kick-off',
    task: 'Confirm commitment to 12-week plan & visible weekly progress.',
    proof: 'Study tracker opened'
  },
  {
    time: '09:00-10:30',
    focus: 'Accounts & folders',
    task: 'Create professional email, update LinkedIn profile, and sign up for GitHub.',
    proof: 'Accounts ready & synced'
  },
  {
    time: '10:30-11:30',
    focus: 'Tool installation',
    task: 'Install VS Code, Python environment, Git, GitHub Desktop, and Node.js.',
    proof: 'Installed tools checklist complete'
  },
  {
    time: '11:30-13:00',
    focus: 'PC audit',
    task: 'Document CPU, RAM, storage, OS version, GPU, and internet latency.',
    proof: 'Day 1 - My PC Audit document'
  },
  {
    time: '14:00-15:00',
    focus: 'Network commands',
    task: 'Run ipconfig, ping, tracert, and nslookup. Explain each simply.',
    proof: 'Day 1 - Basic Network Commands doc'
  },
  {
    time: '15:00-16:00',
    focus: 'Udemy start',
    task: 'Complete intro/setup portion of Full-Stack Web Development Bootcamp.',
    proof: 'Day 1 - Udemy Course Notes'
  },
  {
    time: '16:00-17:00',
    focus: 'Daily summary',
    task: 'Draft daily summary message including accomplishments, struggles, and plan.',
    proof: 'Day 1 Summary message'
  }
];

export const DAY_INSTRUCTIONS: DayInstruction[] = [
  {
    day: 1,
    title: 'Setup and Baseline',
    focus: 'Get tools ready and run network tests',
    tasks: [
      'Create or clean up professional email address suitable for applications.',
      'Update LinkedIn photo, location, and write a high-impact technical headline.',
      'Create a GitHub account and configure GitHub Desktop.',
      'Set up the structured "IT Career Pivot" folders in Google Drive.',
      'Install VS Code, Python, Git, Node.js, Zoom, and Teams.',
      'Perform a hardware and OS check of your own machine.',
      'Run ipconfig, ping google.com, tracert, and nslookup and document results.',
      'Watch Udemy course intro and complete development environment setup.'
    ]
  },
  {
    day: 2,
    title: 'PC Hardware & Windows Basics',
    focus: 'Understand PC components and Windows diagnostics',
    tasks: [
      'Study roles of CPU, RAM, Storage (SSD/HDD), GPU, and motherboard.',
      'Explore Windows Device Manager to locate adapters and drivers.',
      'Check system updates, drivers status, and run disk cleanup.',
      'Examine active processes and resource metrics in Task Manager.',
      'Develop Troubleshooting Guide 1: Slow Windows PC.',
      'Learn basic HTML tags and structure in the Udemy course.'
    ]
  },
  {
    day: 3,
    title: 'Networking Basics',
    focus: 'Understand routing, DHCP, DNS, and IP configs',
    tasks: [
      'Learn IP addresses (v4/v6), gateway roles, DNS name resolution, and DHCP.',
      'Identify local vs external IP and verify connection to gateway router.',
      'Practice toggling DNS servers manually to Google/Cloudflare (8.8.8.8 / 1.1.1.1).',
      'Diagnose connections using advanced ping tools.',
      'Develop Troubleshooting Guide 2: Wi-Fi connected but no internet.',
      'Create a basic personal profile web page in HTML & local CSS.'
    ]
  },
  {
    day: 4,
    title: 'M365 & Support Tickets',
    focus: 'Document IT support scenarios professionally',
    tasks: [
      'Learn core M365 concepts: Outlook profile issues, OneDrive sync, Teams setups.',
      'Understand ticket structure: Symptom, Diagnostic Steps, Remediation, and Outcome.',
      'Draft three high-fidelity support tickets simulating typical helpdesk issues.',
      'Practice active troubleshooting questions and isolating single variables.',
      'Refine the HTML web page layout with grid style sheets.'
    ]
  },
  {
    day: 5,
    title: 'First Project & Github Release',
    focus: 'Publish study notes and web page on GitHub',
    tasks: [
      'Compile and proofread your slow PC guide and Wi-Fi guide.',
      'Complete and format the three support ticket exercises.',
      'Publish your first repository on GitHub: "it-career-pivot-week-1".',
      'Upload your personal HTML web page and markdown notes.',
      'Update your LinkedIn headline with a learning focus tagline.',
      'Review your outputs for Peter Dreyer\'s Friday checkout.'
    ]
  },
  {
    day: 6,
    title: 'CV Drafting & Catch-up',
    focus: 'Design your job-readiness resume',
    tasks: [
      'Draft a CV emphasizing transferable sales, client relations, and active tech training.',
      'Reference your active GitHub portfolio and Week 1 troubleshooting guides.',
      'Review any Udemy video sessions or support note gaps.',
      'Refine visual elements of your profile HTML page.'
    ]
  },
  {
    day: 7,
    title: 'Rest & Weekly Reflection',
    focus: 'Evaluate your learning style and preferences',
    tasks: [
      'Review the week\'s support notes.',
      'Reflect on which topics you enjoyed: support, networking, HTML layout, or logic.',
      'Plan questions and target areas for Week 2 study plans.',
      'Confirm continuing 12-week commitment.'
    ]
  }
];

export const UDEMY_RULES: UdemyDayRule[] = [
  { day: 1, time: '30-60 mins', rule: 'Intro/setup only. Set up environment and take clean notes.' },
  { day: 2, time: '45-60 mins', rule: 'Do not just watch. Code along and practice immediately.' },
  { day: 3, time: '60 mins', rule: 'Build a very basic personal page.' },
  { day: 4, time: '60 mins', rule: 'Improve the page structure and enhance styling.' },
  { day: 5, time: '60-90 mins', rule: 'Clean up code, add comments, and push to GitHub.' },
  { day: 6, time: 'Optional', rule: 'Only catch up if support notes and guides are ready.' },
  { day: 7, time: 'Optional', rule: 'Rest, review, and plan for Week 2.' }
];

export const PETER_QUESTIONS = [
  { q: 'What does RAM do?', a: 'RAM (Random Access Memory) is super-fast temporary memory that holds data the CPU needs right now. It is volatile, meaning everything is wiped when the PC restarts.' },
  { q: 'What is the difference between SSD and HDD?', a: 'HDDs use magnetic rotating platters (slow, moving parts, prone to failure). SSDs use flash memory chips (instant read/write, silent, much more durable).' },
  { q: 'What is an IP address?', a: 'A unique logical address assigned to a device on a network (like a mailing address) so devices can locate and communicate with each other.' },
  { q: 'What does DNS do?', a: 'DNS (Domain Name System) acts like the phonebook of the internet. It translates human-friendly domains (like google.com) into machine-friendly IP addresses (like 142.250.190.46).' },
  { q: 'What does DHCP do?', a: 'DHCP (Dynamic Host Configuration Protocol) automatically assigns IP addresses, subnet masks, default gateways, and DNS configurations to devices joining a network.' },
  { q: 'What does ping test?', a: 'Ping sends ICMP echo packets to an IP or domain to test basic connectivity (is the device reachable?) and round-trip latency (how fast is the connection?).' },
  { q: 'What is GitHub for?', a: 'GitHub is a cloud platform for hosting and version-controlling code repositories. It allows developers to store, track, collaborate, and showcase their programming work.' },
  { q: 'What did you build in HTML?', a: 'A modular personal web profile detailing career change focus, current learning path, and visual links to other study guides.' }
];
