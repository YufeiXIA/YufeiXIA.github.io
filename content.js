// Everything you will want to edit lives in this file. See README.md.

const ME = {
  scholar: 'https://scholar.google.com/citations?user=AmdEhdcAAAAJ',
  github: 'https://github.com/YufeiXIA',
  emails: ['yufei.xia@louisville.edu', 'armand.xia@gmail.com'],
  about: [
    'I am a PhD student at the University of Louisville, advised by Qiongxiu Li. I work on LLM and agentic systems: why they fail, how they get attacked, and how to repair them. I also work on federated learning that holds up when some participants misbehave.',
    'On the side I build small tools, some for reading papers and some just for fun.',
  ],
  path: [
    { when: '2018-2022', where: 'Xidian University', what: 'BEng, Electrical Engineering' },
    { when: '2022-2024', where: 'Institut Polytechnique de Paris', what: 'MSc, Electrical Engineering' },
    { when: 'Now', where: 'University of Louisville', what: 'PhD student' },
  ],
};

// Newest first. big: true gives a paper a full row, the others go under "More papers".
// image: a figure from the paper, alt: what it shows. Without an image, the paper
// gets a line of tracks: "fox", "hare" or "deer".
const PAPERS = [
  {
    title: 'Who Broke the System? Failure Localization in LLM-Based Multi-Agent Systems',
    authors: 'Yufei Xia, Anjun Gao, Yueyang Quan, Zhuqing Liu, Minghong Fang',
    venue: 'COLM 2026',
    line: 'When a team of agents fails, the step that doomed it often comes well before the crash. AgentLocate finds that step, and who took it.',
    links: { Paper: 'https://arxiv.org/abs/2607.07989', Code: 'https://github.com/YufeiXIA/AgentLocate' },
    image: 'img/papers/agentlocate.webp',
    alt: 'A ten-step conversation between four agents. The failure starts at step 6, where the agents settle for an assumed price instead of the one on Wikipedia.', big: true,
  },
  {
    title: 'Forensic Localization in Multi-Agent Systems',
    authors: 'Anjun Gao*, Yueyang Quan*, Yufei Xia, Zhuqing Liu, Minghong Fang',
    venue: 'NeurIPS 2026',
    line: 'An attack enters through one agent and surfaces in another. MATracer follows it back to the agent, the module and the exact content.',
    links: { Paper: 'https://arxiv.org/abs/2612.09438', Project: 'https://minghongfang.com/paper/matracer/', Code: 'https://github.com/kalis757/MAFL-Bench' },
    image: 'img/papers/matracer.webp',
    alt: 'MATracer in three stages: find the source agent, then the compromised module, then the exact units.', big: true,
  },
  {
    title: 'Byzantine-Resilient Federated Learning via Distributed Optimization',
    authors: 'Yufei Xia, Wenrui Yu, Qiongxiu Li',
    venue: 'EUSIPCO 2025',
    line: 'Some participants send bad updates. With distributed optimization, the group still holds its course.',
    links: { Paper: 'https://arxiv.org/abs/2503.10792', Published: 'https://doi.org/10.23919/eusipco63237.2025.11226343' },
    image: 'img/papers/byzantine.webp',
    alt: 'Loss and accuracy on FashionMNIST under a bit-flipping attack, for PDMM and FedAvg in centralized and decentralized settings.', big: true,
  },
  {
    title: 'RAGSentinel: Certifiable Geometric Consensus for Robust Retrieval-Augmented Generation',
    authors: 'Yueyang Quan, Anjun Gao, Yufei Xia, Minghong Fang, Zhuqing Liu',
    venue: 'EMNLP 2026',
    line: 'Poisoned documents stand apart from the honest majority, so they can be found and dropped.',
    links: { Paper: 'https://arxiv.org/abs/2608.23965', Published: 'https://doi.org/10.18653/2026.emnlp-main.546' },
    image: 'img/papers/ragsentinel.webp',
    alt: 'Principal components of document shifts. Eight benign documents sit together and two poisoned ones lie far away.',
  },
  {
    title: 'NeuronGuard: Robust LLM Safety Alignment via Ablation-Aware Safety Signal Redistribution',
    authors: 'Anjun Gao, Yueyang Quan, Yufei Xia, Zhuqing Liu, Minghong Fang',
    venue: 'Findings of EMNLP 2026',
    line: 'Safety that sits in a few neurons is easy to break. This spreads it out.',
    links: { Paper: 'https://arxiv.org/abs/2608.23959', Published: 'https://doi.org/10.18653/2026.findings-emnlp.307' },
    image: 'img/papers/neuronguard.webp',
    alt: 'NeuronGuard in three stages: find safety-critical neurons, train with ablation, resolve gradient conflicts.',
  },
  {
    title: 'Patcher: Post-Hoc Patching of Backdoored Large Language Models',
    authors: 'Anjun Gao, Yueyang Quan, Yufei Xia, Zhuqing Liu, Minghong Fang',
    venue: 'USENIX Security 2026',
    line: 'One reported failure is enough to find a hidden trigger and close it.',
    links: { Paper: 'https://arxiv.org/abs/2606.02995' },
    image: 'img/papers/patcher.webp',
    alt: 'The same question asked twice. With the trigger phrase added, the model answers with a phishing link.',
  },
  {
    title: 'From Centralized to Decentralized Federated Learning: Theoretical Insights, Privacy Preservation, and Robustness Challenges',
    authors: 'Qiongxiu Li, Wenrui Yu, Yufei Xia, Jun Pang',
    venue: 'Preprint, 2025',
    line: 'A survey: what changes when the server in the middle goes away?',
    links: { Paper: 'https://arxiv.org/abs/2503.07505' },
    image: 'img/papers/survey.webp',
    alt: 'Centralized federated learning with one server, next to decentralized federated learning between clients.',
  },
];

