(()=>{'use strict';
const ROUTINES=Object.freeze({
 light:{id:'light',name:'기본 섀도복싱',label:'1분 · 1라운드',desc:'가볍게 몸풀기',rounds:1,work:60,rest:0,focus:['가벼운 섀도복싱'],tips:["편하게 선 채 양손을 올리고 호흡을 정리해요.", "발을 짧게 옮기며 가볍게 잽을 뻗었다가 돌아와요.", "힘을 빼고 호흡을 가다듬어요."]},
 rhythm:{id:'rhythm',name:'잽과 풋워크',label:'4분 · 3라운드',desc:'스텝과 리듬',rounds:3,work:60,rest:30,focus:['가벼운 풋워크','잽 리듬','스텝과 잽 연결'],tips:["앞뒤로 짧게 걸으며 일정한 박자를 찾아요.", "앞발이 바닥에 닿는 박자에 맞춰 잽을 가볍게 내요.", "한 발 뒤로 돌아왔을 때 발 간격을 확인해요."]},
 stamina:{id:'stamina',name:'지구력 인터벌',label:'11분 · 4라운드',desc:'페이스 유지',rounds:4,work:120,rest:60,focus:['페이스 찾기','리듬과 호흡','가드 유지','가볍게 마무리'],tips:["대화가 가능한 편안한 속도로 시작해요.", "동작을 가볍게 반복하고 라운드 사이에 숨을 고르세요.", "마지막에는 속도를 낮춰 제자리에서 걸어요."]},
 guard:{id:'guard',name:'스탠스와 가드',rounds:3,work:120,rest:30,group:'basics',desc:'편안하게 서서 균형 잡기',focus:['발 간격 확인','양손 가드','한 걸음 후 제자리'],tips:['편안한 보폭으로 서서 무릎의 힘을 풀어요.','턱은 가볍게 당기고 양손을 얼굴 옆에 둬요.','한 걸음씩 움직인 뒤 처음의 발 간격으로 돌아와요.']},
 jab:{id:'jab',name:'잽 연습',rounds:3,work:120,rest:30,group:'basics',desc:'앞손을 내고 제자리로 돌아오기',focus:['가드에서 출발','잽과 복귀','잽 리듬 바꾸기'],tips:['거울 앞에서 어깨의 힘을 빼고 가드를 잡아요.','앞손을 천천히 뻗고 팔꿈치를 잠그기 전에 돌아와요.','잽 한 번과 두 번을 번갈아 하며 균형을 확인해요.']},
 foot:{id:'foot',name:'풋워크 입문',rounds:4,work:120,rest:30,group:'basics',desc:'움직이면서 발 간격 유지하기',focus:['앞뒤 한 걸음','좌우 한 걸음','방향 전환','가드와 발 간격'],tips:['주변에 빈 공간을 확보하고 발을 가볍게 풀어요.','이동할 쪽의 발부터 짧게 옮겨요.','발이 교차하지 않는지 천천히 확인해요.']},
 cross:{id:'cross',name:'크로스 연결',rounds:4,work:150,rest:30,group:'skills',desc:'잽과 뒷손의 리듬 연결하기',focus:['앞손 잽','뒷손 복귀','원투 연결','원투 후 가드'],tips:['양손을 올리고 어깨에 힘을 빼요.','앞손을 거두며 뒷손을 자연스럽게 이어 봐요.','동작이 끝나면 가드와 발 간격을 확인해요.']},
 hook:{id:'hook',name:'훅 입문',rounds:4,work:150,rest:30,group:'skills',desc:'앞손 훅의 짧은 궤적과 복귀',focus:['몸통 회전','앞손 훅','원투 → 앞손 훅','훅 후 가드 복귀'],tips:['팔을 휘두르지 않고 발과 몸통이 함께 돌아가는 느낌을 익혀요.','반대 손은 얼굴 옆에 두고, 앞손으로 짧은 수평 호를 그려요.','잽과 크로스를 천천히 연결한 뒤 작은 앞손 훅을 더해요.','앞손을 얼굴 옆으로 바로 되돌리고 양발의 균형을 확인해요.']},
 pace:{id:'pace',name:'라운드 페이싱',rounds:5,work:180,rest:30,group:'fitness',desc:'속도와 호흡을 일정하게 유지하기',focus:['자세와 호흡','가벼운 원투','짧은 연속 동작','리듬 유지','천천히 마무리'],tips:["가벼운 발걸음으로 일정한 박자를 잡아요.", "라운드가 바뀔 때마다 같은 박자로 다시 시작해요.", "마지막에도 호흡이 고른지 확인해요."]},
 slip:{id:'slip',name:'슬립과 롤',rounds:4,work:150,rest:30,group:'skills',desc:'작은 움직임 뒤 중심 되찾기',focus:['중심 이동','가벼운 슬립','작은 롤','제자리 복귀'],tips:['가드를 올리고 시선은 정면에 둬요.','무리해서 허리를 꺾지 말고 작게 움직여요.','좌우 이동 후 중심이 흔들리지 않는지 살펴요.']},
 body:{id:'body',name:'맨몸 컨디션',rounds:5,work:120,rest:30,group:'fitness',desc:'맨몸으로 다리와 코어 깨우기',focus:['제자리 걷기','가벼운 스쿼트','서서 무릎 들기','좌우 스텝','제자리 걷기'],tips:["주변에 팔과 다리를 움직일 공간을 확보해요.", "라운드별 동작을 편안한 범위에서 천천히 반복해요.", "제자리걸음으로 호흡을 정리해요."]},
 defend:{id:'defend',name:'디펜스와 원투',rounds:5,work:180,rest:45,group:'skills',desc:'가드와 원투를 한 흐름으로 잇기',focus:['가드 점검','슬립과 복귀','원투 리듬','가드 → 원투','자유 섀도복싱'],tips:["거울 앞에서 양손의 위치를 확인해요.", "원투를 마친 뒤 작은 방어 동작을 하나 연결해요.", "다시 기본 자세로 돌아와 중심을 확인해요."]},
 press:{id:'press',name:'프레셔 라운드',rounds:6,work:180,rest:30,group:'skills',desc:'짧은 스텝으로 리듬 이어가기',focus:['짧은 전진','두 번의 잽','원투와 스텝','앞손 훅 연결','각도 바꾸기','자유 섀도복싱'],tips:["앞으로 두어 걸음 움직일 공간을 확보해요.", "짧은 스텝을 밟고 멈춘 뒤에만 가벼운 섀도 동작을 연결해요.", "발이 교차하지 않는지 천천히 점검해요."]},
 six:{id:'six',name:'페이스 유지',rounds:6,work:180,rest:30,group:'fitness',desc:'라운드마다 호흡과 리듬 살피기',focus:['느린 풋워크','가볍게 섀도','나만의 원투','리듬 바꾸기','발과 손 연결','호흡 정리'],tips:["첫 라운드는 동작 사이에 숨을 고르세요.", "같은 동작을 편안한 속도로 되풀이하며 어깨에 힘을 풀어요.", "마지막에는 템포를 낮추고 천천히 걸어요."]},
 mix:{id:'mix',name:'종합 섀도복싱',rounds:6,work:180,rest:30,group:'skills',desc:'기본 동작과 방어를 자유롭게 연결하기',focus:['스탠스와 가드','잽과 풋워크','원투와 복귀','앞손 훅','슬립과 롤','자유 연결'],tips:["오늘 반복할 동작 두 가지를 정해요.", "각 라운드에 안내된 동작을 천천히 연결해요.", "마지막에 가장 편했던 조합을 한 번 더 해봐요."]},
 road:{id:'road',name:'로드워크',rounds:6,work:300,rest:0,group:'outdoor',desc:'빠르게 걷기와 가벼운 조깅',focus:['편안하게 걷기','가벼운 조깅','편안한 속도 유지','호흡과 발 리듬','천천히 속도 낮추기','걷기로 마무리'],tips:['평탄하고 차량이 없는 곳에서 시작해요.','달리는 동안 화면은 보지 않고, 속도는 편안하게 유지해요.','GPS를 켜면 거리와 페이스를 계산해요. 좌표와 경로는 저장하지 않아요.']},
 park:{id:'park',name:'야외 섀도복싱',rounds:4,work:120,rest:45,group:'outdoor',desc:'넓은 공간에서 발과 손의 리듬 맞추기',focus:['가볍게 스텝','앞뒤 이동과 잽','원투와 가드','천천히 섀도복싱'],tips:['주변에 사람이 없고 평탄한 공간을 찾아요.','휴대폰은 움직이는 범위 밖의 잘 보이는 곳에 둬요.','공간이 좁으면 이동을 줄이고 제자리에서 연습해요.']},
 skip:{id:'skip',name:'줄넘기 인터벌',rounds:5,work:60,rest:30,group:'outdoor',desc:'짧게 뛰고 쉬면서 리듬 찾기',focus:['가볍게 두 발','좌우 번갈아','느린 리듬','편한 속도 유지','가볍게 마무리'],tips:['줄이 닿을 수 있는 범위를 비워요.','줄이 없으면 제자리에서 동작만 가볍게 따라 해요.','쉬는 동안 호흡을 고르고 부담이 되면 멈춰요.']}
});
const LESSONS=Object.freeze({
 "lessonlighta": {
  "id": "lessonlighta",
  "parent": "light",
  "section": "자세 잡기",
  "name": "가드와 균형",
  "desc": "제자리에서 상체에 힘 빼기",
  "tips": [
   "평소처럼 선 뒤 한 발만 가볍게 뒤로 옮겨요.",
   "양손을 올리고 숨을 내쉬며 어깨를 낮춰요.",
   "손을 내리지 않고 편하게 숨 쉴 수 있나요?"
  ],
  "focus": [
   "기본 자세 잡기",
   "양손 가드와 호흡"
  ],
  "steps": [
   "가드",
   "스텝",
   "가드"
  ],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonlightb": {
  "id": "lessonlightb",
  "parent": "light",
  "section": "자세 잡기",
  "name": "앞뒤 스텝",
  "desc": "한 걸음 뒤에도 같은 보폭",
  "tips": [
   "발밑에 평행한 두 줄이 있다고 생각해요.",
   "나갈 때는 앞발부터, 돌아올 때는 뒷발부터 짧게 움직여요.",
   "두 발이 서로 모이거나 엇갈리지 않았나요?"
  ],
  "focus": [
   "앞으로 한 걸음",
   "뒤로 한 걸음"
  ],
  "steps": [
   "스텝",
   "가드",
   "스텝"
  ],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonlightc": {
  "id": "lessonlightc",
  "parent": "light",
  "section": "손과 발 연결",
  "name": "잽과 복귀",
  "desc": "앞손이 돌아오는 자리 익히기",
  "tips": [
   "거울에 비친 앞손의 시작 위치를 살펴요.",
   "힘을 빼고 잽을 뻗은 길을 따라 바로 돌아와요.",
   "잽을 낼 때 뒷손도 제자리를 지켰나요?"
  ],
  "focus": [
   "제자리 잽",
   "잽과 가드 복귀"
  ],
  "steps": [
   "잽",
   "가드",
   "잽"
  ],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonlightd": {
  "id": "lessonlightd",
  "parent": "light",
  "section": "손과 발 연결",
  "name": "원투와 스텝",
  "desc": "두 손을 쓰고 한 걸음 물러서기",
  "tips": [
   "느린 잽 한 번으로 시작해요.",
   "잽과 크로스를 이어 본 뒤 두 손이 돌아오면 뒤로 한 걸음 물러나요.",
   "두 번째 동작 뒤에도 중심이 잡혀 있나요?"
  ],
  "focus": [
   "느린 원투",
   "원투 후 스텝 아웃"
  ],
  "steps": [
   "잽",
   "크로스",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonlighte": {
  "id": "lessonlighte",
  "parent": "light",
  "section": "자유롭게 연결",
  "name": "회피와 복귀",
  "desc": "작은 회피를 이동과 연결하기",
  "tips": [
   "정면을 보고 양손을 편하게 올려요.",
   "잽을 거둔 뒤 고개를 작게 옆으로 옮기고 정면으로 돌아와요.",
   "시선을 유지한 채 원래 자세로 돌아왔나요?"
  ],
  "focus": [
   "가벼운 슬립",
   "잽과 슬립",
   "스텝 아웃"
  ],
  "steps": [
   "잽",
   "슬립",
   "가드"
  ],
  "rounds": 3,
  "work": 45,
  "rest": 15
 },
 "lessonlightf": {
  "id": "lessonlightf",
  "parent": "light",
  "section": "자유롭게 연결",
  "name": "자유 섀도복싱",
  "desc": "내 리듬으로 세 동작 연결하기",
  "tips": [
   "앞에서 편하게 느낀 동작 둘을 골라요.",
   "두 동작 뒤에 짧은 스텝이나 회피를 하나 더해요.",
   "가장 편한 흐름이 무엇이었는지 한 번 더 재현해 봐요."
  ],
  "focus": [
   "잽과 풋워크",
   "원투와 회피",
   "자유 연결"
  ],
  "steps": [
   "잽",
   "크로스",
   "슬립",
   "스텝 아웃"
  ],
  "rounds": 3,
  "work": 45,
  "rest": 15
 },
 "lessonhooka": {
  "id": "lessonhooka",
  "parent": "hook",
  "section": "앞손과 뒷손",
  "name": "리드 훅",
  "desc": "앞손으로 짧은 호 그리기",
  "tips": [
   "앞손을 얼굴 옆에 두고 팔을 뒤로 당기지 않아요.",
   "발과 몸통이 함께 돌아갈 때 앞손으로 작은 호를 그려요.",
   "뒷손을 올려 둔 채 앞손이 처음 자리로 돌아왔나요?"
  ],
  "focus": [
   "앞손 궤적",
   "리드 훅과 복귀",
   "원투와 리드 훅"
  ],
  "steps": [
   "잽",
   "크로스",
   "리드 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookb": {
  "id": "lessonhookb",
  "parent": "hook",
  "section": "앞손과 뒷손",
  "name": "리어 훅",
  "desc": "뒷손으로 회전하고 돌아오기",
  "tips": [
   "앞손은 얼굴 옆에 둔 채 뒷발이 편하게 돌 공간을 확인해요.",
   "뒷손을 크게 빼지 않고 몸통이 돌 때 함께 움직여요.",
   "앞쪽으로 쏠리지 않고 뒷손을 거둘 수 있나요?"
  ],
  "focus": [
   "뒷손 궤적",
   "리어 훅과 복귀",
   "잽과 리어 훅"
  ],
  "steps": [
   "잽",
   "리어 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookc": {
  "id": "lessonhookc",
  "parent": "hook",
  "section": "거리 바꾸기",
  "name": "쇼트 훅",
  "desc": "좁은 간격에서 작은 궤적 만들기",
  "tips": [
   "양팔을 몸 가까이 두고 어깨의 힘을 빼요.",
   "팔을 바깥으로 크게 벌리지 말고 가까운 곳에 짧은 호를 그려요.",
   "몸을 과하게 비틀지 않고 제자리에서 멈출 수 있나요?"
  ],
  "focus": [
   "작은 회전",
   "앞손 쇼트 훅",
   "쇼트 훅과 가드"
  ],
  "steps": [
   "쇼트 훅",
   "가드",
   "스텝 아웃"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookd": {
  "id": "lessonhookd",
  "parent": "hook",
  "section": "거리 바꾸기",
  "name": "롱 훅",
  "desc": "상체를 뻗지 않고 호를 넓히기",
  "tips": [
   "짧은 앞손 훅을 천천히 한 번 그려요.",
   "팔꿈치를 조금 더 열어 호를 넓혀요. 끝까지 펴거나 앞으로 기대지 않아요.",
   "짧은 훅과 긴 훅 뒤에 같은 자세로 돌아오나요?"
  ],
  "focus": [
   "짧은 호와 긴 호",
   "앞손 롱 훅",
   "잽과 롱 훅"
  ],
  "steps": [
   "잽",
   "롱 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhooke": {
  "id": "lessonhooke",
  "parent": "hook",
  "section": "각도와 타이밍",
  "name": "체크 훅",
  "desc": "앞손 훅과 피벗으로 방향 바꾸기",
  "tips": [
   "바닥이 미끄럽지 않은지 확인하고 손동작 없이 작은 피벗을 먼저 해요.",
   "앞발을 축으로 방향을 조금 바꾸면서 가벼운 앞손 훅을 겹쳐 봐요.",
   "돌아선 뒤 무릎이 비틀리지 않고 양발이 균형을 잡나요?"
  ],
  "focus": [
   "작은 피벗",
   "피벗과 앞손 훅",
   "체크 훅 후 가드"
  ],
  "steps": [
   "잽",
   "체크 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookf": {
  "id": "lessonhookf",
  "parent": "hook",
  "section": "각도와 타이밍",
  "name": "더블 훅",
  "desc": "앞손을 두 번 쓰는 박자 익히기",
  "tips": [
   "앞손 훅을 그린 뒤 가드로 한 번 돌아와요.",
   "다시 중심을 잡고 같은 손으로 한 번 더 그려요. 두 동작 사이를 천천히 줄여요.",
   "두 번째 훅 뒤에도 뒷손이 올라와 있나요?"
  ],
  "focus": [
   "한 번씩 끊기",
   "앞손 훅 두 번",
   "더블 훅과 복귀"
  ],
  "steps": [
   "리드 훅",
   "리드 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookg": {
  "id": "lessonhookg",
  "parent": "hook",
  "section": "높이와 궤적",
  "name": "바디 훅",
  "desc": "허리만 굽히지 않고 높이 낮추기",
  "tips": [
   "무릎을 편하게 굽혀 시선과 어깨의 높이를 조금 낮춰요.",
   "몸을 숙이지 않고 낮은 위치에서 앞손으로 짧은 호를 그려요.",
   "상체를 세운 채 원래 높이로 돌아올 수 있나요?"
  ],
  "focus": [
   "높이 낮추기",
   "앞손 바디 훅",
   "높이와 가드 복귀"
  ],
  "steps": [
   "잽",
   "바디 훅",
   "가드"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonhookh": {
  "id": "lessonhookh",
  "parent": "hook",
  "section": "높이와 궤적",
  "name": "셔블 훅",
  "desc": "수평과 수직 사이의 사선 그리기",
  "tips": [
   "양손을 올린 뒤 작은 몸통 회전부터 해 봐요.",
   "팔을 뒤로 빼지 않고 앞손으로 완만하게 올라가는 사선을 그려요.",
   "수평 훅과 비교했을 때 두 궤적의 차이가 느껴지나요?"
  ],
  "focus": [
   "사선 궤적",
   "앞손 셔블 훅",
   "가드와 스텝 아웃"
  ],
  "steps": [
   "잽",
   "셔블 훅",
   "스텝 아웃"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 15
 },
 "lessonguarda": {
  "id": "lessonguarda",
  "parent": "guard",
  "section": "세부 과정",
  "name": "발 간격",
  "desc": "기준 보폭 찾기 → 체중 이동",
  "tips": [
   "발을 좌우로 포개지 않고 편하게 서요.",
   "체중을 양발 사이에서 천천히 옮겨요.",
   "양쪽으로 한 발씩 뗄 수 있나요?"
  ],
  "focus": [
   "기준 보폭 찾기",
   "체중 이동"
  ],
  "steps": [
   "스텝",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonguardb": {
  "id": "lessonguardb",
  "parent": "guard",
  "section": "세부 과정",
  "name": "양손 가드",
  "desc": "어깨 힘 빼기 → 시선과 가드",
  "tips": [
   "턱을 편안하게 당기고 양손을 올려요.",
   "숨을 내쉴 때 어깨와 팔꿈치의 힘을 풀어요.",
   "시야를 가리지 않고 앞을 보고 있나요?"
  ],
  "focus": [
   "어깨 힘 빼기",
   "시선과 가드"
  ],
  "steps": [
   "가드",
   "잽",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonguardc": {
  "id": "lessonguardc",
  "parent": "guard",
  "section": "세부 과정",
  "name": "이동 후 균형",
  "desc": "앞뒤 이동 → 좌우 이동 후 멈춤",
  "tips": [
   "앞뒤로 한 걸음 이동할 자리를 비워요.",
   "한 걸음 옮길 때마다 가드를 유지하고 잠깐 멈춰요.",
   "처음 보폭이 그대로인가요?"
  ],
  "focus": [
   "앞뒤 이동",
   "좌우 이동 후 멈춤"
  ],
  "steps": [
   "스텝",
   "가드",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonjaba": {
  "id": "lessonjaba",
  "parent": "jab",
  "section": "세부 과정",
  "name": "제자리 잽",
  "desc": "시작 위치 잡기 → 잽과 복귀",
  "tips": [
   "양손을 올리고 정면을 봐요.",
   "앞손을 천천히 내고 같은 선으로 거둬요.",
   "뒷손이 내려가지 않았나요?"
  ],
  "focus": [
   "시작 위치 잡기",
   "잽과 복귀"
  ],
  "steps": [
   "잽",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonjabb": {
  "id": "lessonjabb",
  "parent": "jab",
  "section": "세부 과정",
  "name": "더블 잽",
  "desc": "두 번의 잽 → 느리게 빠르게",
  "tips": [
   "한 번씩 끊어 앞손을 내봐요.",
   "두 번의 잽 사이에 앞손을 거두고 박자를 바꿔요.",
   "두 번째도 어깨 힘을 뺐나요?"
  ],
  "focus": [
   "두 번의 잽",
   "느리게 빠르게"
  ],
  "steps": [
   "잽",
   "잽",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonjabc": {
  "id": "lessonjabc",
  "parent": "jab",
  "section": "세부 과정",
  "name": "스텝 잽",
  "desc": "앞발 박자 → 잽 후 한 걸음 복귀",
  "tips": [
   "작은 전진 스텝을 해요.",
   "앞발이 닿는 박자에 잽을 내고 두 발을 정리해요.",
   "상체가 먼저 기울지 않았나요?"
  ],
  "focus": [
   "앞발 박자",
   "잽 후 한 걸음 복귀"
  ],
  "steps": [
   "스텝",
   "잽",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonfoota": {
  "id": "lessonfoota",
  "parent": "foot",
  "section": "세부 과정",
  "name": "전후 스텝",
  "desc": "앞발부터 전진 → 뒷발부터 복귀",
  "tips": [
   "바닥에 짧은 선을 상상해요.",
   "가는 방향의 발부터 움직이고 반대 발을 따라 붙여요.",
   "기준 보폭을 다시 찾았나요?"
  ],
  "focus": [
   "앞발부터 전진",
   "뒷발부터 복귀"
  ],
  "steps": [
   "스텝",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonfootb": {
  "id": "lessonfootb",
  "parent": "foot",
  "section": "세부 과정",
  "name": "사이드 스텝",
  "desc": "왼쪽 스텝 → 오른쪽 스텝",
  "tips": [
   "양옆에 움직일 공간을 둬요.",
   "움직일 쪽 발부터 짧게 옮겨요.",
   "발을 교차하지 않고 양쪽 모두 움직였나요?"
  ],
  "focus": [
   "왼쪽 스텝",
   "오른쪽 스텝"
  ],
  "steps": [
   "사이드 스텝",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonfootc": {
  "id": "lessonfootc",
  "parent": "foot",
  "section": "세부 과정",
  "name": "피벗 기초",
  "desc": "작은 방향 전환 → 피벗 후 보폭",
  "tips": [
   "양손을 들고 무릎과 발끝 방향을 맞춰요.",
   "앞발을 축으로 뒷발을 작게 옮겨 정면을 바꿔요.",
   "무리 없이 바로 멈출 수 있나요?"
  ],
  "focus": [
   "작은 방향 전환",
   "피벗 후 보폭"
  ],
  "steps": [
   "피벗",
   "가드",
   "스텝"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 15
 },
 "lessonrhythma": {
  "id": "lessonrhythma",
  "parent": "rhythm",
  "section": "세부 과정",
  "name": "한 걸음과 잽",
  "desc": "발 박자 → 한 걸음 한 번",
  "tips": [
   "발로 일정한 박자를 만들어요.",
   "발이 닿을 때 잽을 하나씩 더해요.",
   "손과 발이 같은 박자인가요?"
  ],
  "focus": [
   "발 박자",
   "한 걸음 한 번"
  ],
  "steps": [
   "스텝",
   "잽"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonrhythmb": {
  "id": "lessonrhythmb",
  "parent": "rhythm",
  "section": "세부 과정",
  "name": "두 박자 잽",
  "desc": "두 박자 구분 → 더블 잽 연결",
  "tips": [
   "제자리에서 앞손을 가볍게 내요.",
   "첫 잽은 느리게, 다음 잽은 가볍고 짧게 내요.",
   "두 번째 동작 뒤 균형이 남나요?"
  ],
  "focus": [
   "두 박자 구분",
   "더블 잽 연결"
  ],
  "steps": [
   "잽",
   "잽",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonrhythmc": {
  "id": "lessonrhythmc",
  "parent": "rhythm",
  "section": "세부 과정",
  "name": "잽과 방향 전환",
  "desc": "잽과 왼쪽 이동 → 잽과 오른쪽 이동",
  "tips": [
   "옆으로 움직일 공간을 확인해요.",
   "잽을 거둔 뒤 좌우로 짧게 옮겨요.",
   "다른 방향에서도 같은 자세인가요?"
  ],
  "focus": [
   "잽과 왼쪽 이동",
   "잽과 오른쪽 이동"
  ],
  "steps": [
   "잽",
   "사이드 스텝",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessoncrossa": {
  "id": "lessoncrossa",
  "parent": "cross",
  "section": "세부 과정",
  "name": "뒷손 직선",
  "desc": "회전과 균형 → 크로스 복귀",
  "tips": [
   "손을 쓰기 전에 몸통을 편하게 돌려요.",
   "앞손을 두고 뒷손을 곧게 내밀었다가 거둬요.",
   "팔꿈치를 잠그지 않았나요?"
  ],
  "focus": [
   "회전과 균형",
   "크로스 복귀"
  ],
  "steps": [
   "크로스",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessoncrossb": {
  "id": "lessoncrossb",
  "parent": "cross",
  "section": "세부 과정",
  "name": "느린 원투",
  "desc": "분리한 원투 → 연결한 원투",
  "tips": [
   "앞손과 뒷손을 따로 움직여요.",
   "잽이 돌아올 때 크로스를 천천히 이어요.",
   "앞손이 얼굴 옆으로 돌아왔나요?"
  ],
  "focus": [
   "분리한 원투",
   "연결한 원투"
  ],
  "steps": [
   "잽",
   "크로스"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessoncrossc": {
  "id": "lessoncrossc",
  "parent": "cross",
  "section": "세부 과정",
  "name": "원투와 이탈",
  "desc": "전진 원투 → 원투 후 스텝 아웃",
  "tips": [
   "앞으로 살짝 이동하며 잽을 내요.",
   "크로스를 거둔 뒤 한 걸음 뒤로 움직여요.",
   "발이 모이지 않고 원래 거리로 돌아왔나요?"
  ],
  "focus": [
   "전진 원투",
   "원투 후 스텝 아웃"
  ],
  "steps": [
   "잽",
   "크로스",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonslipa": {
  "id": "lessonslipa",
  "parent": "slip",
  "section": "세부 과정",
  "name": "작은 슬립",
  "desc": "왼쪽 슬립 → 오른쪽 슬립",
  "tips": [
   "정면의 세로선을 상상해요.",
   "양손을 든 채 상체를 양쪽으로 조금씩 옮겨요.",
   "시선이 계속 앞을 향하나요?"
  ],
  "focus": [
   "왼쪽 슬립",
   "오른쪽 슬립"
  ],
  "steps": [
   "슬립",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonslipb": {
  "id": "lessonslipb",
  "parent": "slip",
  "section": "세부 과정",
  "name": "낮은 롤",
  "desc": "느린 롤 → 롤 후 정면",
  "tips": [
   "무릎을 편한 범위로만 굽혀요.",
   "고개만 숙이지 말고 양옆으로 낮은 U자를 그려요.",
   "일어날 때 허리와 목이 편안한가요?"
  ],
  "focus": [
   "느린 롤",
   "롤 후 정면"
  ],
  "steps": [
   "롤",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonslipc": {
  "id": "lessonslipc",
  "parent": "slip",
  "section": "세부 과정",
  "name": "회피와 전환",
  "desc": "슬립과 롤 → 옆으로 복귀",
  "tips": [
   "슬립을 한 번 하고 자세를 정돈해요.",
   "롤을 작게 연결한 뒤 옆으로 한 걸음 옮겨요.",
   "동작을 끝낼 때 가드가 유지되나요?"
  ],
  "focus": [
   "슬립과 롤",
   "옆으로 복귀"
  ],
  "steps": [
   "슬립",
   "롤",
   "사이드 스텝"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessondefenda": {
  "id": "lessondefenda",
  "parent": "defend",
  "section": "세부 과정",
  "name": "가드와 원투",
  "desc": "가드 반 박자 → 원투와 가드",
  "tips": [
   "두 손을 올리고 숨을 내쉬어요.",
   "가드를 유지하다가 원투를 짧게 연결해요.",
   "동작 후 양손이 제자리에 있나요?"
  ],
  "focus": [
   "가드 반 박자",
   "원투와 가드"
  ],
  "steps": [
   "가드",
   "잽",
   "크로스",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessondefendb": {
  "id": "lessondefendb",
  "parent": "defend",
  "section": "세부 과정",
  "name": "슬립과 원투",
  "desc": "슬립 후 정면 → 원투 연결",
  "tips": [
   "작은 슬립을 좌우로 나눠 해요.",
   "다시 정면을 보며 원투를 천천히 이어요.",
   "고개가 앞으로 쏠리지 않나요?"
  ],
  "focus": [
   "슬립 후 정면",
   "원투 연결"
  ],
  "steps": [
   "슬립",
   "잽",
   "크로스"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessondefendc": {
  "id": "lessondefendc",
  "parent": "defend",
  "section": "세부 과정",
  "name": "롤과 스텝 아웃",
  "desc": "원투 후 롤 → 뒤로 한 걸음",
  "tips": [
   "원투를 느리게 내고 손을 거둬요.",
   "작은 롤을 그린 뒤 뒤로 한 걸음 나와요.",
   "일어서면서도 발 간격을 유지했나요?"
  ],
  "focus": [
   "원투 후 롤",
   "뒤로 한 걸음"
  ],
  "steps": [
   "잽",
   "크로스",
   "롤",
   "스텝 아웃"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonpressa": {
  "id": "lessonpressa",
  "parent": "press",
  "section": "세부 과정",
  "name": "전진과 정지",
  "desc": "한 걸음씩 → 두 걸음 후 정지",
  "tips": [
   "전방의 바닥을 확인해요.",
   "짧게 두 번 전진하고 정지해요.",
   "두 발에 모두 중심이 남아 있나요?"
  ],
  "focus": [
   "한 걸음씩",
   "두 걸음 후 정지"
  ],
  "steps": [
   "스텝",
   "스텝",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonpressb": {
  "id": "lessonpressb",
  "parent": "press",
  "section": "세부 과정",
  "name": "전진 더블 잽",
  "desc": "첫 박자 잽 → 두 박자 잽",
  "tips": [
   "편안한 전진 보폭을 잡아요.",
   "두 번의 짧은 스텝에 잽을 하나씩 맞춰요.",
   "상체가 발보다 앞서지 않았나요?"
  ],
  "focus": [
   "첫 박자 잽",
   "두 박자 잽"
  ],
  "steps": [
   "스텝",
   "잽",
   "잽"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonpressc": {
  "id": "lessonpressc",
  "parent": "press",
  "section": "세부 과정",
  "name": "전진과 피벗",
  "desc": "원투와 정지 → 피벗과 정돈",
  "tips": [
   "한 걸음 옮기며 가드를 유지해요.",
   "원투를 거둔 뒤 앞발을 축으로 방향을 조금 바꿔요.",
   "새 방향으로 한 걸음 더 갈 수 있나요?"
  ],
  "focus": [
   "원투와 정지",
   "피벗과 정돈"
  ],
  "steps": [
   "스텝",
   "잽",
   "크로스",
   "피벗"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonmixa": {
  "id": "lessonmixa",
  "parent": "mix",
  "section": "세부 과정",
  "name": "기본기 연결",
  "desc": "원투 리듬 → 앞손 훅 연결",
  "tips": [
   "첫 동작은 가벼운 잽으로 정해요.",
   "원투 뒤에 앞손 훅을 작게 연결해요.",
   "마지막 동작 뒤 가드로 돌아왔나요?"
  ],
  "focus": [
   "원투 리듬",
   "앞손 훅 연결"
  ],
  "steps": [
   "잽",
   "크로스",
   "리드 훅"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonmixb": {
  "id": "lessonmixb",
  "parent": "mix",
  "section": "세부 과정",
  "name": "방어 섞기",
  "desc": "잽과 슬립 → 원투와 롤",
  "tips": [
   "편한 두 동작을 정해요.",
   "중간에 슬립이나 롤을 한 번 넣어요.",
   "회피 후에도 시선이 정면인가요?"
  ],
  "focus": [
   "잽과 슬립",
   "원투와 롤"
  ],
  "steps": [
   "잽",
   "슬립",
   "크로스",
   "롤"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonmixc": {
  "id": "lessonmixc",
  "parent": "mix",
  "section": "세부 과정",
  "name": "나만의 라운드",
  "desc": "내 리듬 찾기 → 스텝 바꾸기",
  "tips": [
   "오늘 편했던 조합을 떠올려요.",
   "두 번은 같은 흐름으로, 한 번은 스텝을 바꿔봐요.",
   "내일 다시 해볼 조합을 찾았나요?"
  ],
  "focus": [
   "내 리듬 찾기",
   "스텝 바꾸기"
  ],
  "steps": [
   "잽",
   "크로스",
   "사이드 스텝",
   "잽"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonparka": {
  "id": "lessonparka",
  "parent": "park",
  "section": "세부 과정",
  "name": "제자리 섀도",
  "desc": "가드와 호흡 → 한 번씩 잽",
  "tips": [
   "발밑이 평평하고 주변이 비어 있는지 확인해요.",
   "발 위치를 고정하고 한 번에 한 동작만 해요.",
   "호흡을 고르며 가드를 정리해요."
  ],
  "focus": [
   "가드와 호흡",
   "한 번씩 잽"
  ],
  "steps": [
   "가드",
   "잽",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonparkb": {
  "id": "lessonparkb",
  "parent": "park",
  "section": "세부 과정",
  "name": "작은 사각형",
  "desc": "사각 스텝 → 스텝과 원투",
  "tips": [
   "장애물이 없는 작은 공간을 정해요.",
   "앞, 옆, 뒤, 옆 순으로 한 걸음씩 움직여요.",
   "발이 겹치지 않고 처음 자리로 돌아왔나요?"
  ],
  "focus": [
   "사각 스텝",
   "스텝과 원투"
  ],
  "steps": [
   "스텝",
   "잽",
   "크로스",
   "사이드 스텝"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonparkc": {
  "id": "lessonparkc",
  "parent": "park",
  "section": "세부 과정",
  "name": "풍경 속 라운드",
  "desc": "정면과 잽 → 방향 바꾸기",
  "tips": [
   "시선을 둘 먼 곳을 정해요.",
   "가벼운 잽과 방향 바꾸기를 번갈아 해요.",
   "걷는 속도로 풀며 주변을 확인해요."
  ],
  "focus": [
   "정면과 잽",
   "방향 바꾸기"
  ],
  "steps": [
   "잽",
   "피벗",
   "가드"
  ],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonroada": {
  "id": "lessonroada",
  "parent": "road",
  "section": "세부 과정",
  "name": "걷기 리듬",
  "desc": "편하게 걷기 → 경쾌하게 걷기 → 느린 걸음",
  "tips": [
   "차량 없는 평탄한 길을 골라요.",
   "평소 걸음에서 조금씩 보폭을 조절해요.",
   "편한 걸음으로 바꿔 호흡을 정리해요."
  ],
  "focus": [
   "편하게 걷기",
   "경쾌하게 걷기",
   "느린 걸음"
  ],
  "steps": [],
  "rounds": 3,
  "work": 120,
  "rest": 0
 },
 "lessonroadb": {
  "id": "lessonroadb",
  "parent": "road",
  "section": "세부 과정",
  "name": "걷기와 조깅",
  "desc": "빠르게 걷기 → 가벼운 조깅 → 걷기 회복",
  "tips": [
   "편하게 걸으며 시작해요.",
   "가볍게 달린 뒤 다시 걸어요.",
   "걷는 동안 호흡이 편해지는지 살펴요."
  ],
  "focus": [
   "빠르게 걷기",
   "가벼운 조깅",
   "걷기 회복"
  ],
  "steps": [],
  "rounds": 3,
  "work": 120,
  "rest": 0
 },
 "lessonroadc": {
  "id": "lessonroadc",
  "parent": "road",
  "section": "세부 과정",
  "name": "일정한 조깅",
  "desc": "느린 조깅 → 같은 리듬 → 정리 걷기",
  "tips": [
   "평지에서 작은 보폭으로 출발해요.",
   "다음 구간에도 같은 리듬을 유지해요.",
   "마지막은 걸으면서 마무리해요."
  ],
  "focus": [
   "느린 조깅",
   "같은 리듬",
   "정리 걷기"
  ],
  "steps": [],
  "rounds": 3,
  "work": 120,
  "rest": 0
 },
 "lessonskipa": {
  "id": "lessonskipa",
  "parent": "skip",
  "section": "세부 과정",
  "name": "줄 없이 리듬",
  "desc": "손목 돌리기 → 발 리듬 더하기",
  "tips": [
   "줄을 내려놓고 손목으로 작은 원을 그려요.",
   "발꿈치를 살짝 들었다 내려요.",
   "손과 발의 박자가 같은지 살펴요."
  ],
  "focus": [
   "손목 돌리기",
   "발 리듬 더하기"
  ],
  "steps": [],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonskipb": {
  "id": "lessonskipb",
  "parent": "skip",
  "section": "세부 과정",
  "name": "두 발 기본 뛰기",
  "desc": "한 번씩 넘기 → 두 발 리듬",
  "tips": [
   "줄이 바닥에 닿는 소리에 집중해요.",
   "두 발로 가볍게 한 번씩 넘어요.",
   "높이 뛰지 않고도 박자가 이어지나요?"
  ],
  "focus": [
   "한 번씩 넘기",
   "두 발 리듬"
  ],
  "steps": [],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonskipc": {
  "id": "lessonskipc",
  "parent": "skip",
  "section": "세부 과정",
  "name": "번갈아 뛰기",
  "desc": "교대 스텝 → 줄과 함께 교대",
  "tips": [
   "줄 없이 발을 번갈아 옮겨요.",
   "한 번 돌 때마다 지지하는 발을 바꿔요.",
   "걸리면 두 발 리듬부터 시작해요."
  ],
  "focus": [
   "교대 스텝",
   "줄과 함께 교대"
  ],
  "steps": [],
  "rounds": 2,
  "work": 45,
  "rest": 15
 },
 "lessonbodya": {
  "id": "lessonbodya",
  "parent": "body",
  "section": "세부 과정",
  "name": "앉았다 일어서기",
  "desc": "작게 앉기 → 편한 깊이로 반복",
  "tips": [
   "발을 편한 간격으로 벌려요.",
   "뒤에 의자가 있다고 생각하고 천천히 앉았다 일어나요.",
   "두 발이 바닥에 잘 닿아 있나요?"
  ],
  "focus": [
   "작게 앉기",
   "편한 깊이로 반복"
  ],
  "steps": [],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonbodyb": {
  "id": "lessonbodyb",
  "parent": "body",
  "section": "세부 과정",
  "name": "서서 중심 잡기",
  "desc": "좌우 중심 이동 → 한 발씩 들기",
  "tips": [
   "필요하면 고정된 벽을 가볍게 짚어요.",
   "양발에 실리는 무게를 번갈아 바꿔요.",
   "몸이 기울기 전에 가운데로 돌아와요."
  ],
  "focus": [
   "좌우 중심 이동",
   "한 발씩 들기"
  ],
  "steps": [],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonbodyc": {
  "id": "lessonbodyc",
  "parent": "body",
  "section": "세부 과정",
  "name": "상하체 연결",
  "desc": "얕게 앉아 일어나기 → 제자리 걷기",
  "tips": [
   "편하게 손을 올리고 서요.",
   "가볍게 앉았다 일어나 제자리에서 걸어요.",
   "걸음을 줄이고 어깨를 이완해요."
  ],
  "focus": [
   "얕게 앉아 일어나기",
   "제자리 걷기"
  ],
  "steps": [],
  "rounds": 2,
  "work": 60,
  "rest": 30
 },
 "lessonpacea": {
  "id": "lessonpacea",
  "parent": "pace",
  "section": "세부 과정",
  "name": "느린 출발",
  "desc": "한 박자씩 잽 → 같은 속도로 원투",
  "tips": [
   "동작 사이에 한 박자 쉬어요.",
   "잽 하나마다 원래 자세를 찾아요.",
   "시작과 끝의 속도를 비교해요."
  ],
  "focus": [
   "한 박자씩 잽",
   "같은 속도로 원투"
  ],
  "steps": [
   "잽",
   "가드",
   "잽",
   "크로스"
  ],
  "rounds": 2,
  "work": 90,
  "rest": 30
 },
 "lessonpaceb": {
  "id": "lessonpaceb",
  "parent": "pace",
  "section": "세부 과정",
  "name": "중간에 변화 주기",
  "desc": "일정하게 → 템포 올리기 → 처음 리듬",
  "tips": [
   "처음에는 일정한 속도로 움직여요.",
   "가운데 라운드에서만 조금 빨리 움직여요.",
   "처음 속도로 돌아와요."
  ],
  "focus": [
   "일정하게",
   "템포 올리기",
   "처음 리듬"
  ],
  "steps": [
   "잽",
   "잽",
   "크로스",
   "가드"
  ],
  "rounds": 3,
  "work": 90,
  "rest": 30
 },
 "lessonpacec": {
  "id": "lessonpacec",
  "parent": "pace",
  "section": "세부 과정",
  "name": "마지막까지 여유",
  "desc": "잽과 스텝 → 원투와 스텝 → 원투와 복귀",
  "tips": [
   "여유가 남는 조합을 골라요.",
   "라운드별로 한 동작씩 연결해요.",
   "마지막에 속도를 올리지 않고 정리해요."
  ],
  "focus": [
   "잽과 스텝",
   "원투와 스텝",
   "원투와 복귀"
  ],
  "steps": [
   "잽",
   "크로스",
   "스텝",
   "가드"
  ],
  "rounds": 3,
  "work": 90,
  "rest": 30
 },
 "lessonsixa": {
  "id": "lessonsixa",
  "parent": "six",
  "section": "세부 과정",
  "name": "첫 두 라운드",
  "desc": "기준 리듬 찾기 → 같은 속도 반복",
  "tips": [
   "자세가 흐트러지지 않는 속도로 시작해요.",
   "두 번째 라운드도 같은 조합을 반복해요.",
   "호흡이 급하면 간격을 늘려요."
  ],
  "focus": [
   "기준 리듬 찾기",
   "같은 속도 반복"
  ],
  "steps": [
   "잽",
   "크로스",
   "가드"
  ],
  "rounds": 2,
  "work": 90,
  "rest": 30
 },
 "lessonsixb": {
  "id": "lessonsixb",
  "parent": "six",
  "section": "세부 과정",
  "name": "네 라운드 연결",
  "desc": "가벼운 스텝 → 잽 → 다시 스텝 → 원투",
  "tips": [
   "손과 발의 연습을 번갈아 해요.",
   "스텝에서 만든 박자로 다음 라운드를 열어요.",
   "마지막 원투까지 어깨가 편한가요?"
  ],
  "focus": [
   "가벼운 스텝",
   "잽",
   "다시 스텝",
   "원투"
  ],
  "steps": [
   "스텝",
   "잽",
   "스텝",
   "잽",
   "크로스"
  ],
  "rounds": 4,
  "work": 90,
  "rest": 30
 },
 "lessonsixc": {
  "id": "lessonsixc",
  "parent": "six",
  "section": "세부 과정",
  "name": "여섯 라운드 완주",
  "desc": "잽 → 원투 → 스텝 → 잽과 스텝 → 원투와 복귀 → 처음처럼 잽",
  "tips": [
   "가벼운 잽으로 기준 속도를 정해요.",
   "조합이 길어져도 동작 사이에 여유를 둬요.",
   "첫 라운드의 잽으로 마쳐요."
  ],
  "focus": [
   "잽",
   "원투",
   "스텝",
   "잽과 스텝",
   "원투와 복귀",
   "처음처럼 잽"
  ],
  "steps": [
   "잽",
   "크로스",
   "스텝 아웃",
   "잽"
  ],
  "rounds": 6,
  "work": 90,
  "rest": 30
 },
 "lessonstaminaa": {
  "id": "lessonstaminaa",
  "parent": "stamina",
  "section": "세부 과정",
  "name": "발 리듬 교대",
  "desc": "가볍게 걷기 → 경쾌하게 걷기 → 걸으며 회복",
  "tips": [
   "한 발씩 편하게 옮겨요.",
   "경쾌한 걸음과 느린 걸음을 바꿔요.",
   "발소리를 작게 유지해요."
  ],
  "focus": [
   "가볍게 걷기",
   "경쾌하게 걷기",
   "걸으며 회복"
  ],
  "steps": [],
  "rounds": 3,
  "work": 60,
  "rest": 30
 },
 "lessonstaminab": {
  "id": "lessonstaminab",
  "parent": "stamina",
  "section": "세부 과정",
  "name": "손과 발 교대",
  "desc": "가벼운 걸음 → 원투 반복 → 정리 걸음",
  "tips": [
   "가드에서 천천히 걸음을 옮겨요.",
   "정지해서 원투, 다시 걷기를 반복해요.",
   "걷기 구간에서 팔을 이완해요."
  ],
  "focus": [
   "가벼운 걸음",
   "원투 반복",
   "정리 걸음"
  ],
  "steps": [
   "스텝",
   "잽",
   "크로스",
   "스텝"
  ],
  "rounds": 3,
  "work": 60,
  "rest": 30
 },
 "lessonstaminac": {
  "id": "lessonstaminac",
  "parent": "stamina",
  "section": "세부 과정",
  "name": "리듬 회복",
  "desc": "가벼운 잽 → 원투 → 제자리 스텝 → 원투와 스텝",
  "tips": [
   "편한 템포의 잽으로 시작해요.",
   "한 라운드씩 원투와 스텝을 번갈아 해요.",
   "가벼운 스텝으로 끝내요."
  ],
  "focus": [
   "가벼운 잽",
   "원투",
   "제자리 스텝",
   "원투와 스텝"
  ],
  "steps": [
   "잽",
   "크로스",
   "스텝",
   "스텝"
  ],
  "rounds": 4,
  "work": 60,
  "rest": 30
 }
});
// NEXT FIGHT. The last two cards adapt the known labels to the current training plans.
// Time choices change only work/rest periods. Each round keeps its own mission.
const CHALLENGES=Object.freeze(Object.fromEntries([
 ['nfFirst','첫 3라운드','잽부터 자유 섀도복싱까지',['잽만 반복','잽 → 크로스','자유 섀도복싱'],'light'],
 ['nfJab','잽 컨트롤','잽의 리듬과 이동',['잽만 반복','더블 잽','잽 → 크로스 → 이동'],'rhythm'],
 ['nfHook','원투와 훅','원투에서 훅으로 연결',['잽 → 크로스','잽 → 크로스 → 왼손 훅','자유 콤비네이션'],'hook'],
 ['nfBody','바디 공략','높이를 바꿔 가며 섀도복싱',['바디 잽','잽 → 바디 크로스','바디 → 헤드'],'stamina'],
 ['nfMove','머리 움직임','회피와 복귀를 한 흐름으로',['잽 → 슬립','슬립 → 크로스','펀치 → 이동 → 카운터'],'park'],
 ['nfFoot','풋워크','발의 이동과 펀치 연결',['전진과 후진','스텝 → 잽','이동 → 원투 → 이탈'],'rhythm'],
 ['nfFast','스피드 라운드','짧은 조합으로 리듬 유지',['빠른 잽','빠른 원투','짧고 빠른 콤비네이션'],'stamina'],
 ['nfGuard','디펜스 연습','가드에서 회피와 반격까지',['가드와 이동','슬립 → 크로스','방어 → 카운터'],'light'],
 ['nfFree','자유 복싱','내 리듬으로 채우는 세 라운드',['자유 섀도복싱','리듬 바꾸기','자유 라운드'],'park'],
 ['nfEnd','지구력 6라운드','일정한 속도로 여섯 라운드 이어가기',['리듬 잡기','잽과 이동','원투와 이동','가드와 풋워크','리듬 바꾸기','자유 라운드'],'stamina']
].map(([id,name,desc,focus,photo])=>[id,Object.freeze({id,name,desc,focus,photo,challenge:true,rounds:focus.length,work:180,rest:30})])));

const PROGRAMS=Object.freeze({...ROUTINES,...LESSONS,...CHALLENGES});
const VERSION=1;
const clone=x=>JSON.parse(JSON.stringify(x));
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const initial=()=>({version:VERSION,rev:0,tone:false,active:null,history:[]});
const validInt=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const validText=(x)=>typeof x==='string'&&x.length>0&&x.length<100;
const isTiming=(n,w,s)=>validInt(n,1,12)&&validInt(w,30,300)&&!(w%15)&&validInt(s,0,120)&&!(s%15)&&(n!==1||s===0);
const validMove=x=>typeof x==='string'&&x===x.trim()&&x.length>0&&x.length<=14&&/^[가-힣a-zA-Z0-9 ·+(),.\-]+$/u.test(x)&&/[가-힣a-zA-Z0-9]/.test(x);
const validCombo=a=>Array.isArray(a)&&a.length>0&&a.length<=8&&a.every(validMove);
function getPlanID(key,n,w,s,moves){
 if(!isTiming(n,w,s))return null;
 if(key==='combo')return validCombo(moves)?'mix1:'+JSON.stringify([n,w,s,moves]):null;
 if(key==='timer')return 'timer-'+n+'-'+w+'-'+s;
 const base=Object.hasOwn(PROGRAMS,key)?PROGRAMS[key]:null;
 if(!base||base.challenge&&n!==base.rounds)return null;
 if(n===base.rounds&&w===base.work&&s===base.rest)return key;
 return 'tpl1:'+key+':'+n+':'+w+':'+s;
}
function fitFocus(focus,n,base){
 if(LESSONS[base]){
  if(n===1)return [LESSONS[base].name];
  if(n<focus.length)return Array.from({length:n},(_,i)=>focus[Math.round((focus.length-1)*i/(n-1))]);
 }
 if(n===1&&base==='hook')return ['앞손 훅과 가드 복귀'];
 if(n===1&&base==='road')return ['걷기와 가벼운 조깅'];
 if(n===2&&base==='hook')return ['몸통 회전과 앞손 훅','원투 → 훅 → 가드 복귀'];
 if(n===3&&base==='hook')return ['앞손 훅','원투 → 앞손 훅','훅 후 가드 복귀'];
 if(n>focus.length&&focus.length>2)return [focus[0],...Array.from({length:n-2},(_,i)=>focus[1+i%(focus.length-2)]),focus.at(-1)];
 return Array.from({length:n},(_,i)=>focus[i%focus.length]);
}
function decodePlan(id){
 if(typeof id!=='string'||id.length>310)return null;
 if(id.startsWith('mix1:')){
  try{
   const [n,w,s,moves]=JSON.parse(id.slice(5));
   if(getPlanID('combo',n,w,s,moves)!==id)return null;
   return {id,base:'combo',name:'내 콤보',focus:Array(n).fill(moves.join(' → ')),moves,rounds:n,work:w,rest:s};
  }catch{return null}
 }
 const m=/^tpl1:([a-zA-Z]+):(\d{1,2}):(\d{1,3}):(\d{1,3})$/.exec(id);
 if(!m||!Object.hasOwn(PROGRAMS,m[1]))return null;
 const base=PROGRAMS[m[1]],n=+m[2],w=+m[3],s=+m[4];
 if(getPlanID(m[1],n,w,s)!==id)return null;
 return {...base,id,base:m[1],rounds:n,work:w,rest:s,focus:fitFocus(base.focus,n,base.id)};
}
// Versioned recipes keep the saved duration and mode stable, including after reload.
function cornerPlan(id){
 const m=/^corner1:(flow|react|rival|steps):(5|10|15|30)$/.exec(id);
 if(!m||m[0]!==id)return null;
 const mode=m[1],minutes=Number(m[2]);
 const [rounds,work,rest]=({5:[3,90,15],10:[3,180,30],15:[4,180,60],30:[9,160,45]})[minutes];
 const [name,rows]={
  flow:['연속 훈련',['줄넘기 동작','잽과 풋워크','원투와 가드','회피와 복귀','잽과 이동','자유 섀도','원투와 이동','리듬 바꾸기','맨몸 운동']],
  react:['반응 훈련',['잽과 가드','공격과 회피','동작 섞기','공격과 스텝','가드와 이동','멈춤 신호','긴 조합','짧은 조합','자유 반응']],
  rival:['가상 상대',['상대의 잽','상대의 원투','압박과 이탈','거리 조절','잽과 원투','페인트 구분','상대의 전진','방어와 이동','자유 대응']],
  steps:['풋워크',['앞뒤 이동','좌우 이동','방향 전환','대각선 이동','이동 후 정지','거리 좁히기','좌우와 전진','거리 벌리기','자유 이동']]
 }[mode];
 const route=mode==='flow'?({3:[0,2,8],4:[0,1,2,8],9:[0,1,2,3,4,5,6,7,8]})[rounds]:Array.from({length:rounds},(_,i)=>i);
 return {id,name,coach:mode,minutes,route,rounds,work,rest,focus:route.map(i=>rows[i])};
}

function lookup(id){
 if(typeof id!=='string')return null;
 if(id.startsWith('corner1:'))return cornerPlan(id);
 if(Object.hasOwn(PROGRAMS,id))return PROGRAMS[id];
 if(/^run:(road|lessonroad[abc])$/.test(id)){
  const base=id.slice(4);
  return {...PROGRAMS[base],id,base,stopwatch:true,rounds:0,work:0,rest:0};
 }
 const g=/^timer-(\d{1,2})-(\d{1,3})-(\d{1,3})$/.exec(id);
 if(!g)return decodePlan(id);
 const rounds=+g[1],work=+g[2],rest=+g[3];
 if(rounds<1||rounds>12||work<30||work>300||work%15||rest>120||rest%15||(rounds===1&&rest!==0))return null;
 return {id,name:'복싱 타이머',rounds,work,rest,focus:Array.from({length:rounds},(_,i)=>i===rounds-1?'마지막 라운드':rest?'다음 휴식 '+rest+'초':'연속 라운드')};
}
const hasRoutine=r=>!!lookup(r);
function validateRow(r){
 if(!r||!hasRoutine(r.routine)||!validText(r.id)||!validText(r.date)||Number.isNaN(Date.parse(r.date))||!['full','partial'].includes(r.result))throw Error('bad-record');
 const type=lookup(r.routine);
 if(type.stopwatch){
  if(r.done!==0||r.result!=='full'||!validInt(r.elapsed,1,Number.MAX_SAFE_INTEGER))throw Error('bad-run');
  return r;
 }
 const n=type.rounds;
 if(!validInt(r.done,1,n)||(r.result==='full')!==(r.done===n))throw Error('bad-progress');
 return r;
}
function reconcile(saved,rows){
 const records=new Map(saved.history.map(r=>[r.id,r]));
 for(const r of rows){
  validateRow(r);
  const prior=records.get(r.id);
  if(!prior||(prior.result!=='full'&&(r.result==='full'||r.done>prior.done)))records.set(r.id,r);
 }
 saved.history=Array.from(records.values()).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)||a.id.localeCompare(b.id));
 if(saved.active&&records.has(saved.active.id))saved.active=null;
 return saved;
}
function decode(raw){
 if(raw===null)return initial();
 const d=JSON.parse(raw);
 if(!d||d.version!==VERSION||!validInt(d.rev,1,Number.MAX_SAFE_INTEGER)||typeof d.tone!=='boolean'||!Array.isArray(d.history))throw Error('bad-state');
 const ids=new Set();
 for(const r of d.history){
  validateRow(r);
  if(ids.has(r.id))throw Error('duplicate-history-id');
  ids.add(r.id);
 }
 if(d.active!==null){
  const a=d.active;
  if(a?.phase==='road'){
   if(!validText(a.id)||ids.has(a.id)||!lookup(a.routine)?.stopwatch||a.done!==0||a.left!==0||
    !validInt(a.ms,0,Number.MAX_SAFE_INTEGER)||!(a.since===null||validInt(a.since,0,8640000000000000)))throw Error('bad-run-state');
   return d;
  }
  if(!a||lookup(a.routine)?.stopwatch||!hasRoutine(a.routine)||!validText(a.id)||ids.has(a.id)||!['work','rest'].includes(a.phase))throw Error('bad-active');
  const r=lookup(a.routine), full=(a.phase==='rest'?r.rest:r.work)*1000;
  if(!validInt(a.done,a.phase==='rest'?1:0,r.rounds-1)||!validInt(a.left,1,full))throw Error('bad-active-progress');
 }
 return d;
}
// v1 is pinned to the three built-in challenges. A custom timer is never equivalent.
const gxMap=Object.freeze({JAB:'nfJab',FOOT:'nfFoot',DEFENSE:'nfGuard'});
const gxRows={JAB:['잽만 반복','더블 잽','잽 → 크로스 → 이동'],FOOT:['전진과 후진','스텝 → 잽','이동 → 원투 → 이탈'],DEFENSE:['가드와 이동','슬립 → 크로스','방어 → 카운터']};
function gxPlan(k){
 if(!Object.hasOwn(gxMap,k))return null;
 const p=lookup(gxMap[k]);
 return p&&p.work===180&&p.rest===30&&p.rounds===3&&JSON.stringify(p.focus)===JSON.stringify(gxRows[k])?p:null;
}
function gxZone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{return ''}}
function gxDay(when,zone){
 if(!zone||typeof zone!=='string'||!Number.isFinite(Date.parse(when)))return null;
 try{
  const fields=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(when));
  return ['year','month','day'].map(k=>fields.find(f=>f.type===k).value).join('-')
 }catch{return null}
}
function gxPass(row,k){
 const g=row?.relay;
 return !!(g&&g.v===1&&gxPlan(k)&&g.task===k&&row.routine===gxMap[k]&&row.done===3&&row.result==='full'&&!row.demo&&row.id&&g.completed===3&&g.work===180&&g.rest===30);
}
function gxOrigin(r){return gxPass(r,'JAB')&&r.relay.role==='out'&&r.relay.key===r.id}
function gxInbox(r){return gxPass(r,'JAB')&&r.relay.role==='in'&&r.relay.key===r.id}
function gxPair(s,id){
 const src=s.history.find(r=>r.id===id&&gxOrigin(r));
 const post=s.relayBox?.posts?.find(p=>p.id===id);
 if(!src||!post)return null;
 const key=post.choice,zone=src.relay.zone,first=gxDay(src.date,zone);
 const match=r=>r.relay?.key===id&&r.relay.role==='next'&&r.relay.v===1&&r.relay.task===key&&r.relay.chosen===post.at;
 const rows=key?s.history.filter(match):[];
 const locked=!!(key&&(post.locked||rows.length||match(s.active||{})));
 let completed=null,uncertain=!first||!!(key&&!(Date.parse(post.at)>=Date.parse(src.date))),today=false;
 for(const row of rows){
  if(!gxPass(row,key))continue;
  const day=gxDay(row.date,zone);
  if(!day||!first||!(Date.parse(post.at)>=Date.parse(src.date)&&Date.parse(row.relay.started)>=Date.parse(post.at)&&Date.parse(row.date)>=Date.parse(row.relay.started))){uncertain=true;continue}
  if(day>first){completed=row;break}
  if(day===first)today=true;
 }
 return {src,post,key,completed,uncertain,today,locked};
}
function gxValidBox(box){
 return !box||(box.v===1&&Array.isArray(box.posts)&&box.posts.every(p=>typeof p?.id==='string'&&(p.choice===null||['FOOT','DEFENSE'].includes(p.choice)&&Number.isFinite(Date.parse(p.at)))));
}

const campIDs=Object.freeze(['corner1:react:10','nfFirst','nfJab','corner1:steps:10','nfFoot','nfJab','corner1:rival:10','nfMove','nfGuard','nfFoot','nfFree','corner1:react:10']);
function campIndex(x){
 const i=x?.camp?.step;
 if(x?.camp?.v!==1||x.demo||x.relay||!Number.isInteger(i)||i<0||i>=campIDs.length||x.routine!==campIDs[i])return -1;
 const r=lookup(x.routine);
 return r?.rounds===3&&r.work===180&&r.rest===30?i:-1;
}
function campProgress(state){
 const done=new Set();
 for(const r of state.history)if(r.result==='full'&&r.done===3&&campIndex(r)>=0)done.add(r.camp.step);
 let next=0;while(done.has(next))next++;
 return next;
}
function createApp({storage,key='punch-era-training-v1',mono=()=>performance.now(),wall=()=>new Date(),uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),cue=()=>{}}={}){
 let state=initial(),raw=null,archiveSignature='',running=false,last=0,due=0,left=0,error='',readError=false,initialReadFailed=false,pending=null,notice='',recent=null;
 const MAX_GAP=2000,CHECKPOINT=5000;
 function readArchive(){
  const rows=storage.readRecords?.()??[];
  return {rows,sig:JSON.stringify(rows)};
 }
 function load(){
  try{raw=storage.getItem(key);const archive=readArchive();state=reconcile(decode(raw),archive.rows);archiveSignature=archive.sig;readError=false;error='';}
  catch{readError=true;initialReadFailed=true;error='저장된 기록을 읽을 수 없어 훈련을 시작할 수 없어요. 기존 기록은 덮어쓰지 않았어요. 이 브라우저에서 파일을 다시 열어 주세요.';}
  left=state.active?.left??0;
  running=!!(state.active?.phase==='road'&&state.active.since!==null);
 }
 load();
 function sound(kind){if(!state.tone)return;try{cue(kind);}catch{}}
 function conflict(){
  readError=true;error='다른 탭에서 기록이 바뀌었어요. 다른 탭을 닫은 뒤 이 화면을 새로 열어 주세요.';running=false;pending=null;
 }
 function refreshStored(){
  if(readError)return false;
  try{
   const head=storage.getItem(key),archive=readArchive();
   if(head===raw&&archive.sig===archiveSignature)return false;
   if(running||pending||state.active||(raw!==null&&head===null)){conflict();return true;}
   const saved=reconcile(decode(head),archive.rows);
   raw=head;archiveSignature=archive.sig;state=saved;left=saved.active?.left??0;running=!!(saved.active?.phase==='road'&&saved.active.since!==null);recent=null;notice='';return true;
  }catch{
   readError=true;error='저장 공간을 다시 확인할 수 없어요. 기존 기록은 덮어쓰지 않았어요.';running=false;pending=null;return true;
  }
 }
 function write(next,onDone,recordToArchive=null){
  if(readError)return false;
  let archived=false;
  try{
   if(storage.getItem(key)!==raw){conflict();return false;}
   next.rev=state.rev+1;
   const serialized=JSON.stringify(next);
   if(recordToArchive&&storage.putRecord){
    storage.putRecord(recordToArchive);
    archived=true;
    archiveSignature=readArchive().sig;
   }
   storage.setItem(key,serialized);raw=serialized;state=next;pending=null;error='';
  }catch{
   if(!archived){
    // If an unrelated setting failed during a run, preserve the pause that
    // the error screen imposes. Don't restore an old running anchor later.
    if(running&&state.active?.phase==='road'&&next.active?.since!=null){
     next.active.ms=elapsedMs();
     next.active.since=null;
    }
    pending={next,onDone,recordToArchive};running=false;
    error='저장하지 못했어요. 기록은 추가되지 않았어요. 다시 저장해 주세요.';return false;
   }
   // Completion is already durable; never ask to save it twice.
   state=next;pending=null;running=false;readError=true;
   error='훈련 기록은 저장됐어요. 새 훈련을 시작하기 전에 화면을 다시 열어 주세요.';
  }
  onDone?.();return true;
 }
 const safe=()=>!readError&&!pending;
 function checkpoint(){
  if(!state.active||!safe())return false;
  const s=clone(state);s.active.left=Math.max(1,Math.ceil(left));
  return write(s,()=>{due=mono()+CHECKPOINT;});
 }
 // An open run persists one wall-clock anchor. Hidden pages need no interval or background audio.
 function elapsedMs(a=state.active,now=+wall()){
  if(a?.phase!=='road')return 0;
  // Keep the display at the requested pause/stop time through repeated retries.
  if(pending&&a===state.active)return pending.next.active?.ms??(pending.recordToArchive?.elapsed??0)*1000;
  return a.ms+(a.since===null?0:Math.max(0,now-a.since));
 }
 function openRun(routine){
  const next=clone(state);
  next.active={id:uid(),routine,done:0,phase:'road',left:0,ms:0,since:+wall()};
  const began=()=>{running=!readError;left=0;recent=null;notice='';sound('start')};
  return write(next,began);
 }
 function changeRun(on){
  const next=clone(state),a=next.active;
  a.ms=elapsedMs(a);a.since=on?+wall():null;
  return write(next,()=>{running=on;notice=on?'':'일시정지';});
 }
 function finishRun(){
  if(!safe()||state.active?.phase!=='road')return false;
  const next=clone(state),a=next.active,at=wall(),elapsed=Math.floor(elapsedMs(a,+at)/1000);
  running=false;next.active=null;
  if(!elapsed)return write(next,()=>{left=0;recent=null;notice='1초 미만은 저장하지 않아요.'});
  const row={id:a.id,routine:a.routine,done:0,result:'full',elapsed,date:at.toISOString()};
  next.history.push(row);
  return write(next,()=>{left=0;recent=row;notice='로드워크를 저장했어요.';sound('complete')},row);
 }
 // Persist only explicit actions. A partner's identity or delivery status cannot be inferred.
 function relay(action,id,choice,expected){
  if(!safe()||running||!gxValidBox(state.relayBox))return false;
  const next=clone(state),box=next.relayBox??={v:1,posts:[],keep:false};
  if(action==='keep')box.keep=true;
  else if(action==='remove')box.keep=false;
  else{
   const src=state.history.find(r=>r.id===id&&gxOrigin(r));
   if(!src)return false;
   const current=gxPair(state,id);
   if(action==='open'){
    if(current)return true;
    box.posts.push({id,choice:null,at:null,locked:false});
   }else if(action==='choose'){
    if(!current||current.completed||current.locked||current.post.at!==expected||!['FOOT','DEFENSE'].includes(choice)||!gxPlan(choice))return false;
    if(current.key===choice)return true;
    const p=box.posts.find(p=>p.id===id);
    p.choice=choice;p.at=wall().toISOString();
   }else return false;
  }
  return write(next,()=>{notice=''});
 }
 function linkRelay(next,shared){
  const a=next.active,req=shared?.relay;
  const task=Object.keys(gxMap).find(k=>gxMap[k]===a.routine);
  if(!req&&task!=='JAB')return true;
  if(!gxPlan(task))return !req;
  const role=req?.role??'out',g={role,key:a.id,task,started:wall().toISOString(),v:1,work:180,rest:30};
  if(!['ko','en','ja'].includes(req?.lang)&&req)return false;
  if(req)g.lang=req.lang;
  if(role==='next'){
   if(!gxValidBox(next.relayBox))return false;
   const pair=gxPair(state,req.key);
   if(!pair||pair.completed||pair.key!==task||pair.post.at!==req.chosen)return false;
   g.key=req.key;g.chosen=req.chosen;
   next.relayBox.posts.find(p=>p.id===req.key).locked=true;
  }else if(task!=='JAB'||!['out','in'].includes(role))return false;
  a.relay=g;return true;
 }

 function start(routine,shared){
  if(!safe()||state.active||!hasRoutine(routine))return false;
  if(lookup(routine).stopwatch)return openRun(routine);
  const next=clone(state);next.active={id:uid(),routine,done:0,phase:'work',left:lookup(routine).work*1000};
  if(shared?.camp){
   next.active.camp={v:1,step:shared.camp.step};
   const idx=campIndex(next.active);
   if(shared.relay||idx<0||idx>campProgress(state))return false;
  }else if(!linkRelay(next,shared))return false;
  if(shared&&lookup(routine).moves&&[800,1200,2000].includes(shared.beat)&&[0,5,10,15].includes(shared.prep)){
   next.active.comboBeat=shared.beat;next.active.comboPrep=shared.prep;
  }
  return write(next,()=>{left=next.active.left;notice='';recent=null;});
 }
 function useTimer(visible=true){
  if(!safe()||!state.active||running||!visible)return false;
  try{if(storage.getItem(key)!==raw){conflict();return false;}}
  catch{readError=true;error='저장 공간에 접근할 수 없어요. 같은 브라우저에서 다시 열어 주세요.';return false;}
  if(state.active.phase==='road')return changeRun(true);
  running=true;last=mono();due=last+CHECKPOINT;notice='';sound(state.active.phase==='rest'?'rest':'start');return true;
 }
 function pause(reason='잠시 멈췄어요. 준비되면 이어서 시작해.') {
  if(!running)return false;
  if(state.active?.phase==='road')return safe()&&changeRun(false);
  running=false;notice=reason;checkpoint();return true;
 }
 function record(s,result){
  const a=s.active;
  const row={id:a.id,routine:a.routine,done:a.done,result,date:wall().toISOString()};
  if(campIndex(a)>=0)row.camp={...a.camp};
  if(a.relay){
   row.relay={...a.relay,completed:a.done,zone:gxZone()};
   if(row.relay.role==='in'&&result==='full'&&s.relayBox?.v===1)s.relayBox.keep=false;
  }
  if(a.comboBeat&&lookup(a.routine).moves){row.comboBeat=a.comboBeat;row.comboPrep=a.comboPrep}
  s.history.push(row);s.active=null;return row;
 }
 function finishPartial(){
  if(!safe()||running||!state.active||state.active.phase==='road')return false;
  const next=clone(state);
  if(next.active.done<1){next.active=null;return write(next,()=>{left=0;notice='완료한 라운드가 없어 기록은 남기지 않았어요.';recent=null;});}
  const row=record(next,'partial');return write(next,()=>{left=0;recent=row;notice='완료한 라운드만 기록했어요.';},row);
 }
 function finishPhase(overrun){
  const next=clone(state),a=next.active,r=lookup(a.routine);
  if(a.phase==='work'){
   a.done++;
   if(a.done===r.rounds){
    const row=record(next,'full');
    running=false;
    return write(next,()=>{left=0;recent=row;notice='훈련을 기록했어요.';sound('complete');},row);
   }
   a.phase=r.rest?'rest':'work';a.left=(r.rest||r.work)*1000;
  }else{a.phase='work';a.left=r.work*1000;}
  // Each phase is at least 15s, so a valid tick (at most 2s) can cross
  // just one boundary. Keep fractional milliseconds only in the live clock.
  const remaining=a.left-overrun;
  a.left=Math.ceil(remaining);
  return write(next,()=>{
   left=remaining;
   if(running){due=last+CHECKPOINT;sound(a.phase==='rest'?'rest':'start');}
  });
 }
 function tick({visible=true}={}){
  if(!running||!safe()||!state.active)return false;
  if(state.active.phase==='road')return true;
  const t=mono(),delta=t-last;
  if(!visible||delta<0||delta>MAX_GAP)return pause('화면이 떠 있는 동안만 시간을 세요. 준비되면 이어서 시작해.');
  if(delta===0)return false;
  const overrun=delta-left;
  left=Math.max(0,left-delta);last=t;
  if(overrun>=0)return finishPhase(overrun);
  if(t>=due)return checkpoint();
  return true;
 }
 function retry(){
  if(readError||!pending)return false;
  const p=pending;
  // A failed start or resume takes effect only once the write succeeds.
  if(p.next.active?.phase==='road'&&p.next.active.since!==null)p.next.active.since=+wall();
  return write(p.next,p.onDone,p.recordToArchive);
 }
 function setTone(){
  if(!safe())return false;
  const next=clone(state);next.tone=!next.tone;
  return write(next,()=>{if(next.tone)sound('start');});
 }
 function snapshot(){
  const a=state.active;
  return {state:clone(state),elapsed:Math.floor(elapsedMs(a)/1000),running,left:a?Math.ceil(left/1000):0,hasTime:a?left<(a.phase==='rest'?lookup(a.routine).rest:lookup(a.routine).work)*1000:false,error,initialReadFailed,retryable:!!pending,startRetryRoutine:!a?pending?.next.active?.routine??null:null,notice,recent:recent?clone(recent):null,unlocked:state.history.some(h=>h.result==='full')};
 }
 function clock(){const a=state.active;return {running,elapsed:Math.floor(elapsedMs(a)/1000),remainingMs:a?Math.max(0,left):0,left:a?Math.ceil(left/1000):0,phase:a?.phase??null,done:a?.done??0,tone:state.tone,error:!!error};}
 return {relay,start,useTimer,pause,finishRun,finishPartial,tick,retry,setTone,snapshot,clock,refreshStored};
}
const Punch={campIDs,campIndex,campProgress,gxPair,gxPlan,gxOrigin,gxInbox,gxPass,gxDay,gxValidBox,ROUTINES,LESSONS,PROGRAMS,CHALLENGES,createApp,dayKey,lookup,getPlanID,validMove,validCombo};
if(typeof module!=='undefined'&&module.exports)module.exports=Punch;else globalThis.Punch=Punch;
})();