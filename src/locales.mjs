import { restartCopy } from './restart-copy.mjs';
export const languages = { en: 'English', 'zh-hans': '简体中文', ko: '한국어' };
export const copy = {
 en: {
  locale: 'en', title: '1 in 8 Billion — A game of life choices', description: 'Play an original, fictional life choices game. Navigate twelve chapters, balance what matters to you, and look back at the life you shaped. Free, no account needed.',
  heading: 'A life is made of little turns.', intro: 'A place to begin. People to meet. Something worth making. Try a different path through an ordinary, extraordinary life.',
  begin: 'Begin a life', resume: 'Continue your life', newLife: 'Start a different life', sample: 'One moment. Three possible turns.', sampleNote: 'A glimpse of your first chapter', sampleTitle: 'A key of your own', sampleBody: 'One suitcase. An empty room. A little money left after rent. What makes a place feel like a beginning?', sampleChoices: ['A corner to make things', 'Dinner with the neighbors', 'Room in your savings'],
  guideTitle: 'There is no perfect way through.', guide: 'Make one choice in each of twelve chapters, from age 18 to 78. Watch your priorities change, then read the story your decisions leave behind.',
  guideDetails: ['Twelve small turning points', 'A few minutes, at your own pace', 'Your progress stays in this browser'], fiction: 'Every scenario is fictional. Scores are game rules, not population statistics, financial guidance, or a prediction of your future.',
  stats: ['Wellbeing', 'Connection', 'Craft', 'Reserves'], statNotes: ['Space to rest and feel well', 'Time and care shared with others', 'Things learned and made', 'A fictional cushion for tomorrow'],
  chapter: 'Chapter', age: 'Age', choose: 'What will you make room for?', impacts: 'Game effects', points: 'points', journey: 'The path so far', emptyJourney: 'A whole story ahead of you.', next: 'Next chapter', finish: 'Look back on this life', chosen: 'A choice becomes a chapter.', choiceNote: 'A few years pass. Your priorities leave a trace.', saved: 'Saved in this browser', saveFailed: 'Saving is unavailable in this browser. You can keep playing, but progress may be lost when you leave.',
  summaryTitle: 'A life, in your own way.', summaryIntro: 'You reached 78. These twelve decisions tell one possible story. A different choice could open a different one.',
  endings: ['You kept making room to breathe.', 'You kept making room for people.', 'You kept making room to learn and create.', 'You kept making room for tomorrow.'], endingNote: 'Your highest game score reflects a pattern of choices, not a measure of a life’s worth.', journal: 'Your twelve turning points', export: 'Download your story', share: 'Copy this scenario link', shared: 'Scenario link copied. It opens the same situations, without your choices.', shareFallback: 'Copy the scenario link below:', sharingNote: 'A scenario link shares the situations, not your decisions or saved progress.',
  restartTitle: 'Begin again?', restartBody: 'This replaces the life saved in this browser. Download your story first if you want to keep it.', cancel: 'Keep this life', confirm: 'Begin a new life', back: 'Back to the game',
  nav: { about: 'About', help: 'How to play', privacy: 'Privacy', terms: 'Terms' }, language: 'Language', contact: 'Contact the maintainer', updated: 'Updated October 28, 2026', edition: 'Original choices edition', footer: 'An independent game maintained by git-sanbu.', skip: 'Skip to content', notFound: 'This page is no longer available.',
  pages: {
   about: { title: 'A small game about the lives we choose', sections: [
    ['What this game explores', '1 in 8 Billion is an independent browser game maintained by git-sanbu. This edition explores everyday decisions through a fictional story of twelve chapters. It uses newly written scenarios, a new game engine, and a new visual design.'],
    ['How the world works', 'You begin at age 18 with four game scores. Choose three talents and distribute twenty starting points. Twelve decisions move the story forward by five years each; four conditional annual events unfold between decisions. A scenario code, your build, and earlier decisions shape what happens. The game does not draw a real person, assign a country, or estimate anyone’s life chances.'],
    ['Who maintains this site', 'The maintainer of 1in8b.run is git-sanbu. This site is independently operated and is not operated by or affiliated with 1in8b.life. For support, content concerns, and copyright notices, use the maintainer’s GitHub issue tracker. Do not include private information in public issues.']
   ]},
   help: { title: 'One choice at a time', sections: [
    ['Begin and choose', 'Select “Build a new life”, choose three compatible talents from eight, and distribute exactly twenty points (0–10 per priority). You may redraw talents twice for free. Then read each situation and choose one of three options. A disabled option explains its game-score requirement. Four annual events follow each decision; matched talents may activate once per chapter. The effects listed under each option are fictional game points. Scores stay between 0 and 100; changes at either limit are capped. After a choice, continue to the next chapter.'],
    ['Return later', 'Your scenario code and choices are saved automatically in local storage on this browser and device. There is no account or cloud synchronization. Private browsing, blocked storage, or clearing site data can remove your progress. The game displays a message if saving fails.'],
    ['Finish, share, or try again', 'After twelve choices you can read your journal and download a text copy. A scenario link shares the starting world and rules. Other players choose their own build; their later events can differ. Completed new-edition lives add achievements, discovered events, and used talents to a local collection. One chosen talent can be guaranteed in the next draft, still using one of three picks. Starting a new life replaces the current save after confirmation. Earlier choices-edition saves retain their original rules.'],
    ['Use another language', 'English, Simplified Chinese, and Korean are available. Switching between these languages preserves your current life in the same browser. Older language editions and old game pages have been retired.']
   ]},
   privacy: { title: 'Privacy, plainly', sections: [
    ['What stays on your device', 'The game stores a scenario code, a version number, your chosen talents, initial allocation, and choice numbers in browser local storage under 1in8b-original-choices-v1. Completed-life collection data and an optional carried talent use 1in8b-restart-profile-v1. It does not request a name, email address, birthday, location, or account. You can remove this save using your browser’s site-data controls.'],
    ['Hosting and network requests', 'Cloudflare hosts this site and receives ordinary request metadata, such as an IP address, requested URL, and browser information, to deliver and protect the service. Hosting logs may be processed by Cloudflare. This edition loads no advertising, analytics, remote fonts, or third-party game scripts.'],
    ['Sharing and downloads', 'The optional share link includes a scenario code and, for the new edition, a rules-version number in its URL. Your decisions stay in this browser. Downloading a story creates a text file on your device. Clipboard access is requested only when you press the copy-link button.'],
    ['Contact and external links', 'The support link opens GitHub, whose own privacy terms apply. Public issues are visible to others. Contact git-sanbu through the linked issue tracker for questions or a private contact route; do not post sensitive details publicly.']
   ]},
   terms: { title: 'Terms for this game', sections: [
    ['The service', 'These terms apply to the independent life choices game hosted at 1in8b.run and maintained by git-sanbu. This edition is free to play and offers no purchases, paid credits, accounts, or cloud storage.'],
    ['Fiction and availability', 'The scenarios and scores are fictional entertainment. They are not demographic findings, predictions, medical advice, or financial advice. The service is provided as available; uninterrupted operation or preservation of a browser save is not guaranteed. Nothing here excludes rights that applicable law does not permit to be excluded.'],
    ['Fair use of the service', 'You may play and share scenario links for personal use. Do not attack the service, attempt unauthorized access, or use it to misrepresent another person or operator. The maintainer may update or retire features.'],
    ['Content concerns', 'For a bug report, question, or copyright concern, contact git-sanbu through the support link. Identify the affected URL and describe the issue. Do not publish private addresses, phone numbers, or confidential material in a public issue.']
   ]}
  }
 },
 'zh-hans': {
  locale: 'zh-Hans', title: '1 in 8 Billion — 人生选择游戏', description: '体验原创虚构人生选择游戏。走过十二个人生章节，在每次选择中安排自己的优先事项，回看一路留下的故事。免费游玩，无需注册。',
  heading: '人生，藏在每一次小小的转弯里。', intro: '找到落脚的地方，遇见可以同行的人，做一点值得的事。在平凡又不平凡的人生里，试一条不同的路。',
  begin: '开启一段人生', resume: '继续这段人生', newLife: '尝试另一段人生', sample: '一个时刻，三种走向。', sampleNote: '第一章的一瞥', sampleTitle: '第一把属于自己的钥匙', sampleBody: '一只行李箱，一个空房间，交完房租后的一点余钱。你想怎样开启这段生活？', sampleChoices: ['留一个动手创作的角落', '和邻居一起吃顿饭', '让储蓄多一点余地'],
  guideTitle: '这段旅程，没有标准答案。', guide: '从 18 岁到 78 岁，走过十二章，每章做一个选择。看见自己的侧重点怎样改变，再回顾一路留下的故事。',
  guideDetails: ['十二次小小的转折', '几分钟，按自己的节奏', '进度留在当前浏览器'], fiction: '所有情境均为虚构。分数属于游戏规则，不是人口统计、理财建议，也不是对真实未来的预测。',
  stats: ['身心', '联结', '技艺', '储备'], statNotes: ['休息与照顾自己的空间', '与他人共享的时间和关怀', '学会的东西和做出的作品', '为明天留的虚构余量'],
  chapter: '章节', age: '年龄', choose: '这一次，你想为谁、为什么留点空间？', impacts: '游戏影响', points: '点', journey: '走过的路', emptyJourney: '一个完整的故事，正等着你。', next: '下一章', finish: '回看这段人生', chosen: '一个选择，成为一段故事。', choiceNote: '几年过去，你看重的事慢慢留下痕迹。', saved: '已保存在当前浏览器', saveFailed: '当前浏览器无法保存。你仍可继续游玩，但离开页面后可能丢失进度。',
  summaryTitle: '以自己的方式，走过一生。', summaryIntro: '你走到了 78 岁。十二个选择，写下了一种可能。换一个决定，也许就有另一种故事。',
  endings: ['你一直在为从容与休息留出空间。', '你一直在为人与人的陪伴留出空间。', '你一直在为学习与创作留出空间。', '你一直在为明天的余地留出空间。'], endingNote: '最高的游戏分数只是选择倾向，不代表一段人生的价值。', journal: '你的十二次转折', export: '下载这段故事', share: '复制情境链接', shared: '情境链接已复制。打开后是相同情境，不包含你的选择。', shareFallback: '请复制下方的情境链接：', sharingNote: '情境链接只分享遇到的事情，不分享你的决定或存档。',
  restartTitle: '重新开启一段人生？', restartBody: '这会替换当前浏览器中的存档。想保留故事的话，可以先下载。', cancel: '保留这段人生', confirm: '开启新的人生', back: '回到游戏',
  nav: { about: '关于', help: '玩法', privacy: '隐私', terms: '条款' }, language: '语言', contact: '联系维护者', updated: '更新于 2026 年 10 月 28 日', edition: '原创选择篇', footer: '由 git-sanbu 维护的独立游戏。', skip: '跳到正文', notFound: '这个页面已下线。',
  pages: {
   about: { title: '关于那些由选择组成的人生', sections: [
    ['这个游戏想探索什么', '1 in 8 Billion 是由 git-sanbu 维护的独立浏览器游戏。本版本用十二个虚构章节探索日常选择，使用重新编写的情境、全新游戏引擎和视觉设计。'],
    ['游戏世界怎样运转', '从 18 岁开始，你有四项游戏分数。先选择三种天赋并分配二十点初始属性。十二次选择各推进五年，其间每次展开四个有条件的年度事件。情境代码、开局配置和此前决定共同影响故事。游戏不会抽取真实人物、分配出生国家或估算任何人的人生概率。'],
    ['谁在维护本站', '1in8b.run 的维护者是 git-sanbu。本站独立运营，并非由 1in8b.life 运营，也与其无隶属关系。支持请求、内容疑问和版权通知可通过维护者的 GitHub 问题追踪入口联系。请勿在公开问题中填写私人信息。']
   ]},
   help: { title: '一次，做一个选择', sections: [
    ['开始与选择', '点击“构建一段新人生”，从八张天赋牌中选三张兼容天赋，再恰好分配二十点初始属性，每项 0–10 点。每次开局可免费重抽天赋两次。随后阅读情境，从三个选项中选择；不可用选项会说明游戏分数要求。每次选择后展开四个年度事件，匹配的天赋每章最多触发一次。选项下的影响均为虚构游戏点数。各项分数介于 0 到 100 之间，超出边界的变化会被截断。作出决定后，继续下一章。'],
    ['稍后继续', '情境代码和选择会自动保存在当前设备、当前浏览器的本地存储中。没有账号和云端同步。无痕模式、禁用存储或清除网站数据可能删除进度。保存失败时，游戏会显示提示。'],
    ['结局、分享与重来', '完成十二个选择后，可回顾记录并下载文本。情境链接分享开局世界与规则，他人的配置和选择会使后续事件不同。新版完成人生后会记录成就、发现的事件及使用过的天赋。可指定一种本局天赋保证出现在下次抽取中，仍占三个名额之一。确认后开启新人生会替换当前存档。此前选择篇的存档按原有规则继续。'],
    ['切换语言', '提供英文、简体中文和韩文。在同一浏览器中切换这三种语言会保留当前人生。旧版其他语言及旧游戏页面已下线。']
   ]},
   privacy: { title: '清楚说明隐私', sections: [
    ['哪些信息留在设备上', '游戏将情境代码、版本号、选择的天赋、初始点数和选项序号保存到浏览器本地存储，键名为 1in8b-original-choices-v1。已完成人生的收藏和可选继承天赋保存在 1in8b-restart-profile-v1。不要求姓名、邮箱、生日、位置或账号。你可以通过浏览器的网站数据设置删除存档。'],
    ['托管与网络请求', 'Cloudflare 托管本站，并接收 IP 地址、请求网址、浏览器信息等常规请求元数据，以提供和保护服务。托管日志可能由 Cloudflare 处理。本版本不加载广告、统计脚本、远程字体或第三方游戏脚本。'],
    ['分享与下载', '可选的分享链接包含情境代码，新版还包含规则版本号。你的决定保留在当前浏览器。下载故事会在设备上生成文本文件。只有点击复制链接按钮时，才会请求剪贴板写入。'],
    ['联系与外部链接', '支持入口打开 GitHub，并适用其隐私条款。公开问题对其他人可见。如有疑问或需要私下联系渠道，可通过问题追踪入口联系 git-sanbu；请勿公开发布敏感详情。']
   ]},
   terms: { title: '游戏使用条款', sections: [
    ['服务范围', '这些条款适用于托管于 1in8b.run、由 git-sanbu 维护的独立人生选择游戏。本版本免费游玩，不提供购买、付费点数、账号或云端存档。'],
    ['虚构内容与可用性', '情境和分数仅用于虚构娱乐，不是人口研究结果、预测、医疗建议或理财建议。服务按现状提供，不保证不间断运行或浏览器存档永久保留。本条款不排除适用法律不允许排除的权利。'],
    ['合理使用', '你可以个人游玩并分享情境链接。不得攻击服务、尝试未经授权的访问，或利用本站冒充其他个人或运营者。维护者可能更新或下线功能。'],
    ['内容问题', '如需报告错误、提出问题或说明版权疑虑，可通过支持入口联系 git-sanbu。请提供受影响的网址并描述问题。请勿在公开问题中发布私人地址、电话或保密资料。']
   ]}
  }
 },
 ko: {
  locale: 'ko', title: '1 in 8 Billion — 삶의 선택 게임', description: '새롭게 만든 가상의 삶의 선택 게임입니다. 열두 장을 지나며 나에게 중요한 것을 선택하고, 지나온 이야기를 돌아보세요. 가입 없이 무료로 즐길 수 있습니다.',
  heading: '삶은 작은 갈림길로 이루어집니다.', intro: '머물 곳을 찾고, 사람을 만나고, 소중한 무언가를 만듭니다. 평범하면서도 특별한 삶에서 다른 길을 걸어 보세요.',
  begin: '새로운 삶 시작하기', resume: '이 삶 이어 하기', newLife: '다른 삶 시작하기', sample: '한순간, 세 갈래의 길.', sampleNote: '첫 번째 장 미리 보기', sampleTitle: '내 손에 들어온 첫 열쇠', sampleBody: '여행 가방 하나, 빈방 하나. 월세를 내고 돈이 조금 남았습니다. 어떤 시작을 만들까요?', sampleChoices: ['무언가를 만들 작은 공간', '이웃과 함께하는 저녁', '조금 더 여유로운 저축'],
  guideTitle: '완벽한 길은 없습니다.', guide: '18세부터 78세까지 열두 장에서 하나씩 선택하세요. 중요하게 여기는 것이 어떻게 달라지는지 지켜보고, 선택이 남긴 이야기를 읽어 보세요.',
  guideDetails: ['열두 번의 작은 전환점', '몇 분 동안 나만의 속도로', '진행 상황은 이 브라우저에 저장'], fiction: '모든 상황은 허구입니다. 점수는 게임 규칙이며 인구 통계, 재정 조언, 미래 예측이 아닙니다.',
  stats: ['몸과 마음', '유대', '배움과 창작', '여유 자원'], statNotes: ['쉬고 나를 돌볼 여유', '다른 사람과 나누는 시간과 관심', '배운 것과 만들어 낸 것', '내일을 위한 가상의 여유'],
  chapter: '장', age: '나이', choose: '이번에는 무엇을 위한 자리를 만들까요?', impacts: '게임 효과', points: '점', journey: '지나온 길', emptyJourney: '하나의 이야기가 기다리고 있습니다.', next: '다음 장', finish: '이 삶 돌아보기', chosen: '선택 하나가 이야기의 한 장이 됩니다.', choiceNote: '몇 년이 지나고, 소중히 여긴 것들이 흔적을 남깁니다.', saved: '이 브라우저에 저장됨', saveFailed: '이 브라우저에서는 저장할 수 없습니다. 계속 플레이할 수 있지만 페이지를 떠나면 진행 상황이 사라질 수 있습니다.',
  summaryTitle: '나만의 방식으로 살아온 삶.', summaryIntro: '78세가 되었습니다. 열두 번의 선택이 하나의 가능한 이야기를 만들었습니다. 다른 선택은 또 다른 이야기를 열겠지요.',
  endings: ['쉬어 갈 여유를 꾸준히 만들었습니다.', '사람들을 위한 자리를 꾸준히 만들었습니다.', '배움과 창작을 위한 자리를 꾸준히 만들었습니다.', '내일을 위한 여유를 꾸준히 만들었습니다.'], endingNote: '가장 높은 점수는 선택의 경향을 보여 줄 뿐, 삶의 가치를 평가하지 않습니다.', journal: '나의 열두 전환점', export: '이야기 내려받기', share: '상황 링크 복사하기', shared: '상황 링크를 복사했습니다. 같은 상황이 열리지만 내 선택은 공유되지 않습니다.', shareFallback: '아래 상황 링크를 복사하세요:', sharingNote: '상황 링크는 만나는 사건만 공유하며, 선택이나 저장된 진행 상황은 공유하지 않습니다.',
  restartTitle: '다시 시작할까요?', restartBody: '이 브라우저에 저장된 삶을 새로 덮어씁니다. 이야기를 보관하려면 먼저 내려받으세요.', cancel: '이 삶 유지하기', confirm: '새로운 삶 시작하기', back: '게임으로 돌아가기',
  nav: { about: '소개', help: '게임 방법', privacy: '개인정보', terms: '이용약관' }, language: '언어', contact: '관리자에게 문의', updated: '2026년 10월 28일 업데이트', edition: '새로운 선택 편', footer: 'git-sanbu가 관리하는 독립 게임입니다.', skip: '본문으로 건너뛰기', notFound: '더 이상 제공되지 않는 페이지입니다.',
  pages: {
   about: { title: '선택으로 만들어 가는 작은 삶의 게임', sections: [
    ['이 게임이 살펴보는 것', '1 in 8 Billion은 git-sanbu가 관리하는 독립 브라우저 게임입니다. 이 버전은 열두 개의 가상 장면으로 일상의 선택을 살펴봅니다. 새로 쓴 상황, 새 게임 엔진, 새로운 시각 디자인을 사용합니다.'],
    ['게임 세계의 규칙', '18세에 네 가지 게임 점수로 시작합니다. 재능 세 가지를 고르고 시작 점수 20점을 배분합니다. 열두 번의 선택마다 5년이 흐르고 그 사이에 조건에 따른 사건 네 개가 펼쳐집니다. 상황 코드와 시작 설정, 이전 선택이 이야기를 바꿉니다. 실제 인물을 추첨하거나 출생 국가를 배정하거나 누군가의 삶의 확률을 추산하지 않습니다.'],
    ['사이트 관리자', '1in8b.run의 관리자는 git-sanbu입니다. 이 사이트는 독립적으로 운영되며 1in8b.life에서 운영하거나 그곳과 제휴하지 않습니다. 지원 요청, 콘텐츠 문의, 저작권 통지는 관리자의 GitHub 이슈 링크를 이용하세요. 공개 이슈에 개인 정보를 적지 마세요.']
   ]},
   help: { title: '한 번에 하나씩 선택하세요', sections: [
    ['시작과 선택', '“새로운 삶 만들기”를 누르고 여덟 재능 중 함께 쓸 수 있는 세 개를 고른 뒤 20점을 항목별 0~10점으로 배분하세요. 무료로 두 번 다시 뽑을 수 있습니다. 각 상황에서 세 가지 중 하나를 고르세요. 잠긴 선택에는 필요한 점수가 표시됩니다. 결정 뒤 사건 네 개가 펼쳐지고 관련 재능은 장마다 한 번까지 발동합니다. 각 선택 아래의 효과는 가상의 게임 점수입니다. 점수 범위는 0에서 100이며 경계를 넘는 변화는 제한됩니다. 선택한 다음에는 다음 장으로 넘어가세요.'],
    ['나중에 이어 하기', '상황 코드와 선택은 현재 기기와 브라우저의 로컬 저장소에 자동 저장됩니다. 계정이나 클라우드 동기화는 없습니다. 비공개 탐색, 저장 차단, 사이트 데이터 삭제로 진행 상황이 사라질 수 있습니다. 저장 실패 시 안내가 표시됩니다.'],
    ['마무리, 공유, 다시 시작', '열두 번 선택한 뒤 기록을 읽거나 텍스트 파일로 내려받을 수 있습니다. 상황 링크는 시작 세계와 규칙을 공유하며 다른 플레이어의 설정과 선택에 따라 이후 사건이 달라질 수 있습니다. 새 버전의 삶을 마치면 업적, 발견한 사건, 사용한 재능이 수집됩니다. 재능 하나가 다음 뽑기에 반드시 나오도록 지정할 수 있으며 세 자리 중 하나를 사용합니다. 확인 후 새 삶을 시작하면 현재 저장 내용을 덮어씁니다. 이전 선택 버전의 저장은 원래 규칙으로 이어집니다.'],
    ['언어 바꾸기', '영어, 중국어 간체, 한국어를 지원합니다. 같은 브라우저에서 이 세 언어를 바꾸어도 현재 삶은 유지됩니다. 예전의 다른 언어 버전과 게임 페이지는 종료되었습니다.']
   ]},
   privacy: { title: '개인정보를 알기 쉽게', sections: [
    ['기기에 남는 정보', '상황 코드, 버전 번호, 고른 재능, 시작 점수, 선택 번호를 브라우저 로컬 저장소의 1in8b-original-choices-v1 키에 저장합니다. 마친 삶의 수집 기록과 선택한 계승 재능은 1in8b-restart-profile-v1에 저장합니다. 이름, 이메일, 생일, 위치, 계정을 요구하지 않습니다. 브라우저의 사이트 데이터 설정에서 저장 내용을 지울 수 있습니다.'],
    ['호스팅과 네트워크 요청', 'Cloudflare가 사이트를 호스팅하며 서비스 제공과 보호를 위해 IP 주소, 요청 URL, 브라우저 정보 등 일반적인 요청 메타데이터를 받습니다. Cloudflare가 호스팅 로그를 처리할 수 있습니다. 이 버전은 광고, 분석 스크립트, 원격 글꼴, 외부 게임 스크립트를 불러오지 않습니다.'],
    ['공유와 내려받기', '공유 URL에는 상황 코드와 새 버전의 경우 규칙 버전 번호가 포함됩니다. 선택한 내용은 이 브라우저에 남습니다. 이야기 내려받기는 기기에 텍스트 파일을 만듭니다. 링크 복사 버튼을 누를 때만 클립보드 쓰기를 요청합니다.'],
    ['문의와 외부 링크', '지원 링크는 GitHub로 연결되며 GitHub의 개인정보 정책이 적용됩니다. 공개 이슈는 다른 사람도 볼 수 있습니다. 질문이나 비공개 연락 방법은 이슈 링크를 통해 git-sanbu에게 문의하되 민감한 내용을 공개하지 마세요.']
   ]},
   terms: { title: '게임 이용약관', sections: [
    ['서비스 범위', '이 약관은 1in8b.run에서 제공하고 git-sanbu가 관리하는 독립적인 삶의 선택 게임에 적용됩니다. 이 버전은 무료이며 구매, 유료 포인트, 계정, 클라우드 저장을 제공하지 않습니다.'],
    ['허구와 이용 가능성', '상황과 점수는 허구의 오락용 콘텐츠입니다. 인구 연구 결과, 예측, 의료 조언, 재정 조언이 아닙니다. 서비스는 제공 가능한 상태로 운영되며 중단 없는 이용이나 브라우저 저장의 영구 보존을 보장하지 않습니다. 관련 법률상 배제할 수 없는 권리를 제한하지 않습니다.'],
    ['올바른 이용', '개인적으로 플레이하고 상황 링크를 공유할 수 있습니다. 서비스 공격, 무단 접근, 다른 개인이나 운영자를 사칭하는 행위는 금지됩니다. 관리자는 기능을 수정하거나 종료할 수 있습니다.'],
    ['콘텐츠 관련 문의', '오류, 질문, 저작권 관련 우려는 지원 링크를 통해 git-sanbu에게 알려 주세요. 해당 URL과 문제를 설명하되 공개 이슈에 개인 주소, 전화번호, 기밀 자료를 올리지 마세요.']
   ]}
  }
 }
};

for (const lang of Object.keys(copy)) Object.assign(copy[lang], restartCopy[lang]);