// The first two get large pictures. All pictures are 800 by 520 or that shape.
// still: shown instead of a moving picture to visitors who prefer less motion.
const SOFTWARE = [
  {
    name: 'Claude Code for Zotero',
    line: 'Chat with the paper you are reading, without leaving Zotero.',
    link: 'https://github.com/YufeiXIA/zotero-claude-code',
    image: 'img/software/zotero.webp',
    alt: 'The chat window over an open paper in Zotero, answering a question with page numbers.',
  },
  {
    name: 'Whale Companion',
    line: 'A whale-maid who lives on your desktop, chats, and joins you in Slay the Spire 2. Fan work.',
    link: 'https://github.com/YufeiXIA/dsh-whale-companion',
    image: 'img/software/whale.webp',
    alt: 'Screen recording: a small whale-maid climbs onto a window and sits down on a cushion.',
    still: 'img/software/whale-still.webp',
    credit: { text: 'Character by 上善无形 and ZipZipPipe (CC BY-NC-SA 4.0), animation from PC2005-cloud/dsh-pet', link: 'https://github.com/YufeiXIA/dsh-whale-companion/blob/HEAD/THIRD_PARTY_ASSETS.md' },
  },
  {
    name: 'Weekly AI Paper Radar',
    line: 'Picks out the new papers that match what you work on.',
    link: 'https://github.com/YufeiXIA/weekly-ai-paper-radar',
    image: 'img/software/radar.webp',
    alt: 'A weekly digest with two ranked papers and their scores.',
  },
  {
    name: 'Warm Theme for Zotero',
    line: 'Ivory, beige and burnt orange for the whole library.',
    link: 'https://github.com/YufeiXIA/zotero-warm-theme',
    image: 'img/software/theme.webp',
    alt: 'The Zotero library, half in its own colors and half in the warm theme.',
  },
  {
    name: 'CodexQuotaBar',
    line: 'What is left of your Codex limits, in the Mac menu bar.',
    link: 'https://github.com/YufeiXIA/CodexQuotaBar',
    image: 'img/software/quota.webp',
    alt: 'The menu bar panel with two usage windows and their reset times.',
  },
  {
    name: 'KSP Appointment Monitor',
    line: 'Rings a bell when a Louisville driving test slot opens up.',
    link: 'https://github.com/YufeiXIA/ksp-appointment-monitor',
    image: 'img/software/ksp.webp',
    alt: 'A terminal checking for appointments and a popup saying a road test slot is available.',
  },
];
