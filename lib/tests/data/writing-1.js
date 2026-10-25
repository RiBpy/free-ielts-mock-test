/**
 * Writing Practice Test 1. Prompts are original. Chart data is illustrative
 * and does not describe a real country.
 */

export const writing1 = {
  id: "writing-1",
  module: "writing",
  title: "Writing Practice Test 1",
  summary: "Academic: a bar chart on home heating and an opinion essay on free public transport. General Training: a letter about lost property and an advantages/disadvantages essay.",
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
          "The chart below shows the percentage of households in one country that used four main types of heating in 1990, 2005 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "grouped-bar",
          title: "Main heating type used by households (% of households)",
          unit: "%",
          max: 70,
          categories: ["1990", "2005", "2020"],
          seriesLabel: "Heating type",
          series: [
            { name: "Gas boiler", values: [52, 58, 44] },
            { name: "Heating oil", values: [31, 19, 8] },
            { name: "Electric heaters", values: [14, 17, 19] },
            { name: "Heat pump", values: [3, 6, 29] },
          ],
          note: "Illustrative data created for this practice test.",
        },
      },
      task2: {
        type: "opinion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people believe that the best way to reduce traffic congestion in cities is to make public transport free for everyone.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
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
          "You recently stayed in a hotel and left a valuable item in your room when you checked out.\n\nWrite a letter to the hotel manager. In your letter\n• describe the item you left behind\n• explain where you think you left it\n• say what you would like the manager to do\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear Sir or Madam,",
      },
      task2: {
        type: "advantages-disadvantages",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "In many countries, more people are choosing to work from home rather than travel to an office.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};

export const writing2 = {
  id: "writing-2",
  module: "writing",
  title: "Writing Practice Test 2",
  summary: "Academic: a table on museum visitors and a problem/solution essay. General Training: an informal letter and a two-part question essay.",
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
          "The table below shows the number of visitors to four museums in one city in 2010 and 2020, and the percentage of visitors who were under 18.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "table",
          title: "Visitors to four city museums",
          columns: ["Museum", "Visitors 2010 (thousands)", "Visitors 2020 (thousands)", "Under 18 in 2020 (%)"],
          rows: [
            ["Science Museum", "410", "520", "46"],
            ["Art Gallery", "380", "290", "12"],
            ["History Museum", "250", "260", "31"],
            ["Transport Museum", "90", "180", "38"],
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
          "In many countries, fewer young people are choosing to train for skilled manual jobs such as plumbing and electrical work.\n\nWhat problems might this cause? What measures could be taken to address the situation?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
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
          "A friend who lives in another country is planning to visit your town next month and has asked for your advice.\n\nWrite a letter to your friend. In your letter\n• suggest the best time of day to arrive and how to travel from the airport or station\n• recommend somewhere to stay\n• describe one thing your friend should not miss\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear ……………,",
      },
      task2: {
        type: "two-part",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Many people now buy most of their clothes online rather than in shops.\n\nWhy is this happening? Is it a positive or negative development?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};

export const ESSAY_TYPE_LABELS = {
  opinion: "Opinion (agree/disagree)",
  discussion: "Discussion (both views + opinion)",
  "advantages-disadvantages": "Advantages and disadvantages",
  "problem-solution": "Problem and solution",
  "two-part": "Two-part question",
};
