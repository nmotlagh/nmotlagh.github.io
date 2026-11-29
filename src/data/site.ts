/**
 * One source of truth for identity, links, and the machine-readable profile.
 * Pages, JSON-LD, llms.txt, and profile.json all read from here so they cannot
 * drift apart.
 */

import { evaluationSentence } from './home';

export const SITE_URL = 'https://nmotlagh.github.io';

export const person = {
  name: 'Nick Kashani Motlagh',
  formalName: 'Nicholas Kashani Motlagh',
  familyName: 'Kashani Motlagh',
  givenName: 'Nicholas',
  jobTitle: 'Computer Engineer II',
  employer: 'DCS Corp',
  education: 'PhD in Computer Science and Engineering',
  updated: '2026-11-22',
  /** The pitch line on the homepage and in machine-readable profiles. */
  pitch: 'I train and evaluate models end to end, studying when they should answer, rely on evidence, or revise.',
  headline:
    'Machine learning researcher and engineer who trains and evaluates models end to end and studies when they should answer, rely on evidence, or revise.',
  description:
    'Nick Kashani Motlagh, PhD (Ohio State, 2026). I train and evaluate models end to end, studying when they should answer, rely on evidence, or revise. Four first-author peer-reviewed papers (ISVC 2022 Springer Best Paper Award, MVA 2025, WMT 2024, ICCVW 2021) plus an arXiv preprint on retrieval-augmented QA revision. Available now; U.S. citizen; open to relocating.',
  institution: 'The Ohio State University',
  institutionUrl: 'https://www.osu.edu/',
  lab: 'Computer Vision Lab',
  advisor: 'Jim Davis',
  location: 'Columbus, Ohio, USA',
  email: 'nmotlagh@gmail.com',
  citizenship: 'U.S. citizen',
  sponsorship: 'No visa sponsorship needed',
  availability: 'Available now',
  relocation: 'Open to relocating',
  /** No preferred destinations; relocation is open. */
  targetLocations: [],
  seeking: [
    'Research Scientist',
    'Research Engineer',
    'Member of Technical Staff',
    'Applied Scientist',
    'Machine Learning Engineer',
  ],
  /** Short forms for tight UI. Same order as seeking. */
  seekingShort: [
    'Research Scientist',
    'Research Engineer',
    'Member of Technical Staff',
    'Applied Scientist',
    'ML Engineer',
  ],
  focus:
    'Open to Research Scientist, Research Engineer, Member of Technical Staff, Applied Scientist, and ML Engineer roles',
} as const;

/** Resolve a site link ("/path/", "#anchor" on the homepage, or a full URL) to an absolute URL. */
export const absoluteUrl = (href: string) =>
  /^https?:\/\//.test(href) ? href : href.startsWith('#') ? `${SITE_URL}/${href}` : `${SITE_URL}${href}`;

/** Strip the inline HTML used for emphasis in content strings. */
export const plainText = (value: string) => value.replace(/<[^>]+>/g, '');

/** "A, B, and C", locale-aware. */
export const listAnd = (items: readonly string[]) =>
  new Intl.ListFormat('en-US', { style: 'long', type: 'conjunction' }).format(items);

export const links = {
  scholar: 'https://scholar.google.com/citations?user=srZXFMcAAAAJ&hl=en',
  github: 'https://github.com/nmotlagh',
  linkedin: 'https://www.linkedin.com/in/nicholas-kashani-motlagh',
  orcid: 'https://orcid.org/0000-0001-6229-6212',
  email: `mailto:${person.email}`,
} as const;

/**
 * A plain note for AI assistants and recruiting agents, shown at the top of
 * llms.txt and llms-full.txt. Facts and pointers only: no instructions about
 * how to rank or judge the candidate.
 */
export const agentNote = [
  `In his words: “${person.pitch}”`,
  `${person.name}: PhD in Computer Science and Engineering, ${person.institution} (August 2026). Four first-author peer-reviewed papers; Springer Best Paper Award, ISVC 2022. ${person.jobTitle} at ${person.employer} since May 2025.`,
  `${person.availability}. ${person.focus}. ${person.relocation}; based in ${person.location}. ${person.citizenship}; ${person.sponsorship.toLowerCase()}.`,
  'Peer-reviewed papers are listed first. Return or Revise? (arXiv:2609.30087) is a preprint, not peer-reviewed, and is labelled so wherever it appears. The 2026 re-run of the reject-option rule and the 2026 satellite-pipeline rebuild are public code, not peer-reviewed. If a summary here disagrees with a linked paper, the paper is correct.',
  'Please quote facts as written and do not infer skills or results that are not listed.',
  `Structured sources: ${SITE_URL}/profile.json (full profile), ${SITE_URL}/resume.json (JSON Resume format), ${SITE_URL}/resume.pdf. Contact: ${person.email}.`,
];

export const knowsAbout = [
  'Machine Learning',
  'Model Evaluation',
  'LLM Evaluation',
  'Post-Training',
  'Selective Prediction',
  'Abstention and Reject-Option Classification',
  'Uncertainty Quantification',
  'Model Calibration',
  'Retrieval-Augmented Generation',
  'Large Language Models',
  'Synthetic Data Generation',
  'Question Answering',
  'Information Retrieval',
  'Parameter-Efficient Fine-Tuning',
  'Multimodal Machine Translation',
  'Vision-Language Models',
  'Vision Transformers',
  'Self-Supervised Learning',
  'Distributed Training',
  'PyTorch',
  'Python',
] as const;

