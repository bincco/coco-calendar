# coco-calendar

코코캘린더: 업무용·개인용 Windows 캘린더

## 설치
Releases에서 `CocoCalendar-Setup.exe`를 내려받아 실행합니다.
"Windows의 PC 보호" 창이 뜨면 추가 정보 → 실행을 누릅니다.

## 주요 기능
- 일정, 반복, 알람, 체크리스트, 사진·그림 첨부
- D-day, 검색, 업무/개인 구분, 다크 모드
- 항상 위에 뜨는 플로팅 창
- 백업·복원, 자동 업데이트

## 새 버전 올리기
1. `package.json`의 `version`을 올립니다.
2. `npm install` 후 `npm run build`를 실행합니다.
3. 같은 번호의 태그(예: `v1.1.1`)로 Release를 만들고 `dist`의 아래 파일을 올립니다.
   - `CocoCalendar-Setup.exe`
   - `CocoCalendar-Setup.exe.blockmap`
   - `latest.yml`
