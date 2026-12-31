// 방 안 팻말, 쪽지 제목, 단추에 그리는 글자의 영어. kit.js의 text()가 그릴 때 저절로 바꾸고, 길면 글자를 줄인다
export const SIGNS = {
  '비가': 'Once the Rain', '그치면': 'Lets Up', '비가 그치면': 'Once the Rain Lets Up', '다음 책': 'The next book',
  '연체 안내': 'OVERDUE', '모퉁이 고서점': 'The Corner Bookshop', '비 오는 날에만 엽니다': 'Open only on rainy days', '책장 사이로 뛰지 마세요': 'No running, please', '이달의 책': 'Book of the month',
  '비밀 문 여는 법': 'How to open the secret door', '고양이를 따라가렴': 'Follow the cat', '셋째 책장 꼭대기': 'Top of the third case', '앞뒤로 돌려 꽂아': 'Turn them front to back', '달과 사다리를 이을 것': 'Join moon and ladder', '높은 서가 안내': 'The Tall Shelves',
  '모퉁이 인쇄': 'CORNER PRESS', '활자는 거꾸로,': 'Type goes backwards,', '종이는 바로': 'paper comes out right', '본보기': 'Sample', '새로 묶은 책': 'NEW BOOK', '책 승강기': 'BOOK LIFT', '위에서 보면 그림, 아래에서 보면 얼룩': 'A picture from above, a stain from below', '고래는 바다 어딘가에': 'The whale is somewhere at sea',
  '여섯 살': 'Age 6', '일곱 살': 'Age 7', '여덟 살': 'Age 8', '아홉 살': 'Age 9', '열 살': 'Age 10', '책 속의 책방': 'The Shop in a Book', '비가 그치는': 'Lay them out', '차례대로': 'in the order', '그림을': 'the rain', '놓아 줄래?': 'lets up?',
  '뒤집어': 'FLIP ME', '백하진 시계 공방': 'Baek Hajin Clocks', '여는 시각 아침 아홉 시 반': 'Opens at half past nine', '고장 난 시간도 고칩니다': 'We even repair broken time', '설계도 제 십이호': 'Plan No. 12', '이 새는 가게 문': 'This bird sings only', '여는 시각에만 운다': 'when the shop opens', '아홉 시 반': 'Half past nine',
  '기계실 수칙': 'Machine room rules', '승강기': 'LIFT', '추': 'WEIGHT', '압력': 'PRESSURE', '앞': 'FRONT', '옆': 'SIDE', '위': 'TOP',
  '묘': 'Rabbit', '진': 'Dragon', '사': 'Snake', '오': 'Horse', '미': 'Sheep', '신': 'Monkey', '유': 'Rooster', '동지': 'Winter', '입춘': 'Thaw', '춘분': 'Spring', '입하': 'May', '하지': 'Summer', '시각': 'HOUR', '절기': 'SEASON',
  '집': 'HOME', '도': 'Do 1', '개': 'Gae 2', '윷': 'Yut 4', '모': 'Mo 5', '무겸': 'Mugyeom', '달임': 'Dalim', '정우': 'Jeongu', '옥분': 'Okbun', '연이': 'Yeoni', '족보': 'Family tree',
  '한결': 'Hangyeol', '나래': 'Narae', '도윤': 'Doyun', '은호': 'Eunho', '선장': 'Captain', '정원사': 'Gardener', '기관사': 'Engineer', '의사': 'Doctor', '승무원': 'CREW',
  '태양 날개': 'SOLAR WINGS', '목표': 'TARGET', '지금': 'NOW', '공구': 'TOOLS', '생활관': 'QUARTERS', '여는 법': 'How to open', '구조선': 'RESCUE SHIP', '구조 신호': 'DISTRESS SIGNAL', '교대표': 'Night watch', '비밀': 'Secret', '온실': 'GREENHOUSE', '구슬 놀이': 'MARBLE GAME',
  '가볍다': 'LIGHT', '무겁다': 'HEAVY', '상추': 'Lettuce', '콩': 'Bean', '토마토': 'Tomato', '빛 섞기': 'Mixing light', '콩에게': 'To Bean', '작업실': 'WORKSHOP', '심부름꾼': 'ERRAND BOT', '출발': 'GO', '카드 쓰는 법': 'Using the cards', '전지': 'BATTERY', '마음': 'HEART', '기억': 'MEMORY', '전망실': 'OBSERVATORY',
  '별 보는 법': 'Reading the stars', '높이': 'HEIGHT', '촘촘함': 'COUNT', '밀기': 'SHIFT', '신호 없음': 'NO SIGNAL', '좌석 고정': 'SEAT LOCK',
  '입장권': 'TICKET', '문 그림 ①': 'Door sketch ①', '문 그림 ②': 'Door sketch ②', '문 그림 ③': 'Door sketch ③', '문 그림 ④': 'Door sketch ④', '나가는 문': 'Exit', '어젯밤 이곳': 'Here, last night', '금실은 어디로 가는가': 'Where Does the Golden Thread Go?', '넣고 나서': 'After the ticket', '초상화의 방': 'Room of Portraits', '초대장': 'Invitation', '아침 바다': 'Morning Sea', '로비': 'Lobby',
  '눈길': 'Glances', '두 마음': 'Two Minds', '찾습니다': 'MISSING', '이 사람은 누구인가': 'Who Is This Person?', '조각의 방': 'Room of Sculptures', '세 구멍': 'Three holes', '기울지 않는 다섯': 'Five in Balance', '모빌': 'Mobile', '두 얼굴의 구슬': 'Beads with Two Faces', '숨은 그림 둘': 'Two Hidden Pictures', '복원실': 'Restoration Room',
  '금으로 이은 꽃병': 'Vase Mended with Gold', '할머니': 'Grandmother', '원본': 'Original', '내가 찍은 것': 'My print', '찍기': 'PRINT', '판화 찍기': 'Printing', '조각 무대': 'Little Theater', '할머니의 마지막 그림': 'Grandmother’s Last Painting', '빛나는 물감 자리': 'Glowing paint here'
};
