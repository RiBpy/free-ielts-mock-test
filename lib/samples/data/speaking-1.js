/**
 * Speaking sample answers, sets 1 to 3. Original questions in the three-part
 * format; each set is answered by one imaginary speaker.
 * part2.notes: what the speaker might write down in the minute before talking.
 * phrases: [words used in one of the answers, meaning].
 */

export const SPEAKING_1 = [
  {
    id: "learning-a-skill",
    title: "A skill that took a long time to learn",
    part1: [
      {
        topic: "Home",
        questions: [
          {
            q: "Do you live in a house or an apartment?",
            a: "I live in an apartment, on the fourth floor of quite an old building. I share it with my parents and my younger brother, so it can get a bit noisy, but we're used to it.",
          },
          {
            q: "What do you like most about the place where you live?",
            a: "Definitely the balcony. It's tiny, but it gets the sun in the morning, so I usually have my tea out there before work. You can see right down to the river on a clear day.",
          },
          {
            q: "Is there anything you would like to change about your home?",
            a: "Well, I'd love to have a bigger kitchen. At the moment, only one person can cook at a time, which is a shame because my mother and I both enjoy it. Apart from that, I'm pretty happy with it.",
          },
        ],
      },
      {
        topic: "Reading",
        questions: [
          {
            q: "How often do you read for pleasure?",
            a: "Not as often as I'd like, to be honest. I read for about twenty minutes before I go to sleep, mostly crime stories. On holiday, though, I can easily finish three or four books in a week.",
          },
          {
            q: "Do you prefer reading on paper or on a screen? Why?",
            a: "I prefer paper, because I spend all day looking at a computer and my eyes need a rest. I also like seeing how much of the book is left. The only time I use a screen is when I'm travelling and don't want to carry anything heavy.",
          },
          {
            q: "Did you read much when you were a child?",
            a: "Yes, a lot. There was a small library next to my school, and I used to go there while I was waiting for my mother to finish work. I think I read every adventure story they had!",
          },
        ],
      },
    ],
    part2: {
      text: "Describe a skill that took you a long time to learn.",
      bullets: ["what the skill is", "when and how you learned it", "what difficulties you had while learning it"],
      closing: "and explain how you feel about this skill now.",
      notes: ["swimming, age 23", "city pool, lessons with Mina, every Saturday", "fear of deep water, breathing, children faster than me", "now: proud, relaxing, sea last summer"],
      answer: [
        "I'm going to talk about swimming, which most people learn as children, but I didn't learn until I was twenty-three.",
        "I grew up a long way from the sea, and there wasn't a pool in my town, so nobody in my family could swim. Then, when I started my first job, my colleagues planned a weekend at the beach, and I realised I was the only one who would have to stay on the sand. That was when I decided to do something about it. I signed up for lessons at the city pool, with a teacher called Mina, and I went every Saturday morning for nearly a year.",
        "It was much harder than I'd expected. The biggest problem was that I was scared of deep water. For the first month, I wouldn't let go of the side! I also couldn't get the breathing right, so I kept swallowing water and having to stop. And it was a bit embarrassing, because there was a group of seven-year-olds in the next lane, and every one of them was faster than me. I nearly gave up a couple of times, but Mina was very patient. She told me to forget about speed and just count my breaths, and that really helped.",
        "Now I absolutely love it. I go twice a week, and it's the best way I know to clear my head after a stressful day. Last summer, I finally went swimming in the sea with those same colleagues, and I felt so proud of myself. I suppose it also taught me that you're never too old to start something new. It just takes a bit longer, and you have to be willing to look silly at the beginning.",
      ],
      roundOff: {
        q: "Do you think you will use this skill in the future?",
        a: "Oh, definitely. I'd like to keep swimming for as long as I can, because it's good exercise and it's easy on your joints. And if I have children one day, I'll make sure they learn much earlier than I did.",
      },
    },
    part3: [
      {
        q: "What kinds of skills do young people in your country most want to learn?",
        a: "I'd say computer skills are at the top of the list, things like programming, design and making videos. English is very popular as well, because so many good jobs ask for it. On the more practical side, a lot of teenagers can't wait to learn to drive, although that's probably more about freedom than about work.",
      },
      {
        q: "Why do you think those skills are so popular?",
        a: "Mainly because people can see a clear result. If you can build a website or speak good English, you can earn money from it quite quickly, even from home. Young people also see others doing well with these skills online, and that makes them want to try.",
      },
      {
        q: "Do you think practical skills are valued as much as academic qualifications?",
        a: "Not really, no, at least not where I live. Parents are usually much prouder of a child with a degree than of one who can repair cars. It's strange, because when something breaks at home, we all depend on people with practical skills, and some of them earn more than office workers do. I think we respect the skill when we need it, but we forget about it afterwards.",
      },
      {
        q: "Should that change?",
        a: "Yes, I think it should. If schools treated carpentry or cooking as seriously as mathematics, more students would find something they're good at. And the country needs builders and electricians just as much as it needs lawyers.",
      },
      {
        q: "Is it better to learn a new skill from a teacher or by yourself, for example using online videos?",
        a: "It depends on the skill. For something like cooking, videos are great, because you can stop them and watch a step again, and a mistake doesn't really matter. But with a language or a musical instrument, I think you need a teacher, at least in the beginning. Otherwise you can pick up bad habits without noticing, and they're very hard to lose later. The best thing is probably a mixture of the two.",
      },
      {
        q: "Some people say that older people find it harder to learn new skills. How far do you agree?",
        a: "I agree up to a point. It's probably true that our memory gets a little slower as we get older, and older people may feel more embarrassed about making mistakes. On the other hand, they're often more patient, and they know why they want to learn something. My grandfather learned to use a smartphone at seventy-eight because he wanted to see photos of his grandchildren, so I think motivation matters more than age.",
      },
      {
        q: "What could make it easier for them?",
        a: "Smaller classes and a slower pace would help, I think. It's also good if the teacher is patient and doesn't use too many technical words. And learning with friends of the same age makes it much less frightening.",
      },
      {
        q: "How might the skills people need for work change in the next twenty years?",
        a: "I think a lot of routine work will be done by machines, so skills like entering data won't be worth much. People will need to know how to work with technology and how to check what it produces. At the same time, human skills could become more important. A computer can answer a question, but it can't really comfort a patient or calm down an angry customer. And because things will keep changing, perhaps the most useful skill will be learning itself.",
      },
    ],
    phrases: [
      ["to be honest", "used before you admit something"],
      ["I signed up for", "I put my name down for; I joined"],
      ["to clear my head", "to stop thinking about my worries"],
      ["It depends on", "a good start when there is more than one answer"],
      ["pick up bad habits", "start doing something wrong without noticing"],
      ["I agree up to a point", "I agree, but not completely"],
    ],
  },
  {
    id: "a-place-to-go-back-to",
    title: "A place you would like to go back to",
    part1: [
      {
        topic: "Work or studies",
        questions: [
          {
            q: "Do you work, or are you a student?",
            a: "I'm a student at the moment. I'm in my third year at university, studying civil engineering, and I also work in a café at weekends to earn a bit of extra money.",
          },
          {
            q: "What do you enjoy most about your work or your studies?",
            a: "I like the project work best. Last term, for example, we had to design a small footbridge and then build a model of it. It's very satisfying when something you've drawn on paper actually stands up!",
          },
          {
            q: "Is there anything you find difficult about it?",
            a: "Yes, the amount of mathematics, especially in the first year. I can do it, but it takes me longer than some of my classmates. I usually study with two friends, and we explain the hard parts to each other.",
          },
        ],
      },
      {
        topic: "Weather",
        questions: [
          {
            q: "What kind of weather do you like best?",
            a: "I like cool, sunny days, the kind you get in early spring. You can walk around all day without getting too hot, and everybody seems to be in a better mood.",
          },
          {
            q: "Does the weather ever change your plans?",
            a: "Quite often, actually. I play football with friends on Friday evenings, and if it rains heavily, the pitch gets flooded and we have to cancel. Then we usually end up at somebody's house watching a match instead.",
          },
          {
            q: "Has the weather where you live changed since you were a child?",
            a: "I think it has. The summers feel longer and hotter than they used to, and the rain is less regular. When I was little, we wore coats for about three months of the year, but now I hardly need mine.",
          },
        ],
      },
    ],
    part2: {
      text: "Describe a place you have visited that you would like to go back to.",
      bullets: ["where it is", "when you went there", "what you did there"],
      closing: "and explain why you would like to go back.",
      notes: ["mountain village, five hours by bus", "two years ago, after exams, three friends", "walked to waterfall, family guest house, learned to make bread", "why: quiet, missed the top of the mountain, old owners"],
      answer: [
        "I'd like to tell you about a small mountain village in the north of my country. It's about five hours from my city by bus, and the last hour is on a very narrow road with a lot of bends, so it feels as if you're going to the end of the world.",
        "I went there two years ago, just after my first-year exams. I was exhausted, and three of my friends had the idea of going somewhere with no traffic and almost no internet. We stayed for four nights in a little guest house that belonged to an elderly couple.",
        "We didn't do anything very dramatic. In the mornings we went walking, and on the second day we found a waterfall in the middle of the forest and swam in the pool underneath it. The water was absolutely freezing! In the afternoons we sat outside, played cards and talked. One evening, the owner's wife showed us how to bake bread in an outdoor oven. Mine was completely burnt on the bottom, but everybody ate it anyway, and we laughed about it for days.",
        "There are a couple of reasons why I'd love to go back. First of all, we never reached the top of the mountain, because there was thick fog on our last day, and people say that the view from up there is unforgettable. But the main reason is how I felt there. In the city, I'm always checking my phone or hurrying to get somewhere, whereas in that village I slept properly for the first time in months. And I'd really like to see that couple again. When we left, they gave us a jar of honey each and told us to come back soon, and I've been meaning to do that ever since.",
      ],
      roundOff: {
        q: "Do you often visit places you haven't been to before?",
        a: "Not very often, because I don't have much money as a student. But I try to go somewhere new at least once a year, even if it's just a town an hour away.",
      },
    },
    part3: [
      {
        q: "Why do you think some people prefer to go back to places they already know, rather than try somewhere new?",
        a: "I think it's mostly about feeling safe and relaxed. If you only have one or two weeks of holiday, you don't want to take the risk of a bad hotel or boring food. When you go back to a familiar place, you know exactly what you're going to get. For families, there can be an emotional side as well, because the place is full of memories of when the children were small.",
      },
      {
        q: "Is that a good thing, do you think?",
        a: "I don't see anything wrong with it. A holiday is meant to be a rest, after all. But if you never go anywhere new, you probably miss some wonderful experiences, so I'd try to do a bit of both.",
      },
      {
        q: "How has tourism changed in your country in recent years?",
        a: "It's grown a lot, mainly because of cheaper flights and social media. People see a beautiful photo of a beach or a tea garden, and the next month it's full of visitors. More local people travel now too, whereas in my parents' time a holiday usually meant visiting relatives. The bad side is that some quiet places have changed completely in only a few years.",
      },
      {
        q: "What problems can large numbers of tourists cause for a city?",
        a: "The most obvious one is crowding. Buses are full, the streets are packed and there's more litter. But I think the more serious problem is housing. When owners can earn more by renting flats to tourists, local people can't afford to live in the centre any more. In the end, you get a city that looks lovely but has very few real residents.",
      },
      {
        q: "How could those problems be reduced?",
        a: "Cities could limit the number of holiday flats, for a start. They could also encourage people to come at quieter times of the year, perhaps with lower prices. And a small tourist tax could pay for cleaning and better transport.",
      },
      {
        q: "Do you think people will travel more or less in the future?",
        a: "On balance, I think they'll travel more. More people around the world have enough money to take a holiday than in the past, and once you've started travelling, it's hard to stop. But the way we travel might change. People may take fewer long flights and more train journeys, either because of the price or because they're worried about the environment.",
      },
      {
        q: "Why do you think so?",
        a: "Well, curiosity is part of human nature. During the time when nobody could travel because of the pandemic, people talked constantly about where they'd go afterwards. That showed me how much it matters to us.",
      },
      {
        q: "Some people say you can learn more about a country from its books and films than from a short holiday there. What's your view?",
        a: "There's some truth in that. On a short holiday, you mostly meet hotel staff and other tourists, while a good novel can show you how people think and what they worry about. But there are things a book can't give you, like the smell of a market or the way strangers treat each other on the bus. So ideally, I'd read something first and then go and see it for myself.",
      },
    ],
    phrases: [
      ["It's very satisfying when", "it gives you a good feeling when"],
      ["I've been meaning to do that ever since", "I have planned to do it since then, but I haven't yet"],
      ["take the risk of", "accept the possibility of (something bad)"],
      ["The most obvious one is", "the one that is easiest to see is"],
      ["On balance", "after thinking about both sides"],
      ["There's some truth in that", "that is partly right"],
    ],
  },
  {
    id: "an-important-influence",
    title: "A person who has influenced you",
    part1: [
      {
        topic: "Food",
        questions: [
          {
            q: "What kind of food do you eat most often?",
            a: "Mostly rice with vegetables and fish, because that's what my family has always cooked. During the week I keep it simple, but on Fridays we usually have something special, like a big chicken curry.",
          },
          {
            q: "Do you prefer eating at home or eating out?",
            a: "I prefer eating at home, because it's cheaper and I can relax. But I do enjoy going out for a meal when there's something to celebrate, or when I want to try food that I can't make myself.",
          },
          {
            q: "Is there any food you didn't like as a child but enjoy now?",
            a: "Yes, aubergine! I couldn't stand it when I was little, and I used to hide it under my rice. Then a friend cooked it for me with garlic and yoghurt, and now it's one of my favourite vegetables.",
          },
        ],
      },
      {
        topic: "Free time",
        questions: [
          {
            q: "What do you usually do in your free time?",
            a: "It depends how tired I am. If I've got some energy, I go cycling along the river. If not, I'm quite happy to stay in and watch a series with my sister.",
          },
          {
            q: "Do you have more free time now than you did a few years ago?",
            a: "No, a lot less. When I was at university, I could take a whole afternoon off if I felt like it. Now I work full-time, so I have to plan my evenings and weekends quite carefully.",
          },
          {
            q: "Is there a new hobby you would like to try?",
            a: "I'd like to have a go at pottery. I spend my whole day typing, so making something with my hands really appeals to me. There's a studio near my office that runs classes for beginners, so I've got no excuse.",
          },
        ],
      },
    ],
    part2: {
      text: "Describe a person who has had an important influence on you.",
      bullets: ["who this person is", "how you know them", "what they have done for you"],
      closing: "and explain how they have influenced you.",
      notes: ["Mr Hasan, history teacher", "age 14 to 16, I never spoke in class", "debating club, stayed after school, first competition", "influence: confidence, my job, how I treat others"],
      answer: [
        "The person I'd like to talk about is Mr Hasan, who was my history teacher when I was between fourteen and sixteen.",
        "At that time, I was extremely shy. I did my homework and got reasonable marks, but I never put my hand up, and I think some teachers didn't even know my name. Mr Hasan was different. One day, he asked me to stay behind after class. I thought I was in trouble, but he'd noticed that my essays were full of opinions I never said out loud, and he wanted to know why.",
        "After that, he persuaded me to join the school debating club. I was terrified, and my first speech was awful. I forgot half of it and my hands were shaking. But instead of telling me what I'd done wrong, he asked me what I'd do differently next time. He stayed after school every Wednesday to help us practise, and he wasn't paid any extra for it. By the end of that year, I'd spoken in front of two hundred people at a competition. We came second, and I've still got the certificate on my wall.",
        "He's influenced me in all sorts of ways. The most obvious one is confidence. I work in sales now, and I give presentations almost every week, which the fourteen-year-old me would never have believed. But he also changed the way I treat other people. When somebody new joins our team and hardly says a word, I make a point of asking them what they think, because I know how much difference it can make. He probably has no idea how important those Wednesday afternoons were, but I'm quite sure that I wouldn't be the person I am today without him.",
      ],
      roundOff: {
        q: "Are you still in touch with this person?",
        a: "Yes, but not as much as I should be. He's retired now, and I send him a message on his birthday. The last time I visited my old town, we had coffee together, and he still asked me difficult questions!",
      },
    },
    part3: [
      {
        q: "What kinds of people do young people look up to today?",
        a: "A lot of them look up to people they see online, such as video makers, gamers and musicians. Sports stars are as popular as ever too. But if you ask teenagers a more serious question, like who they'd go to for advice, I think many would still say a parent or an older brother or sister. So there are people they admire and people they really trust, and those aren't always the same.",
      },
      {
        q: "Why do you think that is?",
        a: "I think it's because internet stars seem so close. They talk straight to the camera from their own bedroom, so it feels like having a friend. A film star in the past was much more distant.",
      },
      {
        q: "Do you think famous people have a responsibility to set a good example?",
        a: "To some extent, yes. Nobody becomes a singer in order to be a teacher, and everybody makes mistakes, so I don't expect them to be perfect. But if millions of children are watching you and you earn money from that, you should at least think about the effect you have. Advertising something unhealthy to young fans, for example, seems irresponsible to me.",
      },
      {
        q: "How important are teachers in shaping a child's future?",
        a: "Extremely important, in my opinion. A good teacher doesn't only pass on knowledge. They can also make a child believe that they're capable of something. I've met several people who chose their career because of one teacher. The opposite is true as well, unfortunately. A careless comment like \"you're no good at maths\" can stay with somebody for years.",
      },
      {
        q: "Is that more or less true than it was in the past?",
        a: "Perhaps a little less, because children can now find information without a teacher. But when it comes to encouragement, I don't think anything has changed. A video can't notice that you're having a bad day.",
      },
      {
        q: "In what ways do parents influence the choices their children make as adults?",
        a: "In lots of ways, and often without realising it. Children copy what they see, so if the parents save money or read a lot, the children probably will too. Careers are another example. Some parents push their children towards medicine or law, while others simply make a job look normal because they do it themselves. And of course, some people do the exact opposite of what their parents did, which is also a kind of influence!",
      },
      {
        q: "Is social media a good or a bad influence on young people?",
        a: "I'd say it's both, and it depends on how they use it. It's wonderful for keeping in touch and for finding people who share your interests, especially if you live in a small place. The danger is that people only show the best parts of their lives, so teenagers compare themselves with something that isn't real. That can be really bad for their confidence.",
      },
      {
        q: "Can you give an example?",
        a: "Yes, my cousin is fifteen, and she used to spend ages taking the same photo again and again until it looked perfect. On the other hand, she taught herself to play the guitar from videos, so she's seen both sides of it.",
      },
    ],
    phrases: [
      ["I couldn't stand it", "I really didn't like it"],
      ["have a go at", "try for the first time"],
      ["I make a point of", "I always take care to"],
      ["look up to", "admire and respect"],
      ["To some extent, yes", "yes, but not completely"],
      ["when it comes to", "if we are talking about"],
    ],
  },
];
