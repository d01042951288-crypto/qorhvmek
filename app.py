"""
거짓말이 현실이 되는 신문사 (THE FABRICATION PRESS)
Streamlit Community Cloud & GitHub 배포용 메인 앱
"""

from pathlib import Path
import json
import streamlit as st
import streamlit.components.v1 as components

from data import (
    SUBJECT_CARDS,
    EVENT_CARDS,
    TONE_CARDS,
    FACT_CARDS,
    CRISES,
    CURATED_COMBOS,
    FALLBACK_TEMPLATES,
)

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


def load_text(filename: str) -> str:
    return (STATIC_DIR / filename).read_text(encoding="utf-8")


@st.cache_data(show_spinner=False)
def build_game_html() -> str:
    """Python 데이터 모듈과 정적 프론트엔드 자산을 단일 HTML로 조립합니다."""
    game_data = {
        "subjects": SUBJECT_CARDS,
        "events": EVENT_CARDS,
        "tones": TONE_CARDS,
        "facts": FACT_CARDS,
        "crises": CRISES,
        "combos": CURATED_COMBOS,
        "fallback": FALLBACK_TEMPLATES,
    }
    serialized_data = json.dumps(game_data, ensure_ascii=False).replace("</", "<\\/")

    styles_css = load_text("styles.css")
    sound_js = load_text("sound.js")
    illustrations_js = load_text("illustrations.js")
    engine_js = load_text("engine.js")
    app_js = load_text("app.js")

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>거짓말이 현실이 되는 신문사 | THE FABRICATION PRESS</title>
  <style>{styles_css}</style>
</head>
<body>
  <div id="app"></div>
  <script>window.__GAME_DATA__ = {serialized_data};</script>
  <script>{sound_js}</script>
  <script>{illustrations_js}</script>
  <script>{engine_js}</script>
  <script>{app_js}</script>
</body>
</html>
"""


def main() -> None:
    st.set_page_config(
        page_title="거짓말이 현실이 되는 신문사 | The Fabrication Press",
        page_icon="📰",
        layout="wide",
        initial_sidebar_state="collapsed",
    )

    # Streamlit 기본 여백/헤더를 최소화하여 신문 편집 데스크에 몰입할 수 있도록 스타일링
    st.markdown(
        """
        <style>
          #MainMenu {visibility: hidden;}
          footer {visibility: hidden;}
          header[data-testid="stHeader"] {background: transparent; height: 2.2rem;}
          .block-container {
            padding-top: 0.4rem !important;
            padding-bottom: 0.2rem !important;
            padding-left: 0.5rem !important;
            padding-right: 0.5rem !important;
            max-width: 100% !important;
          }
          iframe {
            border: none !important;
            width: 100% !important;
          }
        </style>
        """,
        unsafe_allow_html=True,
    )

    with st.sidebar:
        st.title("📰 편집장 수첩")
        st.caption("THE FABRICATION PRESS · Streamlit Edition")
        st.markdown("---")
        st.markdown(
            f"""
            **로드된 게임 데이터**
            - 주어 카드: `{len(SUBJECT_CARDS)}장`
            - 사건 카드: `{len(EVENT_CARDS)}장`
            - 어조 카드: `{len(TONE_CARDS)}장`
            - 팩트 카드: `{len(FACT_CARDS)}장`
            - 7일 도시 위기: `{len(CRISES)}건`
            - 고유 시너지 콤보: `{len(CURATED_COMBOS)}종`
            """
        )
        st.markdown("---")
        st.info(
            "팁: `data/` 폴더의 Python 파일(`cards.py`, `crises.py`, `combos.py`)을 수정해 "
            "GitHub에 푸시하면 Streamlit 앱에 즉시 반영됩니다."
        )
        if st.button("🔄 앱 캐시 새로고침", use_container_width=True):
            st.cache_data.clear()
            st.rerun()

    html_content = build_game_html()
    components.html(html_content, height=1040, scrolling=True)


if __name__ == "__main__":
    main()
