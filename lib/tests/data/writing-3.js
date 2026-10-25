/**
 * Writing Practice Tests 3 and 4. Prompts are original. Chart and table data
 * is illustrative and does not describe a real country or city.
 */

export const writing3 = {
  id: "writing-3",
  module: "writing",
  title: "Writing Practice Test 3",
  summary: "Academic: a line graph on leisure time and a discussion essay on school starting age. General Training: a letter about a training course and an opinion essay on towns and cities.",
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
          "The graph below shows the average number of hours per week that adults in one country spent on three leisure activities between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "line",
          title: "Average hours per week spent on leisure activities by adults",
          unit: " h",
          max: 25,
          step: 5,
          categories: ["2000", "2005", "2010", "2015", "2020"],
          seriesLabel: "Activity",
          series: [
            { name: "Watching television", values: [18, 17, 15, 12, 10] },
            { name: "Using the internet", values: [3, 7, 12, 18, 22] },
            { name: "Reading", values: [6, 6, 5, 4, 4] },
          ],
          note: "Illustrative data created for this practice test.",
        },
      },
      task2: {
        type: "discussion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people think that children should start formal education at a very young age. Others believe that they should not begin school until they are at least seven years old.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
    general: {
      label: "General Training",
      task1: {
        type: "letter",
        register: "semi-formal",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "You recently attended a training course that your employer paid for.\n\nWrite a letter to your manager. In your letter\n• describe what the course covered\n• explain how it has helped you in your work\n• suggest one way the course could be improved\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear ……………,",
      },
      task2: {
        type: "opinion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people believe that it is better to live in a small town than in a large city.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};

export const writing4 = {
  id: "writing-4",
  module: "writing",
  title: "Writing Practice Test 4",
  summary: "Academic: a table on how people travel in four cities and a two-part essay on longer lives. General Training: a complaint letter and a discussion essay on community work.",
  durationMinutes: 60,
  durationLabel: "60 minutes",
  difficulty: "Standard",
  variants: {
    academic: {
      label: "Academic",
      task1: {
        type: "academic-table",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "The table below shows the percentage of journeys made by four types of transport in four cities in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "table",
          title: "Share of journeys by type of transport, 2022 (%)",
          columns: ["City", "Car", "Public transport", "Bicycle", "Walking"],
          rows: [
            ["Northbay", "58", "21", "4", "17"],
            ["Eastfield", "34", "38", "9", "19"],
            ["Port Alma", "22", "30", "31", "17"],
            ["Westgate", "45", "27", "6", "22"],
          ],
          note: "Illustrative data created for this practice test.",
        },
      },
      task2: {
        type: "two-part",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "In many countries, people are now living longer than ever before.\n\nWhat are the reasons for this? What effects does it have on society?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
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
          "You recently bought a piece of kitchen equipment from a shop, but it does not work properly.\n\nWrite a letter to the manager of the shop. In your letter\n• describe the problem with the equipment\n• explain what happened when you first contacted the shop\n• say what you would like the manager to do\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear Sir or Madam,",
      },
      task2: {
        type: "discussion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people think that all young people should be required to do unpaid work in their local community. Others believe that this kind of work should always be voluntary.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};
