/**
 * Academic Reading Practice Test 1. All passages are original texts written
 * for Bandscope. Each question's `evidence` must be an exact quote from its
 * passage; tests/test-data.test.js enforces this.
 */

export const TFNG = [
  { key: "TRUE", text: "if the statement agrees with the information" },
  { key: "FALSE", text: "if the statement contradicts the information" },
  { key: "NOT GIVEN", text: "if there is no information on this" },
];

export const YNNG = [
  { key: "YES", text: "if the statement agrees with the claims of the writer" },
  { key: "NO", text: "if the statement contradicts the claims of the writer" },
  { key: "NOT GIVEN", text: "if it is impossible to say what the writer thinks about this" },
];

const passage1 = {
  title: "A Short History of the Pencil",
  paragraphs: [
    { text: "Few objects are as ordinary as the pencil. It is cheap, it needs no power supply and it is so familiar that most people never think about how it is made. Yet the modern pencil is the result of several centuries of experiment, accident and international rivalry." },
    { text: "The story usually begins in the sixteenth century in Borrowdale, a valley in the north-west of England, where a large deposit of unusually pure graphite was found. According to local legend, the deposit was exposed when a storm uprooted a tree, although there is no written record of the event. At the time, nobody understood what the substance was. Because it left a dark grey mark and looked similar to lead, it was called 'plumbago', meaning lead ore. The belief that pencils contain lead has survived to this day, even though no pencil has ever used lead as its writing core. Shepherds in the area are said to have used lumps of the material to mark their sheep." },
    { text: "Borrowdale graphite was so solid that it could be sawn into thin sticks. These sticks were soft and broke easily, and they also blackened the user's hands, so people began wrapping them in string or sheepskin. Later, craftsmen in Italy and Germany found a better solution: they placed the graphite inside a hollow wooden holder, which protected both the stick and the hand that held it. Meanwhile, the graphite itself became so valuable that the mine was guarded, and in the eighteenth century the British parliament made stealing it a serious criminal offence." },
    { text: "Pencil makers in other countries faced a problem: the only graphite pure enough to be sawn into sticks came from England. In Germany, manufacturers mixed powdered graphite with sulphur and other substances, but the result was scratchy and inconsistent. The breakthrough came in France in 1795. Because of the war with Britain, France could no longer import English graphite, and an engineer called Nicolas-Jacques Conté was asked to find an alternative. Conté mixed powdered graphite with clay and water, pressed the mixture into moulds and fired it in a kiln. His method had a crucial advantage: by changing the proportion of clay, he could control how hard or soft the pencil was. More clay produced a harder pencil and a lighter line; less clay produced a softer pencil and a darker line. With various refinements, Conté's process is still the basis of pencil manufacture today." },
    { text: "In the nineteenth century, the pencil became a mass-produced object. In the United States, machines were developed to cut wooden slats, carve grooves into them, insert the cores and glue the halves together, which reduced the cost of a pencil dramatically. Erasers were not new. As early as 1770, the English scientist Joseph Priestley had noted that a substance called India rubber could remove pencil marks. In 1858, an American named Hymen Lipman received a patent for a pencil with a piece of rubber attached to one end. Years later, however, the Supreme Court declared the patent invalid, on the grounds that it simply combined two things that already existed." },
    { text: "Even the colour of pencils has a history. In the 1890s, a manufacturer in Austria-Hungary launched an expensive, high-quality pencil painted yellow, and other companies soon copied the colour to suggest that their products were of similar quality. Several explanations have been offered for why yellow was chosen in the first place, but none has been confirmed. In North America, yellow is still the most common colour for pencils, while in many other countries pencils are sold in a wide range of colours." },
    { text: "Today, billions of pencils are produced every year. Digital devices have replaced them for many purposes, but the pencil survives because of qualities that are easy to overlook: it is cheap, it works in conditions where many pens fail, such as extreme cold, and anything it writes can be erased." },
  ],
};