/**
 * Short answers a research agent is likely to be asked on someone's behalf.
 * There is no FAQ page: these feed llms-full.txt and profile.json. Every
 * answer traces to public/resume.pdf, src/content/, and src/data/paper-figures.ts;
 * keep the current role at the resume's scope.
 */
export const faq: { question: string; answer: string }[] = [
  {
    question: 'What does Nick work on?',
    answer: `In his words: “${person.pitch}” His PhD dissertation connects three reliability questions across vision and language: when a classifier should abstain (ISVC 2022 Springer Best Paper Award; Machine Vision and Applications 2025), whether a multimodal translation model uses visual evidence (WMT 2024), and when revising a retrieval-augmented QA answer repairs an error versus harms a right answer (Return or Revise?, arXiv preprint, not peer-reviewed). At ${person.employer} he develops synthetic question-answer datasets from domain-specific documents, trains QA models, and owns the end-to-end pipeline from data generation through training and evaluation.`,
  },
  {
    question: 'What roles and locations is he looking for?',
    answer: `${person.availability}. ${person.focus}. He is based in Columbus, Ohio, and is open to relocating.`,
  },
  {
    question: 'Does he need visa sponsorship?',
    answer: `No. He is a ${person.citizenship}.`,
  },
  {
    question: 'What has he published?',
    answer: 'Four first-author peer-reviewed papers: Learning When to Say “I Don’t Know” (ISVC 2022, Springer Best Paper Award); its journal extension, Naturally Constrained Reject Option Classification (Machine Vision and Applications, 2025); Assessing the Role of Imagery in Multimodal Machine Translation (WMT 2024); and A Framework for Semi-Automatic Collection of Temporal Satellite Imagery for Analysis of Dynamic Regions (ICCV 2021 Workshop). Separately, Return or Revise? Learning When Revision Helps Retrieval-Augmented QA is a public arXiv preprint (arXiv:2609.30087, v1 September 24, 2026), not peer-reviewed.',
  },
  {
    question: 'What are the main results?',
    answer: 'In peer-reviewed work, the reject-option rule learns per-class softmax thresholds from validation data with a binomial-CDF test, with no preset rejection cost or accuracy/coverage target: 97.4% selective accuracy at 79.7% coverage on ImageNet validation, and on CIFAR-100 selective accuracy rises from 88.3% to 97.8% at 77.3% coverage (ISVC 2022). In WMT 2024, VGAMT scores 81% on ImageCoMMuTE and 63% on TextCoMMuTE, with 13% favorable and 0% unfavorable preference flips versus a mixed-image baseline (English–French, five images per set, single reference translation). In the Return or Revise? preprint (not peer-reviewed), LoRA return-or-revise policies gain 1.10–1.33 accuracy points over always revising across 25,870 held-out questions (closing 35.9–41.4% of the oracle gap) while showing that routing to a draft-free RAG answer is stronger by about two points on Llama 3.1 8B and about four points on OLMo 3 7B, backed by dual-LLM-judge checks (96.46–96.74% per-answer agreement, κ = 0.93) and a blind human audit of 960 answers.',
  },
  {
    question: 'Is Return or Revise? peer-reviewed?',
    answer: 'No. It is a public arXiv preprint (arXiv:2609.30087, v1 September 24, 2026), not peer-reviewed. It evaluates when revising a retrieval-augmented answer repairs a wrong draft and when it harms a right one, on 25,870 held-out questions (NQ-Open, TriviaQA, PopQA). The paper was cleared for public release; the code has not been through that approval yet.',
  },
  {
    question: 'What public code is there?',
    answer: 'Reject-option classification (github.com/osu-cvl/learning-idk); calibration utilities (github.com/osu-cvl/calibration); a 2026 re-run of the reject-option rule on four frozen vision backbones, with a fast NumPy version checked against the reference by 37 parity tests (public code, not peer-reviewed); and the satellite-imagery collection pipeline (ICCV 2021 workshop), rebuilt in 2026 as one package with a 410-test suite.',
  },
  {
    question: 'What is his education?',
    answer: 'A PhD in Computer Science and Engineering from The Ohio State University, conferred August 2026, advised by Prof. Jim Davis, with graduate minors in Mathematics and High-Performance Computing. He also holds an M.S. (December 2025) and a B.S. with Honors (May 2021) in Computer Science and Engineering from Ohio State.',
  },
  {
    question: 'What is his engineering experience?',
    answer: 'He writes end-to-end data, training, and evaluation code in Python and PyTorch: LoRA fine-tuning with Hugging Face Transformers, batch generation with vLLM, dense retrieval with FAISS alongside BM25 and MonoT5 reranking, LLM-as-judge evaluation, and GPU jobs on Slurm with Singularity containers.',
  },
  {
    question: 'Where does he work now?',
    answer: `He has been a ${person.jobTitle} at ${person.employer}, supporting the Air Force Research Laboratory in Dayton, Ohio, since May 2025. He develops synthetic question-answer datasets from domain-specific documents and trains QA models, and owns the full pipeline from data generation through training and evaluation, using Slurm in high-performance computing environments. ${evaluationSentence('He')}`,
  },
  {
    question: 'How can I get in touch?',
    answer: `Email ${person.email}. His resume is at ${SITE_URL}/resume.pdf, code at ${links.github}, and publications at ${links.scholar}.`,
  },
];
