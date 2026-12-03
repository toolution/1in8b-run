// Original fictional scenarios authored for the October 28, 2026 rebuild.
// Score order: wellbeing, connection, craft, reserves. Scores are game mechanics.
const t = (en, zh, ko) => ({ en, 'zh-hans': zh, ko });
const option = (text, delta) => ({ text, delta: delta.map(value => Math.round(value * 0.6)) });
const event = (id, stage, title, body, options) => ({ id, stage, title, body, options });
export const events = [
  event('first-key', 0,
    t('A key of your own', '第一把属于自己的钥匙', '내 손에 들어온 첫 열쇠'),
    t('You have one suitcase and a room that still echoes. There is a little money left after rent. What will make this place feel like a beginning?', '你拖着行李住进一个空荡荡的房间。交完房租还剩一点钱，你想怎样开启这段生活？', '여행 가방 하나를 들고 빈방에 도착했습니다. 월세를 내고 돈이 조금 남았네요. 어떤 시작을 만들까요?'), [
      option(t('Turn a corner into a tiny workshop', '把角落布置成小小工作台', '방 한쪽에 작은 작업대 놓기'), [-3, 0, 15, -9]),
      option(t('Invite the neighbors for a simple dinner', '请邻居一起吃顿家常饭', '이웃을 초대해 저녁 함께 먹기'), [6, 14, 0, -8]),
      option(t('Keep a cushion and explore on foot', '留些余钱，步行认识这座城市', '여윳돈을 남기고 동네 걸어 보기'), [8, 2, 2, 10])
    ]),
  event('blank-saturday', 0,
    t('A Saturday with no plan', '没有安排的星期六', '아무 계획 없는 토요일'),
    t('For the first time, nobody has planned your weekend. A library, a community garden, and an extra shift are all within walking distance.', '第一次，周末完全由你安排。步行可到的地方有图书馆、社区菜园，还有一份临时工作。', '처음으로 주말을 온전히 내 마음대로 보낼 수 있습니다. 도서관, 공동 텃밭, 추가 근무지 모두 걸어서 갈 수 있는 곳에 있네요.'), [
      option(t('Get lost in the library', '在图书馆待上一整天', '도서관에서 하루 보내기'), [5, 0, 13, -2]),
      option(t('Help plant something with strangers', '和陌生人一起种点东西', '처음 만난 사람들과 씨앗 심기'), [8, 12, 3, -4]),
      option(t('Take the shift and save the pay', '接下临时工作，把报酬存起来', '추가 근무하고 번 돈 모으기'), [-5, 0, 4, 15])
    ]),
  event('evening-class', 1,
    t('The last seat in the class', '夜校的最后一个名额', '저녁 수업의 마지막 자리'),
    t('A course you have wanted to try opens up. It meets on the same night as your friends. Your calendar can hold only one commitment.', '你一直想学的课程有了名额，却恰好与朋友们的固定聚会撞期。日程里只能容纳一个安排。', '배우고 싶던 강좌에 자리가 났습니다. 그런데 친구들과 만나는 저녁과 겹치네요. 하나만 고를 수 있습니다.'), [
      option(t('Take the course', '报名学习', '수업 신청하기'), [-4, -5, 18, -8]),
      option(t('Keep the evening for your friends', '把这个晚上留给朋友', '친구들과의 약속 지키기'), [5, 14, 0, -4]),
      option(t('Learn at home at your own pace', '在家按自己的节奏自学', '집에서 내 속도로 공부하기'), [7, -2, 9, 3])
    ]),
  event('cross-town', 1,
    t('Across town', '城市的另一边', '도시 반대편에서'),
    t('An interesting job comes with a longer commute. A smaller team nearby offers less pay and more free evenings.', '一份有趣的工作需要长时间通勤。附近的小团队薪水低一些，但能让你拥有更多空闲的晚上。', '흥미로운 일자리의 출퇴근 시간이 깁니다. 가까운 작은 팀은 급여가 적지만 저녁 시간을 더 쓸 수 있습니다.'), [
      option(t('Try the bigger challenge', '接受新的挑战', '더 큰 도전 해 보기'), [-9, -3, 14, 13]),
      option(t('Choose the shorter journey home', '选择离家近的工作', '집 가까운 일자리 고르기'), [12, 5, 5, -3]),
      option(t('Keep looking and take short projects', '继续寻找，先接一些短期项目', '단기 일을 하며 더 찾아보기'), [3, 3, 12, -8])
    ]),
  event('two-envelopes', 2,
    t('Two envelopes on the table', '桌上的两封信', '식탁 위의 편지 두 통'),
    t('One is an offer for more responsibility. The other is a note from an old friend asking you to visit. Both need an answer this week.', '一封邀请你承担更多工作责任，另一封来自久未相见的朋友，邀请你去做客。两件事都需要这周答复。', '한 통은 더 큰 업무를 맡아 달라는 제안입니다. 다른 한 통은 오랜 친구의 초대장이네요. 이번 주 안에 답해야 합니다.'), [
      option(t('Step into the new role', '接下新的职责', '새 역할 맡기'), [-7, -4, 13, 14]),
      option(t('Book the visit', '安排去见朋友', '친구를 만나러 가기'), [10, 15, 0, -10]),
      option(t('Ask for a smaller role and a shorter visit', '协商减少职责，也缩短拜访时间', '업무와 방문 규모 모두 줄이기'), [3, 6, 6, 1])
    ]),
  event('repair-table', 3,
    t('The table with a wobble', '那张摇晃的旧桌子', '흔들리는 식탁'),
    t('Your table is wearing out. A repair café could help, a beautiful replacement is on sale, and the old table still works with a folded card under one leg.', '旧桌子有些不稳。社区维修活动可以帮忙，一张漂亮的新桌子正在打折，而桌脚垫张纸板也还能继续用。', '식탁이 낡았습니다. 수리 모임에서 도움을 받을 수도 있고, 새 식탁을 할인받아 살 수도 있죠. 다리 밑에 종이를 괴면 아직 쓸 만합니다.'), [
      option(t('Learn to fix it at the repair café', '去维修活动学着修好它', '수리 모임에서 고치는 법 배우기'), [3, 9, 13, -4]),
      option(t('Buy something you will enjoy for years', '买一张能喜欢很久的新桌子', '오래 좋아할 새 식탁 사기'), [12, 0, 0, -15]),
      option(t('Keep it and add to your savings', '继续用，把钱存下来', '그대로 쓰고 돈 모으기'), [-2, 0, 1, 14])
    ]),
  event('small-launch', 3,
    t('Something of your own', '一件属于自己的小事', '나만의 작은 일'),
    t('People keep asking for the things you make. You could open a weekend stall, share your skills for free, or let the hobby stay a hobby.', '不断有人来询问你做的小物件。你可以试着周末摆摊，也可以免费教别人，或者让爱好继续只是爱好。', '만든 물건을 찾는 사람이 늘었습니다. 주말 가게를 열거나, 만드는 법을 나누거나, 취미로만 즐길 수 있습니다.'), [
      option(t('Try a weekend stall', '试着开个周末小摊', '주말 가게 열어 보기'), [-6, 5, 14, 6]),
      option(t('Teach a small community workshop', '办一场小小的社区工作坊', '동네에서 작은 수업 열기'), [6, 14, 8, -5]),
      option(t('Protect the joy of making', '保留动手创作的纯粹快乐', '만드는 즐거움 지키기'), [15, 0, 5, -2])
    ]),
  event('care-calendar', 4,
    t('A calendar that needs room', '需要腾出空白的日历', '빈칸이 필요한 달력'),
    t('Someone close to you needs help for a while. Your own schedule is already full. What kind of support can you sustain?', '一位亲近的人暂时需要照顾，而你的日程已经很满。什么样的支持方式能让你持续下去？', '가까운 사람이 당분간 도움을 필요로 합니다. 내 일정도 이미 꽉 차 있네요. 꾸준히 이어 갈 수 있는 방법을 찾아봅니다.'), [
      option(t('Make regular time to be there', '固定留出时间陪伴', '정기적으로 함께할 시간 내기'), [-7, 18, 2, -5]),
      option(t('Organize a circle of people to help', '协调大家轮流帮忙', '여럿이 돌아가며 도울 모임 만들기'), [4, 12, 9, -3]),
      option(t('Contribute to practical support', '出资安排实际帮助', '실질적인 도움에 비용 보태기'), [7, 8, 0, -15])
    ]),
  event('tired-morning', 5,
    t('A slower morning', '一个想慢下来的早晨', '천천히 시작하고 싶은 아침'),
    t('You have been saying “after this busy week” for months. On a quiet morning, you notice how tired you feel.', '几个月来，你总在说“忙完这周就好了”。一个安静的早晨，你终于注意到自己有多疲惫。', '몇 달 동안 “이번 주만 지나면”이라고 말해 왔습니다. 조용한 아침, 그동안 쌓인 피로가 느껴집니다.'), [
      option(t('Reduce your hours for a season', '暂时减少工作时间', '한동안 일하는 시간 줄이기'), [19, 5, -3, -13]),
      option(t('Build a daily walking habit', '每天留出散步时间', '매일 걷는 시간 만들기'), [12, 3, 0, -2]),
      option(t('Rework the routine with your team', '和团队一起调整工作节奏', '동료들과 일하는 방식 바꾸기'), [8, 8, 9, -5])
    ]),
  event('open-mic', 5,
    t('Your name on the list', '名单上出现了你的名字', '명단에 적힌 내 이름'),
    t('A friend has saved you a spot at a small storytelling night. You have a story, but you have never told it to a room full of people.', '朋友在一场小型故事之夜为你留了位置。你有一个想讲的故事，却从未在一屋子人面前讲过。', '친구가 작은 이야기 모임의 발표 자리를 남겨 두었습니다. 나누고 싶은 이야기는 있지만 사람들 앞에서 말해 본 적은 없습니다.'), [
      option(t('Tell the story, shaky voice and all', '带着颤抖的声音也去讲', '떨리는 목소리로라도 이야기하기'), [5, 11, 13, -3]),
      option(t('Go along and be a good listener', '去现场，认真聆听别人的故事', '가서 다른 사람 이야기 듣기'), [9, 10, 2, -2]),
      option(t('Write it down in a private notebook', '先把故事写进自己的笔记本', '혼자 쓰는 공책에 적어 보기'), [10, -2, 9, 0])
    ]),
  event('spare-room', 6,
    t('The room by the window', '窗边空出来的房间', '창가의 빈방'),
    t('A little space opens up at home. It could become a place for guests, a quiet studio, or simply a smaller home with fewer bills.', '家里多出一点空间。它可以用来接待朋友，可以变成安静的创作室，也可以通过搬到小房子来减少开销。', '집에 공간이 조금 생겼습니다. 손님방이나 조용한 작업실로 쓸 수 있죠. 더 작은 집으로 옮겨 지출을 줄일 수도 있습니다.'), [
      option(t('Make room for people to stay', '布置成欢迎朋友留宿的房间', '사람들이 머물 방 만들기'), [5, 16, 0, -10]),
      option(t('Set up the studio you imagined', '布置一直想要的创作室', '꿈꾸던 작업실 꾸미기'), [9, -2, 15, -12]),
      option(t('Move somewhere smaller', '搬到更小的住处', '더 작은 집으로 옮기기'), [5, -3, 0, 18])
    ]),
  event('new-apprentice', 7,
    t('The beginner beside you', '坐在身旁的初学者', '옆자리의 초보자'),
    t('A newcomer asks how you make difficult work look easy. You remember the person who once answered your own questions.', '新来的人问你，为什么能把困难的事情做得如此轻松。你想起曾耐心回答自己问题的那个人。', '새로 온 사람이 어려운 일을 어떻게 그렇게 잘하는지 묻습니다. 내 질문에 답해 주던 사람이 떠오르네요.'), [
      option(t('Become a regular mentor', '定期带一带这位新人', '꾸준히 멘토가 되어 주기'), [-3, 16, 10, -4]),
      option(t('Write a guide others can use too', '写一份大家都能用的指南', '누구나 볼 수 있는 안내서 쓰기'), [3, 5, 17, -4]),
      option(t('Offer an introduction and keep your time', '介绍合适的人，同时保留自己的时间', '도울 사람을 소개하고 내 시간 지키기'), [12, 6, 0, 3])
    ]),
  event('unexpected-repair', 7,
    t('The rain finds a way in', '雨水找到了缝隙', '빗물이 들어온 날'),
    t('A leak interrupts your careful plans. You can hire help, learn the repair with a neighbor, or simplify the room and do only what is necessary.', '漏雨打乱了原本的计划。你可以请人处理，跟邻居学习修补，或者简化房间，只做必要的维修。', '물이 새면서 계획이 틀어졌습니다. 전문가에게 맡기거나, 이웃과 수리를 배우거나, 방을 정리하고 꼭 필요한 부분만 고칠 수 있습니다.'), [
      option(t('Pay for a complete repair', '请人完整修好', '전문가에게 제대로 수리 맡기기'), [12, 0, 0, -18]),
      option(t('Learn alongside your neighbor', '和邻居一起学习修补', '이웃과 함께 수리 배우기'), [-4, 12, 15, -7]),
      option(t('Keep the solution simple', '用简单的方式解决', '간단한 해결책 고르기'), [3, 0, 4, 5])
    ]),
  event('different-pace', 8,
    t('A different kind of ambition', '另一种上进', '새로운 모양의 의욕'),
    t('The goal that once pulled you forward no longer fits quite right. A new project, a familiar community, and an unhurried routine each call to you.', '曾经推动你向前的目标，如今似乎不太合身了。新项目、熟悉的社区和从容的日常，都向你发出邀请。', '나를 이끌던 목표가 이제는 조금 맞지 않습니다. 새 프로젝트, 익숙한 공동체, 느긋한 일상이 저마다 마음을 끕니다.'), [
      option(t('Start again as a beginner', '重新当一次初学者', '다시 초보자로 시작하기'), [5, 2, 18, -11]),
      option(t('Help a local group grow', '帮助社区小组成长', '동네 모임 성장 돕기'), [7, 17, 4, -6]),
      option(t('Make your days less crowded', '给日常留出更多空白', '하루에 빈자리 더 만들기'), [18, 3, -2, 3])
    ]),
  event('long-table', 9,
    t('A longer table', '把餐桌拉长一点', '더 길게 차린 식탁'),
    t('A milestone is coming up. You could gather people from different parts of your life, take a quiet trip, or mark it by making something lasting.', '一个值得纪念的日子快到了。你可以邀请生命里不同阶段的朋友，安静地旅行，或者做件能留下来的东西。', '기념할 만한 날이 다가옵니다. 삶의 여러 시절에 만난 사람들을 모으거나, 조용히 여행하거나, 오래 남을 무언가를 만들 수 있습니다.'), [
      option(t('Bring everyone together for a meal', '让大家围坐一桌吃顿饭', '다 같이 모여 식사하기'), [8, 18, 0, -13]),
      option(t('Take the quiet trip', '去一趟安静的旅行', '조용한 여행 떠나기'), [18, 2, 3, -15]),
      option(t('Make a collection of stories and photos', '整理一册故事与照片', '이야기와 사진 모아 책 만들기'), [7, 9, 13, -5])
    ]),
  event('next-hands', 10,
    t('Into another pair of hands', '交到另一双手中', '다른 사람의 손으로'),
    t('The things you have learned have outgrown one notebook. Someone asks what you would like to pass on.', '这些年积累的经验，一本笔记已经装不下。有人问你，最想把什么传递下去。', '그동안 배운 것들이 공책 한 권에 다 담기지 않습니다. 누군가 무엇을 전하고 싶은지 묻습니다.'), [
      option(t('Teach a small group in person', '面对面教一小群人', '작은 모임에서 직접 가르치기'), [-2, 17, 9, -4]),
      option(t('Finish the project you kept postponing', '完成一直搁置的作品', '미루던 작품 완성하기'), [7, -2, 19, -6]),
      option(t('Spend ordinary afternoons with loved ones', '与亲近的人共度平凡的下午', '소중한 사람들과 평범한 오후 보내기'), [15, 14, 0, -4])
    ]),
  event('enough-day', 11,
    t('An ordinary, beautiful day', '平凡而美好的一天', '평범하고 아름다운 하루'),
    t('The morning is yours. There is no final exam, no perfect score to reach. What do you want a little more of in this chapter?', '这个早晨属于你。没有最终考试，也没有必须达到的满分。在这一章里，你还想多拥有一点什么？', '아침이 온전히 내 것입니다. 마지막 시험도, 도달해야 할 만점도 없네요. 이번 장에서는 무엇을 조금 더 누리고 싶나요?'), [
      option(t('Time outside, with nowhere to rush', '走到户外，不急着赶往哪里', '서두를 곳 없이 밖에서 시간 보내기'), [19, 3, 0, -3]),
      option(t('A door open to familiar faces', '打开门，迎接熟悉的面孔', '문을 열고 반가운 얼굴 맞이하기'), [9, 19, 0, -5]),
      option(t('One more thing made with care', '再用心完成一件小作品', '정성을 담아 무언가 하나 더 만들기'), [10, 4, 18, -5])
    ])
];