const passage2 = {
  title: "Sleeping with One Eye Open",
  lettered: true,
  paragraphs: [
    { letter: "A", text: "Sleep is a risky business. An animal that is asleep cannot watch for predators, look for food or protect its young. It might seem that evolution would have eliminated such a dangerous state, and yet nearly every animal that scientists have studied sleeps in some form. Some species, however, have found a way to reduce the danger. In a state known as unihemispheric slow-wave sleep, one half of the brain enters deep sleep while the other half remains awake. Often, the eye connected to the waking half of the brain stays open." },
    { letter: "B", text: "The best-known examples are dolphins and whales. Unlike land mammals, they cannot breathe automatically while unconscious, because each breath requires them to rise to the surface and open their blowhole. Sleeping with both halves of the brain at once could therefore be fatal. By resting one hemisphere at a time, dolphins are able to keep swimming, surfacing and watching their surroundings. Their capacity for continuous alertness is remarkable: in one study, two dolphins carried out an echolocation task almost without a break for five days and showed no obvious decline in accuracy." },
    { letter: "C", text: "Birds use the same strategy, and they appear to be able to control it. In a well-known experiment, researchers placed four mallard ducks side by side in a row and recorded their brain activity while they slept. The two ducks at the ends of the row, which were more exposed, spent far more time in unihemispheric sleep than the two in the middle. More strikingly, the ducks at the ends kept open the eye facing away from the group, towards the direction from which a predator would be most likely to approach." },
    { letter: "D", text: "In some animals, the type of sleep depends on where they are. Northern fur seals spend part of the year on land and part at sea. On land, they sleep much like other mammals, with both halves of the brain resting together. In water, they switch to unihemispheric sleep, floating on their side and keeping one flipper moving to stay in position. Researchers have also found that another stage of sleep, associated with dreaming in humans, almost disappears while the seals are at sea and returns when they come back to land." },
    { letter: "E", text: "Perhaps the most extreme case is that of the great frigatebird, which can stay in the air for weeks while it searches the ocean for food. In 2016, scientists attached small devices to frigatebirds to record their brain activity during long flights. They found that the birds did sleep in flight, sometimes with one hemisphere and sometimes with both, but only in bursts lasting a few seconds, mostly while circling in rising air. In total, the birds slept for less than an hour a day in flight, compared with more than twelve hours a day when they were back on land." },
    { letter: "F", text: "Humans do not sleep with half of the brain, but a weak version of the same mechanism may exist in us. Many people sleep badly on their first night in an unfamiliar place, a phenomenon known as the first-night effect. A 2016 study found that on the first night in a laboratory, one hemisphere of the volunteers' brains remained more responsive during deep sleep than the other. When the researchers played unusual sounds to the volunteers while they slept, those processed by the more alert hemisphere woke them more quickly. The researchers suggested that the brain keeps partial watch in a new environment, just in case." },
    { letter: "G", text: "Many questions remain. It is not clear whether unihemispheric sleep is as restorative as ordinary sleep, or whether animals that rely on it pay a hidden price. The frigatebirds suggest that some animals can cope with very little sleep under certain conditions, which challenges the assumption that sleep loss always damages performance. Nevertheless, there is no evidence that humans could train themselves to sleep with one half of the brain at a time, and scientists warn against drawing that conclusion." },
  ],
};

