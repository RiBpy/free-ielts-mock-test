/** Speaking Practice Tests 4, 5 and 6. Original questions in the three-part IELTS format. */

const PART1_INTRO = "In this first part, I'd like to ask you some questions about yourself.";
const PART2_INTRO =
  "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish.";

export const speaking4 = {
  id: "speaking-4",
  module: "speaking",
  title: "Speaking Practice Test 4",
  summary: "Part 1: music, and mornings. Part 2: something you own that matters to you. Part 3: possessions and buying things.",
  durationMinutes: 14,
  durationLabel: "11–14 minutes",
  difficulty: "Standard",
  parts: [
    {
      id: "part1",
      title: "Part 1",
      label: "Introduction and interview",
      intro: PART1_INTRO,
      maxAnswerSeconds: 45,
      questions: [
        { id: "s4-p1-q1", topic: "Music", text: "Let's talk about music. What kind of music do you enjoy listening to?" },
        { id: "s4-p1-q2", topic: "Music", text: "When do you usually listen to music?" },
        { id: "s4-p1-q3", topic: "Music", text: "Have you ever learned to play a musical instrument?" },
        { id: "s4-p1-q4", topic: "Mornings", text: "Now let's talk about mornings. What do you usually do first when you get up?" },
        { id: "s4-p1-q5", topic: "Mornings", text: "Is your morning routine different at weekends?" },
        { id: "s4-p1-q6", topic: "Mornings", text: "Do you work or study better in the morning or later in the day? Why?" },
      ],
    },
    {
      id: "part2",
      title: "Part 2",
      label: "Individual long turn",
      intro: PART2_INTRO,
      prepSeconds: 60,
      maxAnswerSeconds: 120,
      cueCard: {
        id: "s4-p2-q1",
        text: "Describe something you own that is important to you.",
        bullets: ["what it is", "how long you have had it", "how you use it or where you keep it"],
        closing: "and explain why it is important to you.",
      },
      roundOff: { id: "s4-p2-q2", text: "Would it be difficult to replace?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about something you own. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      shortAnswerSeconds: 15,
      questions: [
        { id: "s4-p3-q1", text: "What kinds of things do people usually keep for a long time?", followUp: { id: "s4-p3-q1f", text: "Why do you think they keep them?" } },
        { id: "s4-p3-q2", text: "Do people today buy more things than they really need?", followUp: { id: "s4-p3-q2f", text: "What makes them do that?" } },
        { id: "s4-p3-q3", text: "Why do some people choose to repair things, while others prefer to buy new ones?" },
        { id: "s4-p3-q4", text: "How far do you agree that owning more things makes people happier?", followUp: { id: "s4-p3-q4f", text: "Is that the same for young people and older people?" } },
        { id: "s4-p3-q5", text: "Do you think that in the future people will rent or share more things, instead of owning them?" },
      ],
    },
  ],
};

export const speaking5 = {
  id: "speaking-5",
  module: "speaking",
  title: "Speaking Practice Test 5",
  summary: "Part 1: getting around, and friends. Part 2: a time when you helped someone. Part 3: helping others in society.",
  durationMinutes: 14,
  durationLabel: "11–14 minutes",
  difficulty: "Standard",
  parts: [
    {
      id: "part1",
      title: "Part 1",
      label: "Introduction and interview",
      intro: PART1_INTRO,
      maxAnswerSeconds: 45,
      questions: [
        { id: "s5-p1-q1", topic: "Getting around", text: "Let's talk about getting around. How do you usually travel in your area?" },
        { id: "s5-p1-q2", topic: "Getting around", text: "What do you like to do during a long journey?" },
        { id: "s5-p1-q3", topic: "Getting around", text: "Would you prefer to walk more than you do now?" },
        { id: "s5-p1-q4", topic: "Friends", text: "Now let's talk about friends. How often do you meet your friends?" },
        { id: "s5-p1-q5", topic: "Friends", text: "What do you enjoy doing together?" },
        { id: "s5-p1-q6", topic: "Friends", text: "Do you find it easy to make new friends?" },
      ],
    },
    {
      id: "part2",
      title: "Part 2",
      label: "Individual long turn",
      intro: PART2_INTRO,
      prepSeconds: 60,
      maxAnswerSeconds: 120,
      cueCard: {
        id: "s5-p2-q1",
        text: "Describe a time when you helped someone.",
        bullets: ["who you helped", "what the situation was", "what you did to help"],
        closing: "and explain how you felt after helping this person.",
      },
      roundOff: { id: "s5-p2-q2", text: "Do people often ask you for help?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about a time when you helped someone. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      shortAnswerSeconds: 15,
      questions: [
        { id: "s5-p3-q1", text: "In what ways do neighbours help each other where you live?", followUp: { id: "s5-p3-q1f", text: "Was that different in the past?" } },
        { id: "s5-p3-q2", text: "How can children learn to help other people?", followUp: { id: "s5-p3-q2f", text: "Is that more the job of parents or of schools?" } },
        { id: "s5-p3-q3", text: "Why do some people give their free time to help strangers?" },
        { id: "s5-p3-q4", text: "Some people say that life in big cities makes people less willing to help each other. What do you think?", followUp: { id: "s5-p3-q4f", text: "Could anything be done about that?" } },
        { id: "s5-p3-q5", text: "Should helping people in need be mainly the responsibility of governments, or of ordinary people?" },
      ],
    },
  ],
};

export const speaking6 = {
  id: "speaking-6",
  module: "speaking",
  title: "Speaking Practice Test 6",
  summary: "Part 1: mobile phones, and parks. Part 2: a celebration you enjoyed. Part 3: festivals and traditions.",
  durationMinutes: 14,
  durationLabel: "11–14 minutes",
  difficulty: "Standard",
  parts: [
    {
      id: "part1",
      title: "Part 1",
      label: "Introduction and interview",
      intro: PART1_INTRO,
      maxAnswerSeconds: 45,
      questions: [
        { id: "s6-p1-q1", topic: "Mobile phones", text: "Let's talk about mobile phones. What do you use your phone for most?" },
        { id: "s6-p1-q2", topic: "Mobile phones", text: "Are there times when you prefer to switch your phone off?" },
        { id: "s6-p1-q3", topic: "Mobile phones", text: "Do you prefer calling people or sending them messages? Why?" },
        { id: "s6-p1-q4", topic: "Parks", text: "Now let's talk about parks. Is there a park near your home?" },
        { id: "s6-p1-q5", topic: "Parks", text: "What do people usually do in parks in your area?" },
        { id: "s6-p1-q6", topic: "Parks", text: "Did you spend much time outdoors when you were younger?" },
      ],
    },
    {
      id: "part2",
      title: "Part 2",
      label: "Individual long turn",
      intro: PART2_INTRO,
      prepSeconds: 60,
      maxAnswerSeconds: 120,
      cueCard: {
        id: "s6-p2-q1",
        text: "Describe a celebration that you enjoyed.",
        bullets: ["what the celebration was for", "where it took place and who was there", "what people did"],
        closing: "and explain why you enjoyed it.",
      },
      roundOff: { id: "s6-p2-q2", text: "Do you like organising celebrations yourself?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about a celebration you enjoyed. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      shortAnswerSeconds: 15,
      questions: [
        { id: "s6-p3-q1", text: "What kinds of events do people in your country like to celebrate?", followUp: { id: "s6-p3-q1f", text: "Which of those do you think is the most important?" } },
        { id: "s6-p3-q2", text: "How have traditional celebrations changed over the last few decades?" },
        { id: "s6-p3-q3", text: "Do you think people spend too much money on celebrations such as weddings?", followUp: { id: "s6-p3-q3f", text: "Why do you think they do it?" } },
        { id: "s6-p3-q4", text: "What can a town gain from holding a festival that attracts visitors?", followUp: { id: "s6-p3-q4f", text: "Are there any disadvantages for local people?" } },
        { id: "s6-p3-q5", text: "Some people worry that local traditions will disappear as countries become more alike. How far do you agree?" },
      ],
    },
  ],
};
