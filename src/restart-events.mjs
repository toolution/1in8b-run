import { t } from './restart-data.mjs';
const o = (text,delta,rule={}) => ({text,delta,...rule});
const e = (id,stage,title,body,options,rule={}) => ({id,stage,title,body,options,weight:2,...rule});
export const restartEvents = [
 e('paid-apprenticeship',0,t('The offer with ink on your hands','手上沾着墨迹的邀请','손에 잉크가 묻는 제안'),t('A local studio offers paid training. The work is practical, the hours are early, and there is room to grow without choosing a lifelong career today.','一家本地工作室提供带报酬的培训。工作很实际，上班有点早，不必今天就决定一生的职业。','동네 작업실에서 유급 교육을 제안했습니다. 실무 중심이고 출근은 이르지만 평생 직업을 지금 정할 필요는 없습니다.'),[
 o(t('Take the placement and learn on the job','接下机会，边做边学','현장에서 배우며 일하기'),[-3,1,9,4]),
 o(t('Try a short course before committing','先上短期课程，再做决定','짧은 과정부터 들어 보기'),[2,0,6,-4]),
 o(t('Keep a flexible job and evenings of your own','保留弹性工作与自由的晚上','유연한 일과 나만의 저녁 지키기'),[6,3,1,2])]),
 e('shared-housing',1,t('A home with a shared noticeboard','共用布告栏的家','게시판을 함께 쓰는 집'),t('Some people you trust are forming a shared household. Lower costs would come with meetings about cleaning, noise, and whose plant is blocking the window.','几位信任的人计划一起住。开销会少些，但也得开会讨论清洁、噪音，以及谁的绿植挡住了窗。','믿는 사람들이 함께 살 집을 꾸리려 합니다. 비용은 줄지만 청소, 소음, 창문을 가리는 화분에 관해 회의해야 합니다.'),[
 o(t('Join and help agree on the ground rules','加入，一起把共同规则说清楚','함께 살며 기본 약속 정하기'),[2,8,1,4]),
 o(t('Stay nearby and share occasional meals','住在附近，偶尔一起吃饭','가까이 살며 가끔 식사 나누기'),[4,5,0,-2]),
 o(t('Choose a small place with more solitude','选择小一点、独处多一点的住处','작아도 혼자 쉴 수 있는 집 고르기'),[7,-3,0,1])],{min:[0,45,0,0]}),
 e('remote-team',2,t('A team across time zones','跨时区的团队','시간대를 넘는 팀'),t('A remote project connects people in several places. The work interests you, but a meeting at midnight is still a meeting at midnight.','远程项目把不同地方的人聚在一起。工作有趣，但午夜会议终究还是午夜会议。','여러 지역의 사람들과 원격 프로젝트를 할 기회입니다. 흥미롭지만 자정 회의는 역시 자정 회의입니다.'),[
 o(t('Join, with clear working-hour boundaries','加入，但明确工作时间边界','근무 시간의 경계를 정하고 합류하기'),[-2,3,8,5]),
 o(t('Offer a smaller role with asynchronous updates','协商小一点的角色，使用异步沟通','비동기 소통으로 작은 역할 맡기'),[5,2,5,2]),
 o(t('Choose local collaboration instead','转向本地协作','지역에서 함께 일하기'),[4,7,2,-1])],{min:[0,0,45,0]}),
 e('community-kitchen',3,t('Too many courgettes','吃不完的西葫芦','호박이 너무 많아서'),t('A community garden has grown far more vegetables than anyone planned. A shared kitchen needs people who can organize, cook, or simply wash up.','社区菜园的蔬菜大丰收。共享厨房需要人组织、做饭，或者只是帮忙洗碗。','공동 텃밭의 수확이 예상보다 많습니다. 나눔 부엌에는 기획, 요리, 설거지를 도울 사람이 필요합니다.'),[
 o(t('Organize a regular shared meal','组织固定的共享餐会','정기적으로 함께 먹는 자리 만들기'),[-2,10,3,-4]),
 o(t('Build an easy sign-up and recipe system','做一套简单的报名与菜谱工具','간단한 신청·요리법 도구 만들기'),[0,5,9,-2]),
 o(t('Help occasionally and protect your downtime','偶尔帮忙，留好自己的休息时间','가끔 돕고 쉬는 시간 지키기'),[7,4,0,-1])]),
 e('distance-friendship',4,t('An invitation with a long journey','一份需要远行的邀请','멀리서 온 초대'),t('An old friend invites you to a reunion far away. Travel takes time and resources. You could go, suggest a smaller meeting, or plan something thoughtful from home.','老朋友邀请你去远方相聚。旅途需要时间与储备。可以赴约、改成小聚，也可以在家用心安排一次联系。','오랜 친구가 먼 곳의 모임에 초대했습니다. 여행에는 시간과 여유가 필요합니다. 직접 가거나, 작게 만나거나, 집에서 정성껏 함께할 수 있습니다.'),[
 o(t('Make the journey','安排这趟旅程','직접 찾아가기'),[6,9,2,-10],{min:[0,0,0,35]}),
 o(t('Arrange a shorter visit halfway','约在中途，安排短一点的相聚','중간 지점에서 짧게 만나기'),[4,7,0,-4]),
 o(t('Create an evening of stories online','在线上安排一晚故事与聊天','온라인에서 이야기 나누는 저녁 만들기'),[3,6,4,-1])]),
 e('tools-library',5,t('One drill, many doorways','一把电钻，许多扇门','드릴 하나와 여러 집'),t('Your shelf has tools that spend most of their time doing nothing. Neighbors suggest a tool library, and suddenly your labels matter more than your tools.','架子上的工具多数时候都闲着。邻居提议建一个工具共享点，突然，标签比工具还重要了。','선반의 공구들은 대부분 쉬고 있습니다. 이웃이 공구 도서관을 제안하자 공구보다 이름표가 더 중요해졌습니다.'),[
 o(t('Help run the tool library','参与管理工具共享点','공구 도서관 운영 돕기'),[-2,9,6,-3]),
 o(t('Teach repair sessions once a month','每月教一次修理课','한 달에 한 번 수리 수업 열기'),[1,7,9,-3]),
 o(t('Lend a few things with a simple agreement','约定清楚，借出几样工具','간단한 약속으로 공구 몇 개 빌려주기'),[5,5,2,1])],{min:[0,0,50,0]}),
 e('care-cooperative',6,t('A rota nobody can carry alone','不能由一个人扛起的值日表','혼자 맡을 수 없는 당번표'),t('People in your circle have different caring responsibilities. Together you could share errands and check-ins, but it needs a plan that includes time off.','圈子里的人各有照顾责任。大家可以分担跑腿与探望，但计划里也得包括休息。','곁의 사람들마다 돌봄 책임이 있습니다. 심부름과 안부 확인을 나눌 수 있지만 쉬는 시간도 계획에 넣어야 합니다.'),[
 o(t('Coordinate a shared support rota','协调轮流支持的安排','서로 돕는 당번표 조율하기'),[-3,11,4,-2]),
 o(t('Offer one reliable task every week','每周固定承担一件事','매주 확실히 할 수 있는 일 하나 맡기'),[3,7,0,-2]),
 o(t('Help find practical support and keep boundaries','帮忙寻找实际支持，也保留边界','실질적 지원을 찾고 경계 지키기'),[6,4,2,-4])],{min:[0,55,0,0]}),
 e('second-career',7,t('A beginner with useful experience','带着经验重新当初学者','경험 있는 초보자'),t('A new field interests you. Your old skills will not do everything, but they might be a better starting point than you think.','一个新领域吸引了你。旧技能不能包办一切，却可能是比想象中更好的起点。','새 분야에 관심이 생겼습니다. 익숙한 기술이 전부 해결해 주진 않지만 생각보다 좋은 출발점일 수 있습니다.'),[
 o(t('Retrain while reducing your hours','减少工时，重新学习','일하는 시간을 줄이고 다시 배우기'),[2,0,11,-8]),
 o(t('Try a small project alongside your work','在现有工作之外试个小项目','현재 일과 함께 작은 프로젝트 해 보기'),[-3,2,8,1]),
 o(t('Mentor someone entering your current field','指导一个刚进入现有领域的人','현재 분야의 새내기에게 도움 주기'),[5,9,4,-1])],{min:[0,0,50,0]}),
 e('accessible-space',8,t('A place more people can use','让更多人能使用的地方','더 많은 사람이 쓰는 공간'),t('A local meeting space is awkward for some visitors to use. A practical improvement could make everyday gatherings more welcoming.','本地活动空间对一些来访者不太方便。一个务实的改进，就可能让日常聚会更容易参与。','동네 모임 공간이 어떤 방문객에게는 불편합니다. 실용적인 개선 하나로 더 많은 사람이 편히 함께할 수 있습니다.'),[
 o(t('Work with users to design a better layout','与使用者一起改进布局','이용자들과 더 나은 배치 설계하기'),[-1,7,9,-3]),
 o(t('Organize people and share the work','协调人手，共同分担','사람을 모아 일 나누기'),[1,10,3,-2]),
 o(t('Support one manageable improvement','支持一项能承担的小改进','감당할 수 있는 개선 하나 돕기'),[5,5,1,-3])]),
 e('time-budget',9,t('A budget measured in afternoons','用下午来计算的预算','오후로 세는 예산'),t('You have built some breathing room. The question is no longer only what to save, but which afternoons you want to keep free.','你已经积攒了一点余量。问题不再只是存下多少，也包括想把哪些下午留给自己。','조금 여유가 생겼습니다. 이제 얼마나 모을지뿐 아니라 어떤 오후를 비워 둘지도 생각합니다.'),[
 o(t('Trade some income for free time','用一部分收入换取空闲','수입 일부를 자유 시간과 바꾸기'),[10,3,0,-8]),
 o(t('Fund a small creative project','支持一个小创作计划','작은 창작 프로젝트에 쓰기'),[4,2,9,-7]),
 o(t('Keep the cushion and make a modest weekly ritual','保留储备，增加一个简单的每周仪式','여유를 남기고 소박한 주간 습관 만들기'),[5,5,1,2])],{min:[0,0,0,60]}),
 e('neighborhood-archive',10,t('The stories between the buildings','楼宇之间的故事','건물 사이의 이야기'),t('Someone asks you to help record the stories of your neighborhood. The official dates are easy; the small everyday details are the treasure.','有人邀请你记录街区故事。官方日期很好查，珍贵的是那些日常的小细节。','동네 이야기를 기록해 달라는 부탁입니다. 공식 날짜는 찾기 쉽지만 일상의 작은 기억이 진짜 보물입니다.'),[
 o(t('Record long conversations','记录长长的访谈','긴 대화 기록하기'),[2,10,4,-2]),
 o(t('Build a little public collection','做一个小小的公共收藏','작은 공개 자료 모음 만들기'),[1,6,10,-3]),
 o(t('Share one story and keep the rest for friends','分享一段故事，其余留给朋友','이야기 하나를 나누고 나머지는 친구들에게 남기기'),[7,6,1,0])],{min:[0,50,0,0]}),
 e('open-tomorrow',11,t('Still a tomorrow to imagine','依然可以想象的明天','아직 그려 볼 내일'),t('There are things unfinished, people worth calling, and a morning that does not need a grand plan. This story is closing, but the world is not.','还有未完成的事、值得打电话的人，以及一个不需要宏大安排的早晨。故事准备收尾，世界却没有结束。','미완성인 일, 연락하고 싶은 사람, 거창한 계획 없이 맞는 아침이 있습니다. 이야기는 마무리되지만 세상이 끝나는 것은 아닙니다.'),[
 o(t('Leave a little space for surprise','给意外留一点空间','뜻밖의 일을 위한 자리 남기기'),[9,2,3,-2]),
 o(t('Gather people for an unhurried afternoon','邀大家共度一个不匆忙的下午','사람들과 느긋한 오후 보내기'),[5,10,0,-3]),
 o(t('Give one unfinished thing another try','再试一次尚未完成的事','미완성인 일에 한 번 더 도전하기'),[4,1,10,-2])])
];