const passage3 = {
  title: "The Case for Boredom",
  paragraphs: [
    { text: "We live in an age that treats boredom as a problem to be solved. Thanks to the smartphone, no moment of waiting ever needs to be empty: in queues, on trains and even at traffic lights, many of us reach for a screen the instant there is nothing else to do. The assumption behind this behaviour is that boredom is wasted time, an unpleasant gap to be filled as quickly as possible. I want to argue that this assumption is mistaken, though not entirely for the reasons usually given." },
    { text: "The most common defence of boredom is that it makes people more creative. A study frequently cited in support of this idea was carried out in 2014 by two psychologists in the north of England. Participants who had first spent fifteen minutes copying numbers from a telephone directory later thought of more uses for a pair of plastic cups than participants who had not done the dull task. Findings like these are interesting, but I think they have been asked to carry more weight than they can bear. The effects were modest, the tasks were artificial, and creativity measured by counting uses for a cup is a long way from writing a novel or solving a scientific problem." },
    { text: "The better argument, in my view, is that boredom is information. Like hunger or pain, it is a signal: it tells us that what we are doing is failing to engage us, and that our attention is looking for something more meaningful. Psychologists who study the emotion have described boredom as a call to action rather than a state of rest. If we silence that signal the moment it appears, we lose the chance to ask what it is telling us, whether that is to change a habit, find more demanding work or simply stop doing something that no longer matters to us." },
    { text: "There is also reason to suspect that constant stimulation does not cure boredom at all. Several surveys have found that people who use their smartphones most heavily report feeling bored more often, not less. It is not yet clear which causes which: perhaps people who are easily bored turn to their phones, or perhaps the habit of constant checking makes ordinary life seem dull by comparison. Either way, the phone does not appear to be the remedy it promises to be." },
    { text: "Much the same applies to children. Many parents feel guilty when a child complains of boredom, and respond by filling every afternoon with organised activities. I am not suggesting that parents should stop organising activities, or that children should be left without stimulation. But a child who is occasionally left to cope with an empty afternoon has an opportunity to discover what genuinely interests them, rather than simply following an adult's plan." },
    { text: "None of this means that boredom is always harmless. Chronic boredom, the kind that persists for months or years, is associated with serious problems, including depression and risky behaviour. And the boredom of a worker doing the same repetitive task all day is not a creative opportunity; it is a design problem, and it is the responsibility of employers to solve it. It would be wrong, therefore, to take a romantic view of boredom, as if it were always a doorway to self-discovery." },
    { text: "The point, then, is not to seek out boredom, but to be able to tolerate it for short periods. The next time you find yourself waiting with nothing to do, it may be worth noticing the feeling for a moment before reaching for your phone. You may find that it has something to tell you." },
  ],
};

