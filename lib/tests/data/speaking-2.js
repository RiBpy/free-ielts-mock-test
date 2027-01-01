/** Speaking Practice Tests 2 and 3. Original questions in the three-part IELTS format. */

const PART1_INTRO = "In this first part, I'd like to ask you some questions about yourself.";
const PART2_INTRO =
  "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish.";

export const speaking2 = {
  id: "speaking-2",
  module: "speaking",
  title: "Speaking Practice Test 2",
  summary: "Part 1: work or studies, and the weather. Part 2: a place you would like to visit again. Part 3: travel and tourism.",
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
        { id: "s2-p1-q1", topic: "Work or studies", text: "Let's talk about what you do. Do you work, or are you a student?" },
        { id: "s2-p1-q2", topic: "Work or studies", text: "What do you enjoy most about your work or your studies?" },
        { id: "s2-p1-q3", topic: "Work or studies", text: "Is there anything you find difficult about it?" },
        { id: "s2-p1-q4", topic: "Weather", text: "Now let's talk about the weather. What kind of weather do you like best?" },
        { id: "s2-p1-q5", topic: "Weather", text: "Does the weather ever change your plans?" },
        { id: "s2-p1-q6", topic: "Weather", text: "Has the weather where you live changed since you were a child?" },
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
        id: "s2-p2-q1",
        text: "Describe a place you have visited that you would like to go back to.",
        bullets: ["where it is", "when you went there", "what you did there"],
        closing: "and explain why you would like to go back.",
      },
      roundOff: { id: "s2-p2-q2", text: "Do you often visit places you haven't been to before?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about a place you would like to visit again. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      shortAnswerSeconds: 15,
      questions: [
        { id: "s2-p3-q1", text: "Why do you think some people prefer to go back to places they already know, rather than try somewhere new?", followUp: { id: "s2-p3-q1f", text: "Is that a good thing, do you think?" } },
        { id: "s2-p3-q2", text: "How has tourism changed in your country in recent years?" },
        { id: "s2-p3-q3", text: "What problems can large numbers of tourists cause for a city?", followUp: { id: "s2-p3-q3f", text: "How could those problems be reduced?" } },
        { id: "s2-p3-q4", text: "Do you think people will travel more or less in the future?", followUp: { id: "s2-p3-q4f", text: "Why do you think so?" } },
        { id: "s2-p3-q5", text: "Some people say you can learn more about a country from its books and films than from a short holiday there. What's your view?" },
      ],
    },
  ],
};

export const speaking3 = {
  id: "speaking-3",
  module: "speaking",
  title: "Speaking Practice Test 3",
  summary: "Part 1: food, and free time. Part 2: a person who has influenced you. Part 3: role models and influence.",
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
        { id: "s3-p1-q1", topic: "Food", text: "Let's talk about food. What kind of food do you eat most often?" },
        { id: "s3-p1-q2", topic: "Food", text: "Do you prefer eating at home or eating out?" },
        { id: "s3-p1-q3", topic: "Food", text: "Is there any food you didn't like as a child but enjoy now?" },
        { id: "s3-p1-q4", topic: "Free time", text: "Now let's talk about free time. What do you usually do in your free time?" },
        { id: "s3-p1-q5", topic: "Free time", text: "Do you have more free time now than you did a few years ago?" },
        { id: "s3-p1-q6", topic: "Free time", text: "Is there a new hobby you would like to try?" },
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
        id: "s3-p2-q1",
        text: "Describe a person who has had an important influence on you.",
        bullets: ["who this person is", "how you know them", "what they have done for you"],
        closing: "and explain how they have influenced you.",
      },
      roundOff: { id: "s3-p2-q2", text: "Are you still in touch with this person?", maxAnswerSeconds: 20 },
    },
    {
      id: "part3",
      title: "Part 3",
      label: "Discussion",
      intro: "We've been talking about a person who has influenced you. Now I'd like to discuss with you some more general questions related to this.",
      maxAnswerSeconds: 75,
      shortAnswerSeconds: 15,
      questions: [
        { id: "s3-p3-q1", text: "What kinds of people do young people look up to today?", followUp: { id: "s3-p3-q1f", text: "Why do you think that is?" } },
        { id: "s3-p3-q2", text: "Do you think famous people have a responsibility to set a good example?" },
        { id: "s3-p3-q3", text: "How important are teachers in shaping a child's future?", followUp: { id: "s3-p3-q3f", text: "Is that more or less true than it was in the past?" } },
        { id: "s3-p3-q4", text: "In what ways do parents influence the choices their children make as adults?" },
        { id: "s3-p3-q5", text: "Is social media a good or a bad influence on young people?", followUp: { id: "s3-p3-q5f", text: "Can you give an example?" } },
      ],
    },
  ],
};
