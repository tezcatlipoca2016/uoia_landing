export type AgeBand = "elementary" | "middle" | "high";
export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  prompt: string;
  choices: string[];
  answer: number;
}

export interface PlacementTest {
  band: AgeBand;
  label: string;
  ageRange: string;
  description: string;
  questions: PlacementQuestion[];
}

export const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const elementaryQuestions: PlacementQuestion[] = [
  { id: "el-1", level: "A1", prompt: "Choose the best sentence: My name ___ Ana.", choices: ["am", "is", "are", "be"], answer: 1 },
  { id: "el-2", level: "A1", prompt: "We have science class ___ Monday.", choices: ["in", "on", "at", "by"], answer: 1 },
  { id: "el-3", level: "A1", prompt: "Look! The students ___ a robot.", choices: ["build", "builds", "are building", "built"], answer: 2 },
  { id: "el-4", level: "A2", prompt: "Maya ___ to the library yesterday.", choices: ["go", "goes", "went", "going"], answer: 2 },
  { id: "el-5", level: "A2", prompt: "Which question is correct?", choices: ["Where you live?", "Where do you live?", "Where live you?", "Where are live?"], answer: 1 },
  { id: "el-6", level: "A2", prompt: "This book is ___ than that book.", choices: ["interesting", "more interesting", "most interesting", "interest"], answer: 1 },
  { id: "el-7", level: "B1", prompt: "If it rains tomorrow, we ___ our experiment inside.", choices: ["do", "did", "will do", "have done"], answer: 2 },
  { id: "el-8", level: "B1", prompt: "Sam has lived in Mérida ___ three years.", choices: ["since", "for", "during", "from"], answer: 1 },
  { id: "el-9", level: "B1", prompt: "Choose the sentence with the same meaning: 'I started learning English in 2023.'", choices: ["I learn English for 2023.", "I have learned English since 2023.", "I am learning English since 2023.", "I learned English until 2023."], answer: 1 },
  { id: "el-10", level: "B2", prompt: "Although the task was difficult, the group ___ it on time.", choices: ["managed to finish", "managed finishing", "has manage finish", "manages finished"], answer: 0 },
  { id: "el-11", level: "B2", prompt: "The coach asked us ___ our ideas before the meeting.", choices: ["prepare", "to prepare", "preparing", "prepared"], answer: 1 },
  { id: "el-12", level: "B2", prompt: "Which word best completes the sentence? The team showed great ___ when the plan changed.", choices: ["adapt", "adaptable", "adaptability", "adapting"], answer: 2 },
  { id: "el-13", level: "C1", prompt: "The project was successful, ___ several unexpected problems.", choices: ["despite", "although", "because", "therefore"], answer: 0 },
  { id: "el-14", level: "C1", prompt: "Choose the clearest sentence.", choices: ["The data makes students understand better.", "The data enabled students to draw a more informed conclusion.", "The data was understanding students.", "Students drew data informed."], answer: 1 },
  { id: "el-15", level: "C1", prompt: "If the group ___ the instructions more carefully, it would have avoided the error.", choices: ["read", "had read", "has read", "would read"], answer: 1 },
  { id: "el-16", level: "C2", prompt: "Which sentence uses the most precise meaning of 'sustainable'?", choices: ["The project lasted a long time.", "The project could continue without exhausting its resources.", "The project was very popular.", "The project used many materials."], answer: 1 },
  { id: "el-17", level: "C2", prompt: "Choose the best connector: The team revised the design; ___, the final prototype was more reliable.", choices: ["nevertheless", "consequently", "whereas", "otherwise"], answer: 1 },
  { id: "el-18", level: "C2", prompt: "Which sentence is most appropriate for a formal science presentation?", choices: ["Our idea was super cool and worked great.", "The results indicate that the revised model performed consistently under the tested conditions.", "We did it and it was awesome.", "The model did good, basically."], answer: 1 },
];

