/** Speaking Practice Test 1. Original questions in the three-part IELTS format. */

export const speaking1 = {
  id: "speaking-1",
  module: "speaking",
  title: "Speaking Practice Test 1",
  summary: "Part 1: home and reading. Part 2: a skill that took a long time to learn. Part 3: learning and skills in society.",
  durationMinutes: 14,
  durationLabel: "11–14 minutes",
  difficulty: "Standard",
  parts: [
    {
      id: "part1",
      title: "Part 1",
      label: "Introduction and interview",
      intro: "In this first part, I'd like to ask you some questions about yourself.",
      maxAnswerSeconds: 45,
      questions: [
        { id: "s1-p1-q1", topic: "Home", text: "Let's talk about where you live. Do you live in a house or an apartment?" },
        { id: "s1-p1-q2", topic: "Home", text: "What do you like most about the place where you live?" },
        { id: "s1-p1-q3", topic: "Home", text: "Is there anything you would like to change about your home?" },
        { id: "s1-p1-q4", topic: "Reading", text: "Now let's talk about reading. How often do you read for pleasure?" },
        { id: "s1-p1-q5", topic: "Reading", text: "Do you prefer reading on paper or on a screen? Why?" },
        { id: "s1-p1-q6", topic: "Reading", text: "Did you read much when you were a child?" },
      ],
    },
    {
      id: "part2",
      title: "Part 2",
      label: "Individual long turn",
      intro:
        "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish.",
      prepSeconds: 60,
      maxAnswerSeconds: 120,
      cueCard: {
        id: "s1-p2-q1",
        text: "Describe a skill that took you a long time to learn.",
        bullets: ["what the skill is", "when and how you learned it", "what difficulties you had while learning it"],
        closing: "and explain how you feel about this skill now.",
      },
      roundOff: { id: "s1-p2-q2", text: "Do you think you will use this skill in the future?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about a skill you learned. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      // A follow-up is asked only when the answer is shorter than shortAnswerSeconds,
      // mirroring how an examiner prompts a candidate to extend a minimal answer.
      shortAnswerSeconds: 15,
      questions: [
        { id: "s1-p3-q1", text: "What kinds of skills do young people in your country most want to learn?", followUp: { id: "s1-p3-q1f", text: "Why do you think those skills are so popular?" } },
        { id: "s1-p3-q2", text: "Do you think practical skills are valued as much as academic qualifications?", followUp: { id: "s1-p3-q2f", text: "Should that change?" } },
        { id: "s1-p3-q3", text: "Is it better to learn a new skill from a teacher or by yourself, for example using online videos?" },
        { id: "s1-p3-q4", text: "Some people say that older people find it harder to learn new skills. How far do you agree?", followUp: { id: "s1-p3-q4f", text: "What could make it easier for them?" } },
        { id: "s1-p3-q5", text: "How might the skills people need for work change in the next twenty years?" },
      ],
    },
  ],
};
