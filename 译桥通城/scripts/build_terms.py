# -*- coding: utf-8 -*-
"""
build_terms.py — 从《外贸行业双语术语库_数据结构说明.md》解析 230 条术语，
生成 译桥通城/js/terms.js（浏览器全局常量 YQT_TERMS）。
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]           # 数学建模国赛/
SRC = ROOT / "外贸行业双语术语库_数据结构说明.md"
OUT = ROOT / "译桥通城" / "js" / "terms.js"

HEADER_RE = re.compile(r"^###\s+(.+?)（(\d+)\s*条）\s*$")
ROW_RE = re.compile(r"^\|\s*(\d+)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$")


def parse(src: Path):
    terms = []
    lines = src.read_text(encoding="utf-8").splitlines()
    cur_cat = None
    in_table = False
    for line in lines:
        m = HEADER_RE.match(line)
        if m:
            cur_cat = m.group(1).strip()
            in_table = True
            continue
        if cur_cat is None:
            continue
        if in_table and line.startswith("|---"):
            continue  # 分隔行
        r = ROW_RE.match(line)
        if r:
            sid, en, zh, scene, note = (g.strip() for g in r.groups())
            if en in ("英文术语", "序号"):  # 表头
                continue
            if not en:
                continue
            terms.append({
                "id": int(sid),
                "category": cur_cat,
                "en": en,
                "zh": zh,
                "scene": scene,
                "note": note,
            })
    return terms


def main():
    terms = parse(SRC)
    total = len(terms)
    ids = [t["id"] for t in terms]
    assert ids == list(range(1, total + 1)), f"序号不连续: {ids}"
    assert total == 230, f"期望 230 条，实际 {total} 条"
    # 分类数量校验（与文档一致）
    from collections import Counter
    cat_counts = Counter(t["category"] for t in terms)
    expected = {
        "通用外贸基础": 30, "外贸函电与合同": 30, "产品制造与技术": 35,
        "质检与认证": 25, "报关与国际物流": 30, "展会与商务谈判": 25,
        "跨境电商运营": 20, "农产品出口专项": 12, "纺织服装出口专项": 12,
        "五金建材出口专项": 11,
    }
    assert dict(cat_counts) == expected, f"分类数量不符: {dict(cat_counts)}"

    js = (
        "// 由 scripts/build_terms.py 自动生成，勿手工编辑。\n"
        "// 数据源：《外贸行业双语术语库_扩充版》230 条。\n"
        "/* eslint-disable */\n"
        "const YQT_TERMS = " + json.dumps(terms, ensure_ascii=False, indent=2) + ";\n"
        "globalThis.YQT_TERMS = YQT_TERMS; // 浏览器=window，Node 沙箱=沙箱全局\n"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8")
    print(f"OK: 解析 {total} 条术语 → {OUT}")


if __name__ == "__main__":
    main()
