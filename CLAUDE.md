# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

잉크 단가 계산기 — 잉크 연구원 1인 전용 단독 실행 웹앱. 서버·로그인 없음. 모든 데이터는 브라우저 localStorage에 저장.

원재료별 투입 비율(%)과 kg당 단가를 입력하면 잉크 1 kg당 원재료비를 THB·KRW·USD로 즉시 산출한다.

## 명령어

```bash
npm run dev       # 개발 서버 시작 (Vite, http://localhost:5173)
npm run build     # 프로덕션 빌드 → dist/
npm run preview   # 빌드 결과물 로컬 미리보기
```

## 기술 스택

- **React 19 + Vite** — SPA, 빌드 도구
- **localStorage** — 유일한 저장 방식 (서버 없음)
- **frankfurter.app API** — 무료 환율 조회 (THB 기준, 하루 1회 캐시)

## 아키텍처

### 화면 구성 (7개 뷰)

| 뷰 | 경로(상태 기반) | 특이사항 |
|---|---|---|
| 홈 | `home` | 최근 계산 결과 3건 |
| 원재료 관리 | `materials` | 클릭 시 가격 이력 패널 |
| 잉크 조성 관리 | `formulas` | **비밀번호 잠금** (세션 내 1회 인증) |
| 단가 계산 | `calculate` | 조성 선택 → 환율 확인 → 계산 |
| 계산 결과 | `result` | 원재료별 기여금액 내역 포함 |
| 계산 이력 | `history` | 날짜·잉크명 목록 |
| 설정 | `settings` | 비밀번호 변경, JSON 내보내기/불러오기, 전체 초기화 |

라우터 라이브러리 없이 상태(`currentView`)로 화면 전환.

### localStorage 키

| 키 | 내용 |
|---|---|
| `ink_materials` | 원재료 배열 |
| `ink_price_history` | 가격 이력 배열 |
| `ink_formulas` | 잉크 조성 배열 (인코딩 저장) |
| `ink_results` | 계산 결과 이력 배열 |
| `ink_fx_cache` | 환율 캐시 (`{base, rates, fetched_at}`) |
| `ink_settings` | 비밀번호 해시, 앱 설정 |

### 데이터 모델 (핵심 필드만)

```js
// material: { id, name, currency, created_at }
// price_history: { id, material_id, price_per_kg, currency, effective_date }
// formula: { id, name, factory:"태국", ingredients:[{material_id, ratio_pct}], updated_at }
// result: { id, formula_snapshot, calc_date, cost_thb, cost_krw, cost_usd, exchange_rates, rate_date }
// fx_cache: { base:"THB", rates:{USD,KRW,EUR,JPY}, fetched_at }
```

### 계산 로직

1. 각 원재료의 최신(또는 선택 시점) 가격을 환율 적용해 THB로 환산
2. `ratio_pct / 100 * price_thb` 합산 → 잉크 1 kg당 THB 단가
3. 환율 적용하여 KRW·USD 동시 표시
4. 투입 비율 합 ≠ 100%이면 계산 불가

### 환율 처리

- 계산 시작 시 `frankfurter.app`에서 `THB` 기준 환율 조회
- 당일 `fetched_at` 있으면 캐시 재사용, 2일 이상 경과 시 주황 경고
- API 실패 시 수동 입력 폼으로 전환

## 주요 제약사항

- **공장 고정**: "태국 공장" 단일값 (복수 공장 UI 불필요)
- **단위 고정**: 모든 원재료 kg 기준
- **조성 비밀번호**: 세션 내 1회 인증 후 유지, 분실 시 재설정 허용(복구 절차 없음)
- **결과 이력**: 무제한 저장 (용량 초과 안내 없음)
- **범위 밖**: 서버, 다중 사용자, 재고 관리, PDF/Excel 출력, 인건비·설비비
