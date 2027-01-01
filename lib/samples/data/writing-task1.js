/**
 * Academic Writing Task 1: questions with sample answers. Everything is original;
 * the figures (writing-figures.js) are invented.
 * answer: one string per paragraph. phrases: [words used in the answer, meaning].
 */
import { cityTransport, homeHeating, householdWaste, lakeMaps, leisureTime, libraryUse, museumVisitors, tyreRecycling } from "./writing-figures";

export const TASK1 = [
  {
    id: "home-heating",
    title: "Home heating",
    type: "Bar chart",
    question: "The chart below shows the percentage of households in one country that used four main types of heating in 1990, 2005 and 2020.",
    figure: homeHeating,
    ideas: [
      "Overview: gas stays in first place, oil falls steadily and heat pumps jump after 2005.",
      "Group the types by direction: gas and oil end lower than they began, while electric heaters and heat pumps end higher.",
      "Give the figures for the start and the end, and say which type is first, second or last.",
      "Do not explain why people changed their heating. The chart does not say.",
    ],
    answer: [
      "The bar chart compares the proportion of households in one country that relied on four types of heating in 1990, 2005 and 2020.",
      "Overall, gas boilers were the most common system throughout the period, although their share fell in the later years. The clearest changes were the steady decline of heating oil and the sharp rise in heat pumps after 2005.",
      "In 1990, just over half of all homes (52%) were heated by gas. This figure climbed to 58% in 2005 but then dropped to 44% in 2020. Heating oil was the second most popular choice at the start, at 31%, but its share shrank to 19% in 2005 and to only 8% by the end of the period, making it the least common option.",
      "By contrast, the other two systems became more widespread. The use of electric heaters grew slowly, from 14% to 19% over the thirty years. Heat pumps were found in just 3% of homes in 1990 and still only 6% in 2005. Over the next fifteen years, however, this proportion rose almost fivefold to 29%, which meant that heat pumps had overtaken both oil and electric heaters to become the second most common type of heating.",
    ],
    phrases: [
      ["throughout the period", "from the first year to the last"],
      ["its share shrank to", "its percentage became smaller, down to"],
      ["rose almost fivefold", "became nearly five times as large"],
      ["had overtaken", "had become larger than"],
    ],
  },
  {
    id: "museum-visitors",
    title: "Visitors to four museums",
    type: "Table",
    question: "The table below shows the number of visitors to four museums in one city in 2010 and 2020, and the percentage of visitors who were under 18.",
    figure: museumVisitors,
    ideas: [
      "Overview: three museums gained visitors and one lost them. The Science Museum leads in both years and has the most young visitors.",
      "Use one paragraph for visitor numbers and another for age.",
      "Look for the special cases: the Transport Museum doubles, and the Art Gallery falls.",
      "The column headings say thousands, so 410 means 410,000.",
    ],
    answer: [
      "The table gives information about visitor numbers at four museums in one city in 2010 and 2020, together with the share of visitors in 2020 who were under 18.",
      "Overall, three of the four museums attracted more people in 2020 than ten years earlier, and only the Art Gallery lost visitors. The Science Museum was the most popular in both years and also had the highest proportion of young visitors.",
      "The Science Museum received 410,000 visitors in 2010, and this rose to 520,000 in 2020. The Transport Museum remained the smallest attraction, but it grew the fastest: its total doubled from 90,000 to 180,000. At the History Museum, numbers hardly changed, increasing by just 10,000 to 260,000. The Art Gallery, on the other hand, fell from 380,000 to 290,000, although it was still the second most visited museum.",
      "There were also clear differences in age. Young people made up almost half of all visitors to the Science Museum (46%) and over a third at the Transport Museum (38%). The figure for the History Museum was slightly lower, at 31%. At the Art Gallery, by comparison, only 12% of visitors were under 18, which means that it appealed mainly to adults.",
    ],
    phrases: [
      ["together with", "and also"],
      ["numbers hardly changed", "there was almost no change"],
      ["made up almost half of", "were nearly 50% of"],
      ["by comparison", "when you compare it with the others"],
    ],
  },
  {
    id: "leisure-time",
    title: "Leisure time",
    type: "Line graph",
    question: "The graph below shows the average number of hours per week that adults in one country spent on three leisure activities between 2000 and 2020.",
    figure: leisureTime,
    ideas: [
      "Overview: internet use rises sharply, television falls and reading changes little. The internet takes first place from television.",
      "Describe television and the internet together, because their lines cross.",
      "Mention the crossing point and how large the gap is at the end.",
      "Give reading its own short paragraph.",
    ],
    answer: [
      "The line graph shows how many hours per week adults in one country spent, on average, watching television, using the internet and reading between 2000 and 2020.",
      "Overall, time spent online rose dramatically, while television viewing fell steadily. Reading took up the least time for most of the period and declined slightly. As a result, the internet replaced television as the main leisure activity.",
      "In 2000, television was by far the most popular of the three, at 18 hours a week, compared with only 3 hours for the internet. Over the next ten years, viewing time dropped to 15 hours, whereas internet use quadrupled to 12 hours. The two lines crossed at some point between 2010 and 2015. By 2015, adults were spending 18 hours a week online and just 12 hours in front of the television, and this gap widened to 12 hours by 2020, when the figures stood at 22 and 10 hours respectively.",
      "Reading changed much less. Adults read for about 6 hours a week in 2000 and 2005, which was more than the time they spent online at the start of the period. The figure then slipped to 5 hours in 2010 and to 4 hours in 2015, where it remained until 2020.",
    ],
    phrases: [
      ["by far the most popular", "much more popular than the others"],
      ["quadrupled to", "became four times as large, reaching"],
      ["this gap widened", "the difference became larger"],
      ["respectively", "in the same order as the things just mentioned"],
    ],
  },
  {
    id: "city-transport",
    title: "How people travel in four cities",
    type: "Table",
    question: "The table below shows the percentage of journeys made by four types of transport in four cities in 2022.",
    figure: cityTransport,
    ideas: [
      "There is only one year, so compare the cities. There are no trends to describe.",
      "Overview: say which transport leads in each city, and that walking is similar everywhere.",
      "Pair the cities: Northbay and Westgate depend on cars, Eastfield and Port Alma do not.",
      "Pick out the highest and lowest figures instead of listing all sixteen.",
    ],
    answer: [
      "The table compares how people travelled in four cities in 2022, showing the share of journeys made by car, by public transport, by bicycle and on foot.",
      "Overall, the car was the most common choice in Northbay and Westgate, while public transport led in Eastfield and cycling was narrowly ahead in Port Alma. The proportion of journeys made on foot was similar everywhere, whereas car and bicycle use varied widely.",
      "Northbay depended most heavily on cars, which accounted for 58% of all journeys there. Westgate showed a similar pattern, with 45% of trips made by car and 27% by public transport. In both cities, cycling was rare, at 4% and 6% respectively.",
      "The other two cities were less dominated by the car. In Eastfield, public transport was used for 38% of journeys, slightly more than the 34% made by car. Port Alma had the lowest level of car use, at only 22%. Bicycles (31%) and public transport (30%) were almost equally popular there, and its cycling figure was more than three times as high as that of any other city.",
      "Walking made up between 17% and 22% of journeys in all four cities, with the highest figure recorded in Westgate.",
    ],
    phrases: [
      ["was narrowly ahead", "was in first place by a small amount"],
      ["varied widely", "was very different from place to place"],
      ["accounted for", "formed (a part of the total)"],
      ["showed a similar pattern", "was much the same"],
    ],
  },
  {
    id: "household-waste",
    title: "Household waste",
    type: "Pie charts",
    question: "The pie charts below show how household waste was dealt with in one town in 2002 and 2022.",
    figure: householdWaste,
    ideas: [
      "Overview: landfill was the main method in 2002, and recycling was in 2022.",
      "Put the two biggest changes together: landfill falls while recycling rises.",
      "Then cover the two smaller methods, which both grow.",
      "Adding two slices together can make a strong final comparison.",
    ],
    answer: [
      "The two pie charts show what happened to household waste in one town in 2002 and in 2022.",
      "Overall, there was a major shift away from landfill. In 2002, most rubbish was buried, but twenty years later recycling had become the main method, and the shares of waste that were burned for energy or composted had roughly doubled.",
      "In 2002, landfill sites took 62% of the town's household waste, almost three times the proportion that was recycled, which stood at 21%. By 2022, the position had been reversed: recycling had more than doubled to 46%, while landfill had fallen to just 18%.",
      "The two less common methods also became more important. The proportion of waste burned to produce energy rose from 12% to 25%, so that by 2022 it was greater than the proportion sent to landfill. Composting remained the least used method in both years, although its share increased from 5% to 11%.",
      "Taken together, recycling and composting dealt with only about a quarter of household waste at the beginning of the period, but with well over half of it at the end.",
    ],
    phrases: [
      ["a major shift away from", "a big change from using"],
      ["roughly doubled", "became about twice as large"],
      ["the position had been reversed", "the order had changed to the opposite"],
      ["Taken together", "if we add them"],
    ],
  },
  {
    id: "tyre-recycling",
    title: "From old tyres to a playground",
    type: "Process diagram",
    question: "The diagram below shows how old car tyres are used to make a soft surface for children's playgrounds.",
    figure: tyreRecycling,
    ideas: [
      "Overview: count the stages, and say how the process begins and ends.",
      "Follow the diagram in order, using words such as first, next and after this.",
      "Use the passive, because the work matters more than who does it: are collected, is sent.",
      "Include the side branches: good tyres are sold, steel is recycled and large grains go back.",
    ],
    answer: [
      "The diagram illustrates how used car tyres are turned into a soft surface for children's playgrounds.",
      "Overall, the process has nine stages. It begins with the collection of old tyres and ends when the new surface is dry enough to use. In between, the tyres are broken down into small grains of rubber, which are then mixed with glue and laid on the ground.",
      "First, old tyres are collected from garages and inspected. Any that are still in good condition are repaired and sold, while the rest go into a shredder, which cuts them into pieces of about 5 cm. Next, a magnet removes the steel wire from the rubber, and this metal is sent away for recycling.",
      "The pieces are then fed into a grinder, where they are reduced to small grains. After this, a sieve sorts the grains by size, and those that are too large are returned to the grinder.",
      "In the final part of the process, the grains are mixed with glue and colour. The mixture is spread in a layer 4 cm deep and flattened. It must then be left to dry for 24 hours before children can play on it.",
    ],
    phrases: [
      ["are turned into", "are changed so that they become"],
      ["are broken down into", "are made into smaller parts"],
      ["are then fed into", "are then put into (a machine)"],
      ["In the final part of the process", "in the last stages"],
    ],
  },
  {
    id: "lake-maps",
    title: "Changes around a lake",
    type: "Maps",
    question: "The maps below show a lake and the area around it in 1995 and in 2022.",
    figure: lakeMaps,
    ideas: [
      "Overview: countryside has become a place for visitors. Also say what has stayed the same.",
      "Describe 1995 in one paragraph and the changes by 2022 in the next.",
      "Say where things are: in the north-west, on the western shore, close to the main road.",
      "Use the past perfect passive for changes: had been cleared, had been replaced.",
    ],
    answer: [
      "The maps show how a lake and the land around it changed between 1995 and 2022.",
      "Overall, the area was transformed from quiet countryside into a place for visitors. Farmland and fields disappeared and were replaced by leisure facilities, while the lake itself and the main road to the south did not change.",
      "In 1995, the land was mostly natural or used for farming. There was a large area of woodland in the north-west, farmland with a farmhouse in the south-west, and fields along the whole eastern side. The only features for visitors were a small jetty on the western shore and a single footpath that led to it from the main road.",
      "By 2022, more than half of the woodland had been cleared to make room for a campsite. To the south of this, the farm had given way to a car park and a visitor centre, both close to the main road. On the eastern side, the fields had been turned into a playground in the north and a picnic area in the south. The jetty had been replaced by a boat hire building, and a café had opened between the lake and the road. In addition, the footpath had been extended so that people could walk all the way round the lake.",
    ],
    phrases: [
      ["was transformed from", "was changed completely from"],
      ["to make room for", "to create enough space for"],
      ["had given way to", "had been replaced by"],
      ["had been extended", "had been made longer"],
    ],
  },
  {
    id: "library-use",
    title: "Library use",
    type: "Line graph and pie chart",
    question:
      "The line graph below shows the number of printed books and e-books borrowed from one city's libraries between 2010 and 2022. The pie chart shows the main reasons people gave for visiting the libraries in 2022.",
    figure: libraryUse,
    ideas: [
      "Describe both charts in the introduction, then give one main point from each in the overview.",
      "Use one paragraph for each chart.",
      "For the line graph, compare the gap between the two lines at the start and at the end.",
      "For the pie chart, go from the most common reason to the least common.",
    ],
    answer: [
      "The line graph compares how many printed books and e-books were borrowed from the libraries of one city between 2010 and 2022, while the pie chart shows why people visited these libraries in 2022.",
      "Overall, the borrowing of printed books fell by almost half, whereas e-books became far more popular. Borrowing books was the most common reason for a visit in 2022, but most people came mainly for something else.",
      "In 2010, 920,000 printed books were borrowed, compared with just 20,000 e-books. Loans of printed books then dropped steadily, reaching 640,000 in 2019 and 480,000 in 2022. E-book loans moved in the opposite direction, climbing to 250,000 in 2019 and 410,000 at the end of the period. As a result, the gap between the two narrowed from 900,000 to only 70,000.",
      "As for the reasons for visiting, about a third of people (34%) came to borrow books. Studying or working was almost as common, at 29%, and a further 23% of visitors used the computers. Attending events was the least common reason, given by 14%.",
    ],
    phrases: [
      ["fell by almost half", "became nearly 50% smaller"],
      ["moved in the opposite direction", "did the reverse"],
      ["the gap between the two narrowed", "the difference became smaller"],
      ["As for", "now talking about"],
    ],
  },
];
