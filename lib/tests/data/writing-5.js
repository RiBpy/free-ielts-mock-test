/**
 * Writing Practice Tests 5 and 6. Prompts are original. Chart data is
 * illustrative and does not describe a real town.
 */

export const writing5 = {
  id: "writing-5",
  module: "writing",
  title: "Writing Practice Test 5",
  summary: "Academic: two pie charts on household waste and an advantages/disadvantages essay on a society without cash. General Training: a letter of apology to a friend and a problem/solution essay on local shops.",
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
          "The pie charts below show how household waste was dealt with in one town in 2002 and 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "pie",
          title: "How household waste was dealt with (% of all household waste)",
          unit: "%",
          categories: ["Landfill", "Recycled", "Burned for energy", "Composted"],
          seriesLabel: "Year",
          series: [
            { name: "2002", values: [62, 21, 12, 5] },
            { name: "2022", values: [18, 46, 25, 11] },
          ],
          note: "Illustrative data created for this practice test.",
        },
      },
      task2: {
        type: "advantages-disadvantages",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "In some countries, people now pay for almost everything by card or phone, and coins and banknotes are rarely used.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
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
          "You had arranged to spend a weekend with a friend who lives in another town, but you can no longer go.\n\nWrite a letter to your friend. In your letter\n• apologise and explain why you cannot go\n• say what you had been looking forward to most\n• suggest a new plan for meeting\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear ……………,",
      },
      task2: {
        type: "problem-solution",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "In many towns, small local shops are closing because people prefer large supermarkets and shopping centres.\n\nWhat problems can this cause? What could be done to help small shops stay open?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};

export const writing6 = {
  id: "writing-6",
  module: "writing",
  title: "Writing Practice Test 6",
  summary: "Academic: a process diagram on recycling car tyres and an opinion essay on school subjects. General Training: a letter to a neighbour and a two-part question essay on cooking at home.",
  durationMinutes: 60,
  durationLabel: "60 minutes",
  difficulty: "Standard",
  variants: {
    academic: {
      label: "Academic",
      task1: {
        type: "academic-process",
        recommendedMinutes: 20,
        minWords: 150,
        instructions: "You should spend about 20 minutes on this task.",
        prompt:
          "The diagram below shows how old car tyres are used to make a soft surface for children's playgrounds.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        figure: {
          kind: "process",
          title: "From old car tyres to a playground surface",
          steps: [
            { icon: "truck", label: "Collection", detail: "from garages" },
            { icon: "search", label: "Inspection", side: "Tyres in good condition: repaired and sold" },
            { icon: "shredder", label: "Shredder", detail: "5 cm pieces" },
            { icon: "magnet", label: "Magnet", detail: "steel wire removed", side: "Steel: sent for recycling" },
            { icon: "cog", label: "Grinder", detail: "small rubber grains" },
            { icon: "sieve", label: "Sieve", detail: "grains sorted by size", side: "Large grains: back to grinder" },
            { icon: "mixer", label: "Mixer", detail: "glue and colour added" },
            { icon: "layers", label: "Laying", detail: "4 cm deep, then flattened" },
            { icon: "timer", label: "Drying", detail: "24 hours before use" },
          ],
          note: "Simplified diagram created for this practice test.",
        },
      },
      task2: {
        type: "opinion",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Some people believe that schools should spend less time on subjects such as art and music so that students can concentrate on science and technology.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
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
          "You are going to have building work done at your home, and it may disturb the people who live next door.\n\nWrite a letter to your neighbour. In your letter\n• explain what work will be done and why\n• describe how it might affect your neighbour\n• say what you will do to reduce the disturbance\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\nDear ……………,",
      },
      task2: {
        type: "two-part",
        recommendedMinutes: 40,
        minWords: 250,
        instructions: "You should spend about 40 minutes on this task.",
        prompt:
          "Many people today cook at home less often and eat more ready-made meals.\n\nWhy is this happening? Is it a positive or negative development?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      },
    },
  },
};
