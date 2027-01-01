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

export const SPEAKING_CRITERIA = {
  fluencyCoherence: {
    name: "Fluency and Coherence",
    bands: {
      9: "Fluent with only very occasional repetition or self-correction; hesitation is content-related; fully coherent with appropriate cohesive features; topics developed fully and appropriately.",
      8: "Fluent with only very occasional repetition or self-correction; hesitation may occasionally be used to find words or grammar but most is content-related; topics developed coherently and appropriately.",
      7: "Able to keep going and readily produce long turns without noticeable effort; some hesitation, repetition or self-correction mid-sentence, but coherence is not affected; flexible use of discourse markers and cohesive features.",
      6: "Able to keep going and demonstrates a willingness to produce long turns; coherence may be lost at times as a result of hesitation, repetition or self-correction; uses a range of discourse markers but not always appropriately.",
      5: "Usually able to keep going but relies on repetition and self-correction to do so, or speaks slowly; hesitations often associated with mid-sentence searches for basic lexis and grammar; overuse of certain discourse markers; more complex speech usually causes disfluency.",
      4: "Unable to keep going without noticeable pauses; speech may be slow with frequent repetition; often self-corrects; can link simple sentences but often with repetitious use of connectives; some breakdowns in coherence.",
    },
  },
  lexicalResource: {
    name: "Lexical Resource",
    bands: {
      9: "Total flexibility and precise use in all contexts; sustained use of accurate and idiomatic language.",
      8: "Wide resource, readily and flexibly used to discuss all topics and convey precise meaning; skilful use of less common and idiomatic items despite occasional inaccuracies; effective paraphrase.",
      7: "Resource flexibly used to discuss a variety of topics; some ability to use less common and idiomatic items and an awareness of style and collocation, though inappropriacies occur; effective paraphrase as required.",
      6: "Resource sufficient to discuss topics at length; vocabulary use may be inappropriate but meaning is clear; generally able to paraphrase successfully.",
      5: "Resource sufficient to discuss familiar and unfamiliar topics but limited flexibility; attempts paraphrase but not always with success.",
      4: "Resource sufficient for familiar topics but only basic meaning on unfamiliar topics; frequent inappropriacies and errors in word choice; rarely attempts paraphrase.",
    },
  },
  grammar: {
    name: "Grammatical Range and Accuracy",
    bands: {
      9: "Structures are precise and accurate at all times, apart from mistakes characteristic of native speaker speech.",
      8: "Wide range of structures, flexibly used; the majority of sentences are error-free; occasional inappropriacies and non-systematic errors.",
      7: "A range of structures flexibly used; error-free sentences are frequent; both simple and complex sentences used effectively despite some errors; a few basic errors persist.",
      6: "Produces a mix of short and complex sentence forms and a variety of structures with limited flexibility; though errors frequently occur in complex structures, these rarely impede communication.",
      5: "Basic sentence forms are fairly well controlled for accuracy; complex structures are attempted but are limited in range, nearly always contain errors and may lead to reformulation.",
      4: "Can produce basic sentence forms and some short utterances are error-free; subordinate clauses are rare; turns are short and structures repetitive; errors are frequent.",
    },
  },
  pronunciation: {
    name: "Pronunciation",
    bands: {
      9: "Uses a full range of phonological features to convey precise and subtle meaning; flexible use of connected speech throughout; effortlessly understood; accent has no effect on intelligibility.",
      8: "Uses a wide range of phonological features to convey precise and subtle meaning; can sustain appropriate rhythm; easily understood throughout; accent has minimal effect on intelligibility.",
      7: "Displays all the positive features of band 6 and some, but not all, of the positive features of band 8.",
      6: "Uses a range of phonological features but control is variable; chunking is generally appropriate but rhythm may be affected by a lack of stress-timing or a rapid speech rate; some effective use of intonation and stress but not sustained; generally understood without much effort.",
      5: "Displays all the positive features of band 4 and some, but not all, of the positive features of band 6.",
      4: "Uses some acceptable phonological features but the range is limited; produces some acceptable chunking but there are frequent lapses in overall rhythm; frequent mispronunciations cause lack of clarity; understanding requires some effort.",
    },
  },
};

export function formatRubric(criteria) {
  return criteria
    .map((c) => `${c.name}\n${[9, 8, 7, 6, 5, 4].map((b) => `  Band ${b}: ${c.bands[b]}`).join("\n")}\n  Bands 1–3: progressively less control than band 4; band 0 only if no assessable language.`)
    .join("\n\n");
}
