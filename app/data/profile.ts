export const profile = {
  name: 'Thirde Aguilera',
  firstName: 'Thirde',
  lastName: 'Aguilera',
  role: 'Full Stack Software Engineer',
  location: 'Manila, PH',
  photo: '/images/profile-icon.png',
  bio: [
    'Software engineer based in Manila, building digital infrastructure for technical education at TESDA.',
    'I started shipping frontend code in 2023, then grew into backend systems and full stack engineering.',
  ],
  education: {
    school: 'Universidad de Manila',
    degree: 'BTVTE, Computer Programming Technology',
    note: 'Dean\'s Lister',
  },
  skills: [
    'Full Stack Development',
    'Backend Systems & APIs',
    'Frontend Interfaces',
    'Software Architecture',
    'Cloud Deployment (AWS)',
  ],
  // kind picks the card color (--li / --gh / --cv in main.css)
  links: [
    { kind: 'li', label: 'LinkedIn', handle: 'in/thirde-aguilera', href: 'https://www.linkedin.com/in/thirde-aguilera-1224931b1/', icon: 'fa-brands fa-linkedin' },
    { kind: 'gh', label: 'GitHub', handle: 'github.com/thirdestonks', href: 'https://github.com/thirdestonks', icon: 'fa-brands fa-github' },
    { kind: 'cv', label: 'Resume', handle: 'Download PDF', href: 'https://drive.google.com/uc?export=download&id=1g1wr4KCxkOXSPPwP_v_BJXdtdRr51CtQ', icon: 'fa-solid fa-file-arrow-down' },
  ],
}
