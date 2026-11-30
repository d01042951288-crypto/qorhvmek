"""
거짓말이 현실이 되는 신문사 (THE FABRICATION PRESS) v2
GitHub + Streamlit Community Cloud 배포용 메인 앱
"""

from pathlib import Path
import json
import streamlit as st
import streamlit.components.v1 as components

from game_data import (
    SUBJECT_CARDS,
    EVENT_CARDS,
    TONE_CARDS,
    FACT_CARDS,
    CRISES,
    CURATED_COMBOS,
    FALLBACK_ENGINE_DATA,
)

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"


def read_web_asset(filename: str) -> str:
    return (WEB_DIR / filename).read_text(encoding="utf-8")


def build_game_document() -> str:
    payload = {
        "subjects": SUBJECT_CARDS,
        "events": EVENT_CARDS,
        "tones": TONE_CARDS,
        "facts": FACT_CARDS,
        "crises": CRISES,
        "combos": CURATED_COMBOS,
        "fallback": FALLBACK_ENGINE_DATA,
    }
    serialized = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")

    styles = read_web_asset("styles.css")
    sound_js = read_web_asset("sound.js")
    illustrations_js = read_web_asset("illustrations.js")
    engine_js = read_web_asset("engine.js")
    app_js = read_web_asset("app.js")

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>거짓말이 현실이 되는 신문사 | THE FABRICATION PRESS</title>
  <style>{styles}</style>
</head>
<body>
  <div id="app"></div>
  <script>window.__GAME_DATA__ = {serialized};</script>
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

    st.markdown(
        """
        <style>
          #MainMenu {visibility: hidden;}
          footer {visibility: hidden;}
          header[data-testid="stHeader"] {background: transparent; height: 2.2rem;}
          .block-container {
            padding: 0.35rem 0.5rem 0.2rem 0.5rem !important;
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
        st.title("📰 편집국 설정")
        st.caption("THE FABRICATION PRESS v2")
        frame_height = st.slider(
            "게임 화면 높이 (px)",
            min_value=820,
            max_value=1400,
            value=1060,
            step=40,
            help="모니터 해상도에 맞춰 화면 높이를 조절할 수 있습니다.",
        )
        st.markdown("---")
        st.markdown(
            f"""
            **로드된 콘텐츠 현황**
            - 주어 카드: `{len(SUBJECT_CARDS)}장`
            - 사건 카드: `{len(EVENT_CARDS)}장`
            - 어조 카드: `{len(TONE_CARDS)}장`
            - 팩트 카드: `{len(FACT_CARDS)}장`
            - 7일 도시 위기: `{len(CRISES)}건`
            - 고유 시너지 콤보: `{len(CURATED_COMBOS)}종`
            """
        )
        st.markdown("---")
        st.caption("`game_data/`의 Python 파일을 수정해 GitHub에 푸시하면 자동 반영됩니다.")

    components.html(build_game_document(), height=frame_height, scrolling=True)


if __name__ == "__main__":
    main()
