"""共有カードを再生成する従来のコマンド。Node.js、sharp、DotGothic16 を使用。"""
from pathlib import Path
import subprocess

if __name__ == "__main__":
    subprocess.run(["node", str(Path(__file__).with_name("card.cjs"))], check=True)
