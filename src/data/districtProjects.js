export const districtProjects = {
  JA: {
    status: "active",
    projects: ["Virtual Mentorship", "Youth Leadership", "Career Guidance"],
    description: "Career conversations, leadership workshops and mentoring connect students in Jaffna with volunteers in the diaspora.",
  },
  KL: {
    status: "active",
    projects: ["Learning and play", "Student hackathon"],
    description: "In Kilinochchi, volunteers joined Serendip’s learning and play sessions. In July 2026, students built and demonstrated their ideas at a hackathon.",
  },
  MB: {
    status: "active",
    projects: ["Business advice", "Community visits"],
    description: "In 2025, volunteers spent two days with local businesses in Mannar.",
  },
  VA: {
    status: "active",
    projects: ["Family visits", "Youth mentorship", "ORHAN workshops"],
    description: "Volunteers visited families and met the team at ORHAN. Conversations covered education, work and support for people with disabilities.",
  },
  MP: {
    status: "active",
    projects: ["Virtual Mentorship", "Technology workshops", "Kullu groups"],
    description: "The team visited a media lab, explored video mentoring and learnt from women who manage their own savings groups.",
  },
  TC: {
    status: "active",
    projects: ["Learning and play", "Parent workshops", "Study skills"],
    description: "Aram worked with the HOPE Autism Centre in Trincomalee. We also met local education teams and ran workshops at Annai Saratha.",
  },
  BC: {
    status: "active",
    projects: ["Technology", "Career guidance", "Sport"],
    description: "DreamSpace Academy welcomed volunteers to its labs in Batticaloa. The team also joined sports and study activities at St John’s Boys’ Home.",
  },
  AP: {
    status: "active",
    projects: ["Health education"],
    description: "In Kalmunai, the team visited Herman Girls’ Home and ran a workshop on menstrual health.",
  },
  NW: {
    status: "active",
    projects: ["Health camp", "Business challenge", "Education"],
    description: "Volunteers worked with Tea Leaf Trust on the Apprentice challenge in Nanu Oya, and joined a health camp and met savings groups in Maskeliya.",
  },
  KY: {
    status: "planned",
    projects: ["Estate Community Outreach"],
    description: "The team has discussed reaching out to estate communities in Kandy to learn whether work with teachers in Maskeliya could be useful here.",
  },
  BD: {
    status: "active",
    projects: ["Water tank restoration", "Tourism proposal"],
    description: "In 2024, Aram helped fund the restoration of Ohiya’s water tank. A separate idea to create jobs through tourism around Horton Plains remains a proposal.",
  },
};

// Map district codes to Aram region IDs (for integration with existing region data)
export const DISTRICT_TO_ARAM_REGION = {
  CO: null,
  GQ: null,
  KT: null,
  KY: 'hill-country',
  MT: 'hill-country',
  NW: 'hill-country',
  KE: 'hill-country',
  RN: null,
  BD: 'hill-country',
  MJ: null,
  GL: null,
  MH: null,
  HB: null,
  JA: 'northern',
  KL: 'northern',
  MB: 'northern',
  VA: 'northern',
  MP: 'northern',
  BC: 'eastern',
  AP: 'eastern',
  TC: 'eastern',
  PR: null,
  AD: null,
  KG: null,
  PX: null,
};
