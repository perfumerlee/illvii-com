# ILLVII 공개 문서 운영 기준
기준일: 2026-12-26 (KST)

- 대표 주소는 https://illvii.com/ 및 /guide/ 이하 기존 주소를 유지한다. 가이드마다 첫 문단의 핵심 정의, 기준 단위/범위, 작성 주체, 수정일, 관련 가이드를 유지한다.
- 가격의 거래 기준은 공개 Apps Script config와 서버 검증이다. /guide/development-cost/ 및 /guide/fragrance-development/에는 날짜를 명시한 참고 금액만 게시한다. 기성 1도·4도는 현재 실시간 config 재확인 전이므로 개별 가격을 새로 단정하지 않는다.
- 가격 변경 후 `python3 _seo/sync_public_prices.py`로 차이를 확인하고 `--apply`로 두 정적 가이드 및 sitemap의 실제 변경일을 동기화한다. API에 없는 디자인·제작관리 단가/제공 범위가 변경되면 메인 화면과 계산기, 가격/디자인 가이드를 함께 수정한다. 각 변경은 git diff를 검토하고 커밋한다. 자동 배포 스케줄은 설정하지 않았다.
- 문서 내용의 의미 있는 변화가 있을 때만 sitemap lastmod와 해당 문서의 날짜 및 JSON-LD dateModified를 변경한다. 이전 버전은 Git 이력으로 관리하며 복제 문서를 새 주소에 게시하지 않는다.
- robots.txt에서 검색 접근을 허용한다. 기존 학습 크롤링 정책은 변경하지 않았다. llms.txt는 링크 인덱스의 실험적 보조 수단이다.
- 사이트맵에는 현재 유효한 대표 문서만 포함한다. 예전 서비스 정책은 noindex 표시를 유지하며 재인용을 피한다. 미리보기는 이미 noindex.
- 고객 연락처, 브리프, 상담 이력, 내부 원가·처방·공급처를 공개 문서 및 구조화 데이터에 넣지 않는다.
- 배포 이후 `python3 _seo/submit_indexnow.py https://illvii.com/guide/development-cost/`처럼 변경한 URL만 제출할 수 있다. 구글은 Search Console에서 별도 등록한다. IndexNow 키는 공개 소유증명 파일이며 보안 토큰이 아니다.
- 월 1회 Search Console/Naver/Bing의 색인·노출 및 Bing AI Performance(사용 가능 시)를 확인한다. 동일 질문으로 AI 답변의 출처 URL, 가격 기준일, 서비스 범위가 정확한지 비교한다.
