// Public notes from the trip teams. Short records omit sections the team did not document.
const tripActivities = [
  {
    id: "study-skills-workshop",
    title: "Study Skills Workshop",
    sector: "education",
    locations: ["Annai Saratha"],
    duration: "1 hour",
    volunteerLead: "Pavi, Ajancia",
    whatIsIt: "Students try active recall and flashcards, then see what they can remember in a team quiz.",
    whatHappened: {
      actual: "Students asked questions about revision, but attention drifted during the explanation. We don’t know which methods they kept using afterwards."
    },
    materialsNeeded: "A poster showing the techniques, whiteboards, pens, flashcards, a short text such as a recipe and a quiz.",
    howToRunIt: "Demonstrate each technique. Give every group the same new information and let them choose how to learn it. Give them time to practise, then bring the groups together for a quiz.",
  },
  {
    id: "tree-of-life",
    title: "Tree of Life",
    sector: "wellbeing",
    locations: ["Annai Saratha","Tea Leaf Trust"],
    duration: "1 hour",
    volunteerLead: "Nilaani",
    whatIsIt: "Students draw a tree to tell a story about their background, strengths, hopes and the people they can turn to.",
    whatHappened: {
      expected: "Give students a way to reflect on what matters to them and share as much as they choose.",
      actual: "Some students shared detailed stories. Others found the pace slow. Allowing more choice about how to draw and share could help."
    },
    materialsNeeded: "Paper (A4 or larger), coloured pens/pencils/markers, Canva presentation.",
    howToRunIt: "Start with the roots for family, culture or experiences. Use the trunk for strengths, branches for goals and leaves or fruit for people who offer support. Give everyone time to draw or write. Invite students to share only the parts they feel comfortable discussing.",
    resourceLink: {
      label: "View the presentation on Canva",
      url: "https://www.canva.com/design/DAGrEzMqSGw/UjsPMu4QjPKGo8Vgk12zzQ/view"
    },
  },
  {
    id: "talent-show",
    title: "Talent Show",
    sector: "wellbeing",
    locations: ["Pannankandy"],
    volunteerLead: "Vyshna",
    whatIsIt: "Students prepare a short performance in small groups and put on a show for each other.",
    whatHappened: {
      expected: "Give everyone a chance to try performing and make something together.",
      actual: "Several groups enjoyed performing, especially when they could improvise. Others wanted to play sport. We took over too much of the choreography and left too little room for students to decide what they wanted to do."
    },
    materialsNeeded: "A phone for music and a speaker. A microphone can help in a large room.",
    howToRunIt: "Form groups with one or two volunteers each. Invite the group to choose a song, dance, skit or another act lasting two to three minutes. Allow time to rehearse before the show.",
  },
  {
    id: "play-circuit",
    title: "Play Circuit",
    sector: "sen",
    locations: ["ORHAN","HOPE","Serendip"],
    duration: "2–3 hours",
    volunteerLead: "Evona, Sethu",
    whatIsIt: "Small groups move between stations for drawing, music, puzzles and hands-on play.",
    whatHappened: {
      actual: "The mix of activities held the children’s interest and helped volunteers get to know them quickly."
    },
    materialsNeeded: "Colouring materials, puzzles or fine motor toys, musical instruments/music, playdough, and tables or mats.",
    howToRunIt: "Set up multiple activity stations around the room. Assign volunteers to guide each station. Divide children into small groups. Rotate groups between stations every 5–10 minutes. Finish with a calm group activity.",
  },
  {
    id: "pecs-implementation",
    title: "PECS Implementation",
    sector: "sen",
    locations: ["ORHAN","HOPE","Serendip"],
    duration: "2–3 hours",
    volunteerLead: "Evona, Sethu",
    whatIsIt: "Children and parents explore how picture cards can support communication. PECS stands for Picture Exchange Communication System.",
    whatHappened: {
      actual: "Children and parents practised using pictures to ask for things during the session."
    },
    materialsNeeded: "PECS boards/books, laminated picture cards, and motivating items such as toys or snacks.",
    howToRunIt: "Work with centre staff who know each child’s communication preferences. The workshop used picture cards for familiar objects, giving children a choice of things to request and time to practise with their parents.",
  },
  {
    id: "parent-empowerment-workshop",
    title: "Parent Empowerment Workshop",
    sector: "sen",
    locations: ["ORHAN","HOPE","Serendip"],
    duration: "2–3 hours",
    volunteerLead: "Evona, Sethu",
    whatIsIt: "Parents of children with special educational needs (SEN) meet one another and share experiences with the team.",
    whatHappened: {
      actual: "Some parents met for the first time at this session. Parents told us it helped to hear volunteers speak about their own experiences."
    },
    materialsNeeded: "Chairs, a table, paper, pens, slides and printed handouts in case the projector fails.",
    howToRunIt: "Agree on the topics with centre staff. Share experiences, make room for questions and invite parents to choose what they would like to discuss together.",
    followUpIdeas: ["Offer a way for parents to stay in touch if they choose.","Explore a buddy system connecting parents in Sri Lanka and the UK.","Invite a specialist to a future session."],
  },
  {
    id: "beach-day-trip",
    title: "Beach Day Trip",
    sector: "sen",
    locations: ["HOPE"],
    duration: "Whole day",
    volunteerLead: "Evona, Sethu",
    whatIsIt: "Children, staff, parents and volunteers spend a day at the beach making sand art, playing games and dancing.",
    whatHappened: {
      actual: "The children explored the texture of the sand and joined a dance-off. The team would test the speakers before the next visit."
    },
    materialsNeeded: "Sunscreen, hats, towels/mats, speakers, snacks and water, beach balls, tiny canvases & glue sticks (sand craft activity).",
    howToRunIt: "Plan the outing with centre staff and families. Agree transport, accessibility and supervision before leaving. Divide responsibility for crafts and games among volunteers and provide places to rest.",
  },
  {
    id: "womens-hygiene-awareness",
    title: "Women's Hygiene Awareness Session",
    sector: "healthcare",
    locations: ["Annai Saratha"],
    volunteerLead: "Delani",
    whatIsIt: "A small-group discussion about menstrual health and everyday hygiene.",
    whatHappened: {
      expected: "Make it easier to ask questions about periods, including practical difficulties at home or at school."
    },
    materialsNeeded: "Educational posters, visual prompts to support discussion.",
    howToRunIt: "Facilitators use illustrated prompts and invite questions in small groups. Participants choose what to discuss and can listen without sharing personal experiences.",
  },
  {
    id: "dental-health-workshop",
    title: "Dental Health Workshop",
    sector: "healthcare",
    locations: ["Annai Saratha"],
    volunteerLead: "Delani",
    whatIsIt: "A dental health session with demonstrations and time for questions.",
    whatHappened: {
      expected: "Help participants practise brushing and flossing, and learn when to ask a dental professional for advice."
    },
    materialsNeeded: "Educational leaflets created for the workshop, tooth models for demonstrations, toothbrushes and floss, plaque disclosing tablets.",
    howToRunIt: "The workshop plan includes a short talk on preventive care, demonstrations with tooth models and time for questions about dental care and oral health.",
  },
  {
    id: "inspire-education-vision-boards",
    title: "Inspire Education (Vision Boards)",
    sector: "education",
    locations: ["Saratha Girls' Home","St John's Boys' Home","Anbu Illam","Sakthi Illam"],
    volunteerLead: "Pavi",
    whatIsIt: "Students draw a vision board showing what they might like to do in the future and the skills each route would need.",
    whatHappened: {
      actual: "Participants asked about skills for different careers. We didn’t have follow-up sessions to see how their plans developed."
    },
    materialsNeeded: "A3 paper and pens.",
    howToRunIt: "Open with a myth-or-truth quiz. Give each small group a volunteer to help with questions while students create their own boards.",
    followUpIdeas: ["Build a mentoring session around the career questions students put on their boards."],
  },
  {
    id: "career-circuit",
    title: "Career Circuit",
    sector: "education",
    locations: ["Dreamspace Academy"],
    duration: "1 hour",
    volunteerLead: "Pavi",
    whatIsIt: "Students meet guest speakers from different jobs in a series of short conversations.",
    whatHappened: {
      actual: "Students related to speakers with similar backgrounds. A single visit didn’t tell us what happened to their career plans afterwards."
    },
    howToRunIt: "Invite people from a mix of careers. Organise short conversations so students can speak to each guest and ask about their route into work.",
    followUpIdeas: ["Bring speakers back regularly so students can ask follow-up questions."],
  },
  {
    id: "robotics",
    title: "Robotics",
    sector: "technology",
    locations: ["Annai Saratha","Pannankandy"],
    volunteerLead: "Krishaan",
    whatIsIt: "Building and programming robotic models.",
  },
  {
    id: "music-and-dance",
    title: "Music & Dance",
    sector: "wellbeing",
    locations: ["Annai Saratha"],
    whatIsIt: "Music and dance session.",
  },
  {
    id: "cv-soft-skills-workshop",
    title: "CV/Soft Skills Workshop",
    sector: "education",
    locations: ["Anbu Illam"],
    volunteerLead: "Pavi",
    whatIsIt: "Students learn how to write a CV and describe their skills when applying for work.",
  },
  {
    id: "sports",
    title: "Sports",
    sector: "wellbeing",
    locations: ["St John's Boys' Home"],
    duration: "2–3 hours",
    whatIsIt: "Football and cricket sessions.",
  },
  {
    id: "healthcare-circuit",
    title: "Healthcare Circuit",
    sector: "healthcare",
    locations: ["Tea Leaf Trust"],
    whatIsIt: "Students move between a series of activities about health.",
  },
  {
    id: "apprentice",
    title: "Apprentice",
    sector: "education",
    locations: ["Tea Leaf Trust"],
    duration: "2 days",
    volunteerLead: "Chat",
    whatIsIt: "A two-day business challenge at Tea Leaf Trust. On day one, teams choose an idea, plan a budget and design their marketing. On day two, they source or make their products and sell them to students and volunteers at a fair. Teams present their ideas in a final round.",
    whatHappened: {
      actual: "Volunteers noticed students becoming more confident about testing their own ideas. The team also saw students carry those ideas into a later business fair."
    },
    materialsNeeded: "A timetable, budget sheet, marketing brief, a fixed amount for each team to spend and guidance for volunteer mentors.",
    howToRunIt: "Agree the timetable, groups and available equipment with teachers. Check access to printers, computers and cameras, and arrange any travel needed to source materials. Give each team a volunteer to ask questions and help them stick to their budget. Leave the decisions to the students.",
    followUpIdeas: ["Try temporary stalls in the local community so teams can hear directly from customers."],
    photo: {
      src: "apprentice",
      alt: "Students planning a business idea with a volunteer at Tea Leaf Trust in Nanu Oya"
    },
  },
  {
    id: "ai-cybersecurity-workshop",
    title: "AI / Cybersecurity Workshop",
    sector: "technology",
    locations: ["GROW"],
    volunteerLead: "Krishaan",
    whatIsIt: "AI and cybersecurity workshop for students.",
  },
  {
    id: "fine-arts-performance",
    title: "Fine Arts Performance",
    sector: "wellbeing",
    locations: ["Serendip"],
    duration: "2 hours",
    whatIsIt: "Dance and singing performance.",
  },
];

export default tripActivities;