export const reading1 = {
  id: "reading-1",
  module: "reading",
  variant: "academic",
  title: "Academic Reading Practice Test 1",
  summary: "Three original passages: the history of the pencil, unihemispheric sleep in animals, and an argument about boredom.",
  questionCount: 40,
  durationMinutes: 60,
  durationLabel: "60 minutes",
  difficulty: "Standard (not calibrated against live tests)",
  conversionTable: "reading-academic",
  sections: [
    {
      id: "passage1",
      title: "Passage 1",
      context: "You should spend about 20 minutes on Questions 1–13.",
      passage: passage1,
      groups: [
        {
          id: "r1-g1",
          kind: "tfng",
          inputType: "choice",
          title: "Questions 1–6",
          instructions: "Do the following statements agree with the information given in the passage?",
          options: TFNG,
          questions: [
            { number: 1, prompt: "There is written evidence that a storm exposed the Borrowdale graphite.", answer: ["FALSE"], evidence: "there is no written record of the event", explanation: "The storm story is described as a local legend with 'no written record', which contradicts the claim of written evidence." },
            { number: 2, prompt: "When it was first found, graphite was mistaken for a form of lead.", answer: ["TRUE"], evidence: "Because it left a dark grey mark and looked similar to lead, it was called 'plumbago', meaning lead ore.", explanation: "It was named 'lead ore' because it looked like lead, even though pencils have never contained lead." },
            { number: 3, prompt: "Stealing graphite was punished more severely than stealing other goods.", answer: ["NOT GIVEN"], evidence: "the British parliament made stealing it a serious criminal offence", explanation: "The passage says graphite theft became a serious offence, but it makes no comparison with punishments for stealing anything else." },
            { number: 4, prompt: "Wooden pencil holders made in Italy sold better than those made in Germany.", answer: ["NOT GIVEN"], evidence: "craftsmen in Italy and Germany found a better solution", explanation: "Both countries are mentioned together. Nothing is said about which country's holders sold better." },
            { number: 5, prompt: "Conté was able to produce pencils of different hardness.", answer: ["TRUE"], evidence: "by changing the proportion of clay, he could control how hard or soft the pencil was", explanation: "Varying the clay content let Conté control how hard or soft the pencil was." },
            { number: 6, prompt: "Most manufacturers stopped using Conté's method during the twentieth century.", answer: ["FALSE"], evidence: "With various refinements, Conté's process is still the basis of pencil manufacture today.", explanation: "The process is 'still the basis of pencil manufacture today', so it was not abandoned." },
          ],
        },
        {
          id: "r1-g2",
          kind: "completion",
          inputType: "text",
          layout: "notes",
          title: "Questions 7–10",
          instructions: "Complete the notes below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
          wordLimit: { words: 2, number: false },
          wordLimitLabel: "NO MORE THAN TWO WORDS",
          heading: "Making pencils",
          lines: [
            "## Conté's process (1795)",
            "Powdered graphite was combined with clay and {7}",
            "The mixture was pressed into moulds and heated in a {8}",
            "Adding more clay gave a harder pencil and a {9} line",
            "## Nineteenth century",
            "In the United States, {10} were developed to cut and assemble pencils",
          ],
          questions: [
            { number: 7, answer: ["water"], evidence: "Conté mixed powdered graphite with clay and water", explanation: "Graphite was mixed with clay and water." },
            { number: 8, answer: ["kiln"], evidence: "pressed the mixture into moulds and fired it in a kiln", explanation: "The mixture was fired in a kiln." },
            { number: 9, answer: ["lighter"], evidence: "More clay produced a harder pencil and a lighter line", explanation: "More clay gave a harder pencil and a lighter line." },
            { number: 10, answer: ["machines"], evidence: "In the United States, machines were developed to cut wooden slats", explanation: "Machines were developed to cut slats, insert the cores and glue the halves together." },
          ],
        },
        {
          id: "r1-g3",
          kind: "short-answer",
          inputType: "text",
          title: "Questions 11–13",
          instructions: "Answer the questions below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
          wordLimit: { words: 2, number: false },
          wordLimitLabel: "NO MORE THAN TWO WORDS",
          questions: [
            { number: 11, prompt: "What substance did Priestley say could remove pencil marks?", answer: ["India rubber", "rubber"], evidence: "a substance called India rubber could remove pencil marks", explanation: "Priestley noted that India rubber could remove pencil marks." },
            { number: 12, prompt: "Which body ruled that Lipman's patent was not valid?", answer: ["Supreme Court"], evidence: "the Supreme Court declared the patent invalid", explanation: "The Supreme Court declared the patent invalid. Note that 'the Supreme Court' is three words, which exceeds the two-word limit." },
            { number: 13, prompt: "In which region are yellow pencils still the most common?", answer: ["North America"], evidence: "In North America, yellow is still the most common colour for pencils", explanation: "Yellow is still the most common pencil colour in North America." },
          ],
        },
      ],
    },
    {
      id: "passage2",
      title: "Passage 2",
      context: "You should spend about 20 minutes on Questions 14–26.",
      passage: passage2,
      groups: [
        {
          id: "r1-g4",
          kind: "headings",
          inputType: "choice",
          title: "Questions 14–19",
          instructions: "The passage has seven paragraphs, A–G. Choose the correct heading for paragraphs B–G from the list of headings below.",
          optionsTitle: "List of Headings",
          example: { label: "Paragraph A", answer: "iii" },
          options: [
            { key: "i", text: "A behaviour that changes with location" },
            { key: "ii", text: "Staying partly awake on long journeys" },
            { key: "iii", text: "Why sleep presents a danger" },
            { key: "iv", text: "A weaker form of the same response in people" },
            { key: "v", text: "Evidence that animals can choose which eye stays open" },
            { key: "vi", text: "Unanswered questions about a remarkable ability" },
            { key: "vii", text: "Breathing as a reason to stay alert" },
            { key: "viii", text: "How scientists first measured brain activity" },
            { key: "ix", text: "The cost of sleep loss in modern societies" },
          ],
          questions: [
            { number: 14, prompt: "Paragraph B", answer: ["vii"], evidence: "they cannot breathe automatically while unconscious", explanation: "Dolphins must consciously surface to breathe, so sleeping with both hemispheres could be fatal." },
            { number: 15, prompt: "Paragraph C", answer: ["v"], evidence: "the ducks at the ends kept open the eye facing away from the group", explanation: "The ducks at the ends of the row kept the outward-facing eye open, showing control over the behaviour." },
            { number: 16, prompt: "Paragraph D", answer: ["i"], evidence: "In some animals, the type of sleep depends on where they are.", explanation: "Fur seals sleep with both hemispheres on land and with one hemisphere in water." },
            { number: 17, prompt: "Paragraph E", answer: ["ii"], evidence: "the birds did sleep in flight, sometimes with one hemisphere and sometimes with both", explanation: "Frigatebirds sleep briefly during flights lasting weeks." },
            { number: 18, prompt: "Paragraph F", answer: ["iv"], evidence: "a weak version of the same mechanism may exist in us", explanation: "The first-night effect is presented as a weak human version of the same mechanism." },
            { number: 19, prompt: "Paragraph G", answer: ["vi"], evidence: "Many questions remain.", explanation: "The paragraph sets out what is still unknown about unihemispheric sleep." },
          ],
        },
        {
          id: "r1-g5",
          kind: "paragraph-match",
          inputType: "choice",
          title: "Questions 20–23",
          instructions: "The passage has seven paragraphs, A–G. Which paragraph contains the following information? You may use any letter more than once.",
          optionKeys: ["A", "B", "C", "D", "E", "F", "G"],
          questions: [
            { number: 20, prompt: "a comparison of how long an animal sleeps in two different situations", answer: ["E"], evidence: "less than an hour a day in flight, compared with more than twelve hours a day when they were back on land", explanation: "Paragraph E compares frigatebirds' sleep in flight with their sleep on land." },
            { number: 21, prompt: "a reference to an experiment in which sounds were used", answer: ["F"], evidence: "When the researchers played unusual sounds to the volunteers while they slept", explanation: "Paragraph F describes researchers playing unusual sounds to sleeping volunteers." },
            { number: 22, prompt: "a claim that sleep is found in almost all animals that have been studied", answer: ["A"], evidence: "nearly every animal that scientists have studied sleeps in some form", explanation: "Paragraph A states that nearly every animal studied sleeps in some form." },
            { number: 23, prompt: "a description of animals continuing a task for several days", answer: ["B"], evidence: "two dolphins carried out an echolocation task almost without a break for five days", explanation: "Paragraph B describes dolphins performing an echolocation task for five days." },
          ],
        },
        {
          id: "r1-g6",
          kind: "completion",
          inputType: "text",
          layout: "sentences",
          title: "Questions 24–26",
          instructions: "Complete the sentences below. Choose ONE WORD ONLY from the passage for each answer.",
          wordLimit: { words: 1, number: false },
          wordLimitLabel: "ONE WORD ONLY",
          lines: [
            "The ducks at the ends of the row kept open the eye that faced away from the {24}.",
            "Fur seals sleeping in water keep one {25} moving.",
            "Frigatebirds slept mainly while circling in rising {26}.",
          ],
          questions: [
            { number: 24, answer: ["group"], evidence: "kept open the eye facing away from the group", explanation: "The eye facing away from the group stayed open." },
            { number: 25, answer: ["flipper"], evidence: "keeping one flipper moving to stay in position", explanation: "Seals keep one flipper moving to stay in position." },
            { number: 26, answer: ["air"], evidence: "mostly while circling in rising air", explanation: "They slept mostly while circling in rising air." },
          ],
        },
      ],
    },
    {
      id: "passage3",
      title: "Passage 3",
      context: "You should spend about 20 minutes on Questions 27–40.",
      passage: passage3,
      groups: [
        {
          id: "r1-g7",
          kind: "mcq",
          inputType: "choice",
          title: "Questions 27–30",
          instructions: "Choose the correct letter, A, B, C or D.",
          questions: [
            {
              number: 27,
              prompt: "In the first paragraph, the writer suggests that people use their phones while waiting in order to",
              options: [
                { key: "A", text: "avoid having nothing to do." },
                { key: "B", text: "communicate more efficiently." },
                { key: "C", text: "keep up with the news." },
                { key: "D", text: "appear busy to other people." },
              ],
              answer: ["A"],
              evidence: "many of us reach for a screen the instant there is nothing else to do",
              explanation: "People reach for a screen the moment there is nothing else to do, treating boredom as a gap to fill.",
            },
            {
              number: 28,
              prompt: "What is the writer's opinion of the 2014 study?",
              options: [
                { key: "A", text: "It was poorly designed." },
                { key: "B", text: "Its significance has been overstated." },
                { key: "C", text: "It proves that boredom improves creativity." },
                { key: "D", text: "It should be repeated with more participants." },
              ],
              answer: ["B"],
              evidence: "I think they have been asked to carry more weight than they can bear",
              explanation: "The writer finds the results interesting but says they have been asked to 'carry more weight than they can bear', meaning their importance has been exaggerated.",
            },
            {
              number: 29,
              prompt: "The writer compares boredom with hunger and pain in order to",
              options: [
                { key: "A", text: "show that it can be physically harmful." },
                { key: "B", text: "suggest that it has a useful purpose." },
                { key: "C", text: "argue that it cannot be controlled." },
                { key: "D", text: "explain why people dislike it." },
              ],
              answer: ["B"],
              evidence: "Like hunger or pain, it is a signal",
              explanation: "Like hunger and pain, boredom is a signal that tells us something useful about what we are doing.",
            },
            {
              number: 30,
              prompt: "What does the writer say about the surveys of smartphone users?",
              options: [
                { key: "A", text: "They show that phones cause boredom." },
                { key: "B", text: "They involved too few people." },
                { key: "C", text: "They do not show which factor is the cause." },
                { key: "D", text: "They contradict earlier research." },
              ],
              answer: ["C"],
              evidence: "It is not yet clear which causes which",
              explanation: "The writer says it is not clear whether boredom leads to phone use or phone use leads to boredom.",
            },
          ],
        },
        {
          id: "r1-g8",
          kind: "ynng",
          inputType: "choice",
          title: "Questions 31–35",
          instructions: "Do the following statements agree with the claims of the writer in the passage?",
          options: YNNG,
          questions: [
            { number: 31, prompt: "Most people who use their phones while waiting are aware that they are avoiding boredom.", answer: ["NOT GIVEN"], evidence: "many of us reach for a screen the instant there is nothing else to do", explanation: "The writer describes the behaviour but says nothing about whether people are aware of their motives." },
            { number: 32, prompt: "The tasks used in creativity experiments can be very different from real creative work.", answer: ["YES"], evidence: "creativity measured by counting uses for a cup is a long way from writing a novel or solving a scientific problem", explanation: "The writer calls the tasks artificial and far from real creative work." },
            { number: 33, prompt: "Boredom should be ended as quickly as possible.", answer: ["NO"], evidence: "If we silence that signal the moment it appears, we lose the chance to ask what it is telling us", explanation: "The writer argues against ending boredom immediately, because we lose the information it gives us." },
            { number: 34, prompt: "Parents should stop arranging activities for their children.", answer: ["NO"], evidence: "I am not suggesting that parents should stop organising activities", explanation: "The writer explicitly rejects this idea." },
            { number: 35, prompt: "Employers should take steps to reduce boredom in repetitive jobs.", answer: ["YES"], evidence: "it is the responsibility of employers to solve it", explanation: "The writer calls boredom in repetitive work a design problem that employers are responsible for solving." },
          ],
        },
        {
          id: "r1-g9",
          kind: "summary-box",
          inputType: "choice",
          title: "Questions 36–40",
          instructions: "Complete the summary using the list of words, A–I, below.",
          heading: "The writer's argument",
          optionsTitle: "Word list",
          options: [
            { key: "A", text: "limited" },
            { key: "B", text: "information" },
            { key: "C", text: "romantic" },
            { key: "D", text: "problems" },
            { key: "E", text: "tolerate" },
            { key: "F", text: "avoid" },
            { key: "G", text: "pleasure" },
            { key: "H", text: "scientific" },
            { key: "I", text: "practical" },
          ],
          lines: [
            "The writer believes that the popular claim that boredom leads to creativity rests on evidence that is too {36}. A more convincing view is that boredom gives us {37} about whether our activities are meaningful. However, the writer warns against taking a {38} view of boredom, because boredom that lasts for a long time is linked to serious {39}. What matters most is being able to {40} boredom for short periods.",
          ],
          questions: [
            { number: 36, answer: ["A"], evidence: "The effects were modest, the tasks were artificial", explanation: "The evidence is limited: modest effects from artificial tasks." },
            { number: 37, answer: ["B"], evidence: "The better argument, in my view, is that boredom is information.", explanation: "The writer's preferred argument is that boredom is information." },
            { number: 38, answer: ["C"], evidence: "It would be wrong, therefore, to take a romantic view of boredom", explanation: "The writer warns against a romantic view of boredom." },
            { number: 39, answer: ["D"], evidence: "is associated with serious problems, including depression and risky behaviour", explanation: "Chronic boredom is linked to serious problems such as depression." },
            { number: 40, answer: ["E"], evidence: "to be able to tolerate it for short periods", explanation: "The writer's conclusion is that we should be able to tolerate boredom briefly." },
          ],
        },
      ],
    },
  ],
};
