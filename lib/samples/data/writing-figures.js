/**
 * Charts, tables, diagrams and maps for the Academic Task 1 samples. All data is
 * invented and describes no real place. Drawn by components/test/figures.
 */

const LAKE = { shape: "lake", x: 230, y: 85, w: 140, h: 95, label: "Lake", labelAt: { x: 322, y: 118 } };
const MAIN_ROAD = { shape: "road", points: [[0, 280], [480, 280]], label: "Main road", labelAt: { x: 400, y: 281 } };

export const homeHeating = {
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
  note: "Illustrative data created for this sample.",
};

export const museumVisitors = {
  kind: "table",
  title: "Visitors to four city museums",
  columns: ["Museum", "Visitors 2010 (thousands)", "Visitors 2020 (thousands)", "Under 18 in 2020 (%)"],
  rows: [
    ["Science Museum", "410", "520", "46"],
    ["Art Gallery", "380", "290", "12"],
    ["History Museum", "250", "260", "31"],
    ["Transport Museum", "90", "180", "38"],
  ],
  note: "Illustrative data created for this sample.",
};

export const leisureTime = {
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
  note: "Illustrative data created for this sample.",
};

export const cityTransport = {
  kind: "table",
  title: "Share of journeys by type of transport, 2022 (%)",
  columns: ["City", "Car", "Public transport", "Bicycle", "Walking"],
  rows: [
    ["Northbay", "58", "21", "4", "17"],
    ["Eastfield", "34", "38", "9", "19"],
    ["Port Alma", "22", "30", "31", "17"],
    ["Westgate", "45", "27", "6", "22"],
  ],
  note: "Illustrative data created for this sample.",
};

export const householdWaste = {
  kind: "pie",
  title: "How household waste was dealt with (% of all household waste)",
  unit: "%",
  categories: ["Landfill", "Recycled", "Burned for energy", "Composted"],
  seriesLabel: "Year",
  series: [
    { name: "2002", values: [62, 21, 12, 5] },
    { name: "2022", values: [18, 46, 25, 11] },
  ],
  note: "Illustrative data created for this sample.",
};

export const tyreRecycling = {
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
  note: "Simplified diagram created for this sample.",
};

export const lakeMaps = {
  kind: "map",
  title: "The lake and the area around it",
  maps: [
    {
      name: "1995",
      // Read by screen readers and by the tests: it must name every labelled feature.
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
  note: "Maps of an imaginary place, created for this sample.",
};

export const libraryUse = {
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
  note: "Illustrative data created for this sample.",
};
