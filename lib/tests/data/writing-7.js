/**
 * Writing Practice Tests 7 and 8. Prompts are original. Maps and chart data
 * are illustrative and do not describe a real place.
 */

const LAKE = { shape: "lake", x: 230, y: 85, w: 140, h: 95, label: "Lake", labelAt: { x: 322, y: 118 } };
const MAIN_ROAD = { shape: "road", points: [[0, 280], [480, 280]], label: "Main road", labelAt: { x: 400, y: 281 } };

export const writing7 = {
  id: "writing-7",
  module: "writing",
  title: "Writing Practice Test 7",
  summary: "Academic: two maps of a lake and its surroundings and a discussion essay on how cities should grow. General Training: a letter to the local council and an opinion essay on children and mobile phones.",
  durationMinutes: 60,
  durationLabel: "60 minutes",
  difficulty: "Standard",
  variants: {
    academic: {
      label: "Academic",
      task1: {
        type: "academic-map",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "The maps below show a lake and the area around it in 1995 and in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "map",
          title: "The lake and the area around it",
          maps: [
            {
              name: "1995",
              // Read by screen readers and by the AI examiner: it must name every labelled feature.
              description:
                "Map of 1995. Main road: runs from west to east along the southern edge. Lake: in the centre. Jetty: on the western shore of the lake. Footpath: one path, from the main road north to the western shore of the lake. Woodland: a large area filling the north-west. Farmland: in the south-west, between the woodland and the main road, with a farmhouse on its eastern side. Fields: along the whole eastern side.",
              features: [
                { shape: "trees", x: 15, y: 30, w: 185, h: 105, label: "Woodland" },
                { shape: "field", x: 15, y: 160, w: 170, h: 100, label: "Farmland", labelAt: { x: 62, y: 190 } },
                { shape: "building", x: 103, y: 218, w: 74, h: 28, label: "Farmhouse" },
                { shape: "field", x: 395, y: 45, w: 75, h: 215, label: "Fields" },
                LAKE,
                { shape: "path", points: [[205, 270], [205, 150], [231, 136]], label: "Footpath", labelAt: { x: 212, y: 222, anchor: "start" } },
                { shape: "building", x: 226, y: 132, w: 32, h: 9, label: "Jetty", labelAt: { x: 264, y: 138, anchor: "start" } },
                MAIN_ROAD,
              ],
            },
            {
              name: "2022",
              description:
                "Map of 2022. Main road: runs from west to east along the southern edge. Lake: in the centre, the same size as in 1995. Boat hire: a building on the western shore of the lake. Footpath: from the main road north to the western shore of the lake, and all the way round the lake. Café: between the southern shore of the lake and the main road. Woodland: a small area in the far north-west. Campsite: between the woodland and the lake, in the north-west. Car park: in the south-west, beside the main road. Visitor centre: a building just east of the car park. Playground: in the north-east. Picnic area: in the south-east.",
              features: [
                { shape: "trees", x: 15, y: 30, w: 85, h: 105, label: "Woodland" },
                { shape: "area", x: 108, y: 32, w: 88, h: 100, label: "Campsite" },
                { shape: "area", x: 15, y: 170, w: 76, h: 90, label: "Car park" },
                { shape: "building", x: 99, y: 218, w: 92, h: 28, label: "Visitor centre" },
                { shape: "area", x: 398, y: 45, w: 74, h: 98, label: "Playground" },
                { shape: "area", x: 398, y: 155, w: 74, h: 105, label: "Picnic area" },
                LAKE,
                { shape: "loop", x: 214, y: 69, w: 172, h: 127 },
                { shape: "path", points: [[205, 270], [205, 160], [216, 148]], label: "Footpath", labelAt: { x: 212, y: 222, anchor: "start" } },
                { shape: "building", x: 222, y: 126, w: 62, h: 24, label: "Boat hire" },
                { shape: "building", x: 292, y: 212, w: 46, h: 26, label: "Café" },
                MAIN_ROAD,
              ],
            },
          ],
          note: "Maps of an imaginary place, created for this practice test.",
        },
      },
      task2: {
        type: "discussion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people think that tall buildings are the best way to provide homes for a city's growing population. Others believe that cities should build new homes on the land around them.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
    general: {
      label: "General Training",
      task1: {
        type: "letter",
        register: "formal",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "You are worried about the safety of people who cross a busy road near your home.\n\nWrite a letter to the local council. In your letter\n• describe the road and who uses it\n• explain why it is dangerous\n• say what you would like the council to do\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear Sir or Madam,",
      },
      task2: {
        type: "opinion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people think that children should not have their own mobile phone until they are at least thirteen years old.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};

export const writing8 = {
  id: "writing-8",
  module: "writing",
  title: "Writing Practice Test 8",
  summary: "Academic: a line graph and a pie chart on library use and a problem/solution essay on inactive office work. General Training: a letter to a former colleague and an advantages/disadvantages essay on a four-day week.",
  durationMinutes: 60,
  durationLabel: "60 minutes",
  difficulty: "Standard",
  variants: {
    academic: {
      label: "Academic",
      task1: {
        type: "academic-chart",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "The line graph below shows the number of printed books and e-books borrowed from one city's libraries between 2010 and 2022. The pie chart shows the main reasons people gave for visiting the libraries in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "mixed",
          title: "Library use in one city",
          figures: [
            {
              kind: "line",
              title: "Books borrowed per year (thousands)",
              unit: "",
              max: 1000,
              step: 200,
              categories: ["2010", "2013", "2016", "2019", "2022"],
              seriesLabel: "Type of book",
              series: [
                { name: "Printed books", values: [920, 850, 730, 640, 480] },
                { name: "E-books", values: [20, 70, 160, 250, 410] },
              ],
            },
            {
              kind: "pie",
              title: "Main reason for visiting a library, 2022 (% of visitors)",
              unit: "%",
              categories: ["Borrowing books", "Studying or working", "Using computers", "Attending events"],
              seriesLabel: "Year",
              series: [{ name: "2022", values: [34, 29, 23, 14] }],
            },
          ],
          note: "Illustrative data created for this practice test.",
        },
      },
      task2: {
        type: "problem-solution",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Many people now have jobs in which they sit at a desk for most of the day and get very little exercise.\n\nWhat problems can this cause? What measures could be taken to address the situation?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
    general: {
      label: "General Training",
      task1: {
        type: "letter",
        register: "informal",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "You recently started a new job. A friend you used to work with has written to ask how it is going.\n\nWrite a letter to your friend. In your letter\n• describe your new job\n• compare it with the place where you worked together\n• invite your friend to do something with you soon\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear ……………,",
      },
      task2: {
        type: "advantages-disadvantages",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some companies now allow their staff to work four longer days a week instead of five.\n\nDo the advantages of this arrangement outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};
