# 📰 거짓말이 현실이 되는 신문사 (The Fabrication Press v2)

1920년대 느와르 도시를 배경으로 **저주받은 윤전기**를 운영하는 7일 전략 내러티브 게임입니다.  
**GitHub + Streamlit Community Cloud**에서 Node.js 빌드 없이 즉시 배포할 수 있도록 처음부터 새롭게 구성했습니다.

## ✨ v2 주요 개선 사항
- **상세 시작 설명서(신임 편집장 오리엔테이션) 화면 추가:** 게임 시작 시 4개 탭(하루 4단계 흐름 / 지면 슬롯 & 카드 / 자원 & 6종 엔딩 / 핵심 생존 전략)으로 규칙을 한눈에 익힌 뒤 출근할 수 있으며, 플레이 중에도 언제든 다시 열 수 있습니다.
- **4단계 진행 표시 바 & 특종 도감:** 현재 하루의 진행 단계와 15종 고유 콤보 발견 현황을 실시간으로 확인합니다.
- **직관적인 카드 배치:** 클릭 자동 배치, 슬롯 지정 배치, 드래그 앤 드롭을 모두 지원합니다.
- **Streamlit 해상도 대응:** 사이드바에서 게임 화면 높이(px)를 자유롭게 조절할 수 있습니다.

## 📁 프로젝트 구조
```text
fabrication-press-v2/
├── app.py                   # Streamlit 메인 엔트리포인트
├── requirements.txt         # streamlit>=1.36.0
├── .streamlit/config.toml   # 1920년대 신문지 컬러 테마
├── game_data/
│   ├── __init__.py
│   ├── cards.py             # 주어(12), 사건(12), 어조(4), 팩트(10)
│   ├── crises.py            # 7일 도시 위기 시나리오
│   └── combos.py            # 고유 시너지 콤보 15종 & 원숭이 손 템플릿
└── web/
    ├── styles.css           # 느와르 신문지 CSS, 노이즈/진동/스탬프 애니메이션
    ├── sound.js             # Web Audio API 절차적 효과음
    ├── illustrations.js     # 12종 흑백 판화 인라인 SVG
    ├── engine.js            # 현실 조작·원숭이 손 판정 순수 엔진
    └── app.js               # 시작 설명 화면, 지면 편집, 아카이브, 엔딩 UI
```

## 💻 로컬 실행
```bash
pip install -r requirements.txt
streamlit run app.py
```

## 🚀 GitHub + Streamlit Community Cloud 배포
1. 이 폴더 안의 모든 파일을 새 GitHub 저장소 루트에 Push합니다.
2. [Streamlit Community Cloud](https://share.streamlit.io/)에서 해당 저장소의 `main` 브랜치, 메인 파일 `app.py`를 지정해 **Deploy**합니다.