const middleQuestions: PlacementQuestion[] = [
  { id: "mi-1", level: "A1", prompt: "My friends ___ in the school garden now.", choices: ["work", "works", "are working", "worked"], answer: 2 },
  { id: "mi-2", level: "A1", prompt: "There ___ two computers in our classroom.", choices: ["is", "are", "was", "be"], answer: 1 },
  { id: "mi-3", level: "A1", prompt: "Choose the correct response: 'How often do you practise English?'", choices: ["At the library.", "For two hours.", "Every day.", "With my teacher."], answer: 2 },
  { id: "mi-4", level: "A2", prompt: "We ___ a documentary about coral reefs last week.", choices: ["watch", "watched", "have watched", "are watching"], answer: 1 },
  { id: "mi-5", level: "A2", prompt: "I am interested ___ learning video editing.", choices: ["at", "in", "on", "for"], answer: 1 },
  { id: "mi-6", level: "A2", prompt: "Which sentence is correct?", choices: ["She can to code a game.", "She can code a game.", "She can codes a game.", "She can coding a game."], answer: 1 },
  { id: "mi-7", level: "B1", prompt: "By the time the bus arrived, we ___ for twenty minutes.", choices: ["wait", "waited", "had waited", "have waited"], answer: 2 },
  { id: "mi-8", level: "B1", prompt: "The student ___ won the design contest will present tomorrow.", choices: ["who", "which", "where", "whose"], answer: 0 },
  { id: "mi-9", level: "B1", prompt: "If I ___ more time, I would join the robotics club.", choices: ["have", "had", "will have", "had had"], answer: 1 },
  { id: "mi-10", level: "B2", prompt: "The teacher encouraged us to ___ responsibility for the final presentation.", choices: ["do", "make", "take", "have"], answer: 2 },
  { id: "mi-11", level: "B2", prompt: "The article was written ___ students could understand the issue easily.", choices: ["so that", "because of", "despite", "unless"], answer: 0 },
  { id: "mi-12", level: "B2", prompt: "Which sentence is most natural?", choices: ["I look forward to meet the team.", "I look forward meeting the team.", "I look forward to meeting the team.", "I am look forward to meet the team."], answer: 2 },
  { id: "mi-13", level: "C1", prompt: "The proposal was rejected, not because it lacked creativity, ___ because it did not address the budget.", choices: ["but", "although", "yet", "therefore"], answer: 0 },
  { id: "mi-14", level: "C1", prompt: "The speaker's argument was convincing because it was supported by ___ evidence.", choices: ["anecdotal", "substantial", "accidental", "temporary"], answer: 1 },
  { id: "mi-15", level: "C1", prompt: "Hardly ___ the workshop begun when the internet connection failed.", choices: ["had", "has", "did", "was"], answer: 0 },
  { id: "mi-16", level: "C2", prompt: "Choose the best summary: The results were mixed, but they still justified a second trial with a revised method.", choices: ["The trial failed completely.", "The findings were inconclusive yet useful for refinement.", "The method never needs changing.", "The results were all the same."], answer: 1 },
  { id: "mi-17", level: "C2", prompt: "Which sentence shows the most nuanced opinion?", choices: ["AI is good.", "AI is bad.", "AI can support learning when its use is transparent, purposeful, and guided by teachers.", "Everyone should use AI all the time."], answer: 2 },
  { id: "mi-18", level: "C2", prompt: "Choose the clearest formal revision: 'The team got better because they talked a lot.'", choices: ["The team improved through sustained, purposeful collaboration.", "The team got very better by talking.", "Talking was the team better thing.", "They had talk improvement."], answer: 0 },
];

