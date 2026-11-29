# 📰 거짓말이 현실이 되는 신문사 (The Fabrication Press)

1920년대 느와르 도시를 배경으로, **신문 1면에 인쇄한 기사가 다음 날 현실이 되는 저주받은 윤전기**를 운영하는 전략 내러티브 게임입니다.  
**GitHub + Streamlit Community Cloud**에서 별도의 Node.js 빌드 과정 없이 즉시 배포·구동할 수 있도록 구성했습니다.

---

## 📁 프로젝트 구조

```text
fabrication-press-streamlit/
├── app.py                   # Streamlit 메인 엔트리포인트
├── requirements.txt         # Python 의존성 (streamlit)
├── .streamlit/
│   └── config.toml          # 1920년대 신문지 컬러 테마 설정
├── data/
│   ├── __init__.py
│   ├── cards.py             # 주어(12), 사건(12), 어조(4), 팩트(10) 데이터
│   ├── crises.py            # 7일간 도시 위기 시나리오
│   └── combos.py            # 고유 시너지 콤보 14종 & 원숭이 손 템플릿
└── static/
    ├── styles.css           # 느와르 신문지 타이포그래피, 노이즈 텍스처, 진동/스탬프 애니메이션
    ├── sound.js             # Web Audio API 절차적 효과음 (타자기/종이/윤전기/도장)
    ├── illustrations.js     # 11종 1920년대 흑백 판화 인라인 SVG
    ├── engine.js            # 현실 조작·원숭이 손 판정 순수 엔진
    └── app.js               # 지면 편집, 드래그 앤 드롭, 아카이브, 튜토리얼, 6종 엔딩
```

---

## 💻 로컬 실행 방법

```bash
pip install -r requirements.txt
streamlit run app.py
```

브라우저에서 자동으로 `http://localhost:8501` 이 열리며 게임을 바로 플레이할 수 있습니다.

---

## 🚀 GitHub + Streamlit Community Cloud 무료 배포 가이드

1. GitHub에 새 저장소(Repository)를 생성합니다. (예: `fabrication-press`)
2. 이 폴더의 모든 파일(`app.py`, `requirements.txt`, `.streamlit/`, `data/`, `static/`)을 저장소 루트에 업로드(Push)합니다.
   ```bash
   git init
   git add .
   git commit -m "Initial commit: The Fabrication Press"
   git branch -M main
   git remote add origin https://github.com/<본인아이디>/<저장소이름>.git
   git push -u origin main
   ```
3. [Streamlit Community Cloud](https://share.streamlit.io/)에 GitHub 계정으로 로그인합니다.
4. **Create app → Yup, I have an app** 선택 후 아래 항목을 입력합니다.
   - **Repository:** `<본인아이디>/<저장소이름>`
   - **Branch:** `main`
   - **Main file path:** `app.py`
5. **Deploy!** 버튼을 클릭하면 약 1분 뒤 공개 URL(`https://...streamlit.app`)이 생성됩니다.

---

## 🛠 콘텐츠 확장 방법

`data/` 폴더의 Python 데이터만 수정해도 새로운 카드·위기·콤보를 손쉽게 추가할 수 있습니다.
- `data/cards.py`: 새로운 주어/사건/팩트 카드 추가
- `data/combos.py`: `subjectId`와 `eventId` 조합의 블랙 코미디 고유 콤보 추가
- `data/crises.py`: 일차별 도시 위기 및 보상/페널티 밸런스 조정
