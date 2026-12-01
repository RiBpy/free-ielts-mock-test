/**
 * Condensed, paraphrased summaries of the public IELTS band descriptors.
 * They remind the model of the distinguishing features between bands; the
 * model is also told to apply the full public descriptors it knows.
 */

export const WRITING_CRITERIA = {
  task1Academic: {
    key: "taskAchievement",
    name: "Task Achievement",
    bands: {
      9: "All requirements fully and appropriately satisfied; extremely rare lapses in content.",
      8: "Covers all requirements appropriately and relevantly; key features skilfully selected, clearly presented, highlighted and illustrated; occasional omissions or lapses.",
      7: "Covers the requirements; a clear overview of main trends, differences or stages; key features clearly presented and highlighted but could be more fully extended; data accurate with few lapses.",
      6: "Focuses on the requirements and uses an appropriate format; key features adequately highlighted; an overview is attempted; some details irrelevant, inappropriate or inaccurate; may lack data to support description.",
      5: "Generally addresses the task; recounts detail mechanically with no clear overview; key features not adequately covered; may focus excessively on details; data may be missing or inaccurate.",
      4: "Attempts the task but does not cover all key features; format may be inappropriate; key features confused with detail; parts unclear, irrelevant, repetitive or inaccurate.",
    },
  },
  task1General: {
    key: "taskAchievement",
    name: "Task Achievement",
    bands: {
      9: "All requirements fully satisfied; purpose clear; tone consistent and fully appropriate.",
      8: "All bullet points covered appropriately, relevantly and fully; clear purpose; consistent and appropriate tone; occasional lapses.",
      7: "All bullet points covered and clearly highlighted, though could be more fully extended; purpose clear; tone consistent and appropriate with few lapses.",
      6: "All bullet points addressed but some may be more fully covered than others; purpose generally clear; tone may be inconsistent in places; some irrelevant or inaccurate content.",
      5: "Bullet points may be inadequately covered or one may be missing; purpose may be unclear at times; tone may be variable and sometimes inappropriate.",
      4: "Attempts the task but bullet points are not all covered or are mostly inadequate; purpose may be unclear; format and tone may be inappropriate.",
    },
  },
  task2: {
    key: "taskResponse",
    name: "Task Response",
    bands: {
      9: "Fully addresses all parts of the task; a fully developed position with relevant, fully extended and well-supported ideas.",
      8: "Sufficiently addresses all parts; a well-developed response with relevant, extended and supported ideas; occasional omissions or lapses.",
      7: "Addresses all parts; a clear position throughout; main ideas presented, extended and supported, but there may be a tendency to over-generalise or a lack of focus in supporting ideas.",
      6: "Addresses all parts though some more fully than others; a relevant position, although conclusions may be unclear or repetitive; main ideas relevant but some insufficiently developed or unclear.",
      5: "Addresses the task only partially; position expressed but development not always clear; some main ideas limited, not sufficiently developed, or irrelevant.",
      4: "Responds minimally or tangentially; position unclear; main ideas difficult to identify, repetitive, irrelevant or unsupported.",
    },
  },
  coherenceCohesion: {
    key: "coherenceCohesion",
    name: "Coherence and Cohesion",
    bands: {
      9: "Cohesion attracts no attention; skilful paragraphing.",
      8: "Information and ideas sequenced logically; manages all aspects of cohesion well; sufficient and appropriate paragraphing.",
      7: "Logically organised with clear progression throughout; a range of cohesive devices used appropriately, though some under- or over-use; clear central topic within each paragraph (Task 2).",
      6: "Arranges information coherently with clear overall progression; cohesive devices used effectively but cohesion within and/or between sentences may be faulty or mechanical; referencing not always clear; paragraphing not always logical (Task 2).",
      5: "Some organisation but lack of overall progression; inadequate, inaccurate or overused cohesive devices; repetitive because of lack of referencing and substitution; paragraphing may be inadequate.",
      4: "Information and ideas not arranged coherently; no clear progression; basic cohesive devices that may be inaccurate or repetitive; may not write in paragraphs or paragraphing may be confusing.",
    },
  },
  lexicalResource: {
    key: "lexicalResource",
    name: "Lexical Resource",
    bands: {
      9: "Wide range of vocabulary with very natural and sophisticated control; rare minor errors only as slips.",
      8: "Wide range used fluently and flexibly to convey precise meanings; skilful use of uncommon items with occasional inaccuracies in word choice and collocation; rare spelling or word-formation errors.",
      7: "Sufficient range to allow some flexibility and precision; uses less common items with awareness of style and collocation; occasional errors in word choice, spelling or word formation.",
      6: "Adequate range for the task; attempts less common vocabulary with some inaccuracy; some errors in spelling or word formation that do not impede communication.",
      5: "Limited range, minimally adequate for the task; noticeable errors in spelling or word formation that may cause some difficulty for the reader.",
      4: "Basic vocabulary used repetitively or inappropriately; limited control of word formation or spelling; errors may cause strain.",
    },
  },
  grammar: {
    key: "grammar",
    name: "Grammatical Range and Accuracy",
    bands: {
      9: "Wide range of structures with full flexibility and accuracy; rare minor errors only as slips.",
      8: "Wide range of structures; the majority of sentences are error-free; only very occasional errors or inappropriacies.",
      7: "A variety of complex structures; frequent error-free sentences; good control of grammar and punctuation but may make a few errors.",
      6: "A mix of simple and complex sentence forms; some errors in grammar and punctuation, but they rarely reduce communication.",
      5: "Only a limited range of structures; attempts complex sentences but these tend to be less accurate than simple ones; frequent grammatical errors; punctuation may be faulty; errors can cause some difficulty for the reader.",
      4: "A very limited range of structures with only rare use of subordinate clauses; some structures accurate but errors predominate; punctuation often faulty.",
    },
  },
};

export function formatRubric(criteria) {
  return criteria
    .map((c) => `${c.name}\n${[9, 8, 7, 6, 5, 4].map((b) => `  Band ${b}: ${c.bands[b]}`).join("\n")}\n  Bands 1–3: progressively less control than band 4; band 0 only if no assessable language.`)
    .join("\n\n");
}