const highQuestions: PlacementQuestion[] = [
  { id: "hi-1", level: "A1", prompt: "Our class ___ a presentation every Friday.", choices: ["give", "gives", "giving", "gave"], answer: 1 },
  { id: "hi-2", level: "A1", prompt: "I usually study ___ the evening.", choices: ["on", "in", "at", "by"], answer: 1 },
  { id: "hi-3", level: "A1", prompt: "Choose the correct sentence.", choices: ["They doesn't play baseball.", "They don't play baseball.", "They not play baseball.", "They aren't play baseball."], answer: 1 },
  { id: "hi-4", level: "A2", prompt: "We have already ___ the first draft of our report.", choices: ["finish", "finished", "finishing", "to finish"], answer: 1 },
  { id: "hi-5", level: "A2", prompt: "This is the student ___ designed the school logo.", choices: ["which", "who", "where", "when"], answer: 1 },
  { id: "hi-6", level: "A2", prompt: "You ___ wear a helmet when using the lab equipment.", choices: ["must", "should to", "can to", "might to"], answer: 0 },
  { id: "hi-7", level: "B1", prompt: "I wish I ___ more confident speaking in public.", choices: ["am", "were", "will be", "have been"], answer: 1 },
  { id: "hi-8", level: "B1", prompt: "The documentary ___ by thousands of students last month.", choices: ["watched", "was watched", "has watched", "is watching"], answer: 1 },
  { id: "hi-9", level: "B1", prompt: "After the workshop, the group decided ___ a prototype.", choices: ["build", "building", "to build", "built"], answer: 2 },
  { id: "hi-10", level: "B2", prompt: "The research team ___ a solution after several unsuccessful attempts.", choices: ["came up with", "came across", "came over", "came down"], answer: 0 },
  { id: "hi-11", level: "B2", prompt: "Not only ___ the code work, but it also ran faster than expected.", choices: ["did", "was", "had", "has"], answer: 0 },
  { id: "hi-12", level: "B2", prompt: "The campaign aims to raise ___ of sustainable design.", choices: ["aware", "awareness", "awarenesses", "awarely"], answer: 1 },
  { id: "hi-13", level: "C1", prompt: "The findings should be interpreted with caution, ___ the sample was relatively small.", choices: ["given that", "whereas", "otherwise", "nonetheless"], answer: 0 },
  { id: "hi-14", level: "C1", prompt: "Her explanation was so ___ that even a complex process became understandable.", choices: ["ambiguous", "coherent", "irrelevant", "superficial"], answer: 1 },
  { id: "hi-15", level: "C1", prompt: "Were the proposal ___, the committee would consider it next term.", choices: ["revised", "revising", "to revise", "revise"], answer: 0 },
  { id: "hi-16", level: "C2", prompt: "Choose the most accurate statement about evidence in an argument.", choices: ["One example proves everything.", "Evidence should be relevant, reliable, and interpreted in context.", "Opinions do not need support.", "The longest argument is always strongest."], answer: 1 },
  { id: "hi-17", level: "C2", prompt: "Which revision is the most precise? 'The policy changed things for students.'", choices: ["The policy changed all things.", "The policy had a measurable effect on student participation and access.", "Students had policy change stuff.", "The policy did something."], answer: 1 },
  { id: "hi-18", level: "C2", prompt: "Which connector best introduces a qualified contrast?", choices: ["Moreover", "Admittedly", "Consequently", "Similarly"], answer: 1 },
];

export const PLACEMENT_TESTS: Record<AgeBand, PlacementTest> = {
  elementary: { band: "elementary", label: "Elementary", ageRange: "Suggested for ages 7–11", description: "A supportive English check using school, science, nature, and everyday communication contexts.", questions: elementaryQuestions },
  middle: { band: "middle", label: "Middle School", ageRange: "Suggested for ages 12–14", description: "A diagnostic that checks grammar, vocabulary, reasoning, and clear communication for growing independent learners.", questions: middleQuestions },
  high: { band: "high", label: "High School", ageRange: "Suggested for ages 15–18", description: "A more advanced diagnostic for academic English, analysis, argument, and future study pathways.", questions: highQuestions },
};

export interface PlacementResult {
  level: CEFRLevel;
  correct: number;
  total: number;
  byLevel: Record<CEFRLevel, number>;
}

export function calculatePlacement(test: PlacementTest, answers: Record<string, number>): PlacementResult {
  const byLevel = Object.fromEntries(CEFR_LEVELS.map((level) => [level, 0])) as Record<CEFRLevel, number>;
  let correct = 0;

  for (const question of test.questions) {
    if (answers[question.id] === question.answer) {
      correct += 1;
      byLevel[question.level] += 1;
    }
  }

  let level: CEFRLevel = "A1";
  for (const candidate of CEFR_LEVELS) {
    if (byLevel[candidate] >= 2) level = candidate;
    else break;
  }

  return { level, correct, total: test.questions.length, byLevel };
}

export const CEFR_RESULT_COPY: Record<CEFRLevel, { label: string; nextStep: string }> = {
  A1: { label: "Starter", nextStep: "Build confidence with essential vocabulary, daily routines, and short supported conversations." },
  A2: { label: "Foundation", nextStep: "Develop familiar-topic speaking, simple reading, and everyday classroom communication." },
  B1: { label: "Independent", nextStep: "Strengthen connected speaking, project writing, and clear explanations of ideas." },
  B2: { label: "Upper Independent", nextStep: "Practise academic discussion, detailed writing, and confident collaboration in English." },
  C1: { label: "Advanced", nextStep: "Refine analytical reading, persuasive writing, and nuanced spoken communication." },
  C2: { label: "Proficient", nextStep: "Challenge advanced academic communication, critical interpretation, and precise expression." },
};
