"""Package the current V2 review studio and its matching source and review boards."""
import hashlib
import csv
import io
import json
import re
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
boards = root / "evidence" / "V2-评审图"
inventory = json.loads((root / "app/inventory.json").read_text())
index = (boards / "索引.md").read_text()
images = re.findall(r"\]\(([^)]*\.png)\)", index)
assert len(images) == len(set(images))
stamp = boards / "source.sha256"
boards_current = (stamp.exists() and stamp.read_text().strip() == hashlib.sha256((root / "Liftbod-完整评审原型.html").read_bytes()).hexdigest() and all(row["ID"] in index for row in inventory))
manifest = io.StringIO()
writer = csv.DictWriter(manifest, fieldnames=list(dict.fromkeys(k for row in inventory for k in row)))
writer.writeheader()
writer.writerows(inventory)
output = root / "Liftbod-V2-离线评审包.zip"
stage = output.with_suffix(".tmp")
standalone = root / "Liftbod-完整评审原型.html"
with zipfile.ZipFile(stage, "w", zipfile.ZIP_DEFLATED) as archive:
    archive.write(standalone, "index.html")
    architecture = root / "Liftbod-功能架构图.html"
    archive.writestr(architecture.name, architecture.read_text().replace(standalone.name, "index.html"))
    archive.write(root/"Liftbod-设计规范.html","Liftbod-设计规范.html")
    for asset in sorted((root / "app/assets/navigation").glob("*.svg")):
        archive.write(asset, asset.relative_to(root).as_posix())
    archive.writestr("全部页面.html", (root / "全部页面.html").read_text().replace(standalone.name, "index.html"))
    archive.writestr("使用说明.txt", "首次打开 index.html 时进入「全部页面」全览。在同一标签页刷新会恢复画板位置和缩放。点「交互模式」可操作原型。「功能架构图」和「设计规范」会在新标签页打开。打开 Liftbod-功能架构图.html 在同一张无限画板上查看功能架构和总流程。点击节点可查看页面状态和各按钮的去向。各文件请保留在同一目录。\n页面在画布中固定排列。在手机内上下滚动或拖动查看内容，在空白处拖动平移、滚轮缩放。画板默认按点击显示连线，点击控件查看去向，点橙色连线可单独查看目的地。可从工具栏切换到主流程或全部跳转。自定义连线仅保存在当前浏览器，不改变实际交互。离线计划生成采用本地规则模拟。\n")
    archive.write(root / "evidence/V2-四周计划验收.md", "历史验收/早期四周计划验收.md")
    archive.write(root / "evidence/V2-按周展示验收.md", "验收记录.md")
    archive.write(root / "evidence/V2-训练首页四周分组.png", "评审图/四周训练首页.png")
    archive.write(root / "evidence/V2-计划预览.png", "评审图/四周计划预览.png")
    archive.write(root / "evidence/V2-问卷同步验收.md", "历史验收/问卷同步验收.md")
    archive.write(root / "evidence/V2-画板单线跳转.png", "评审图/画板单线跳转.png")
    archive.write(root / "evidence/V2-画板全览.png", "评审图/画板全览.png")
    archive.write(root / "evidence/V2-无限画板.png", "评审图/无限画板.png")
    archive.writestr("页面清单.csv", manifest.getvalue())
    for name in (["索引.md", "交互模式.png", *images] if boards_current else []):
        archive.write(boards / name, "评审图/" + name)
    for file in sorted((root / "app").rglob("*")):
        if file.is_file() and not file.name.startswith("."):
            archive.write(file, "source/" + file.relative_to(root).as_posix())
    files = ["Liftbod-设计规范.html","README.md","package.json","package-lock.json","全部页面.html",
             "scripts/build-review-standalone.py","scripts/build-standalone.mjs",
             "scripts/flow-canvas.js","scripts/flow-canvas.css","scripts/architecture.template.html","scripts/architecture-board.js","tests/architecture-review.mjs","scripts/flow-routes.js","tests/flow-canvas.mjs","tests/review-startup.mjs",
             "scripts/render-review-snapshots.mjs","scripts/review-shell.template",
             "scripts/export-cycle-review.mjs","scripts/package-cycle-review.py",
             "tests/weekly-plan.mjs","tests/workout-lifecycle.mjs","tests/preview-actions.mjs","tests/reschedule.mjs","tests/navigation-review.mjs","tests/session-heatmap.mjs","tests/session-movements.mjs","tests/intake-equipment.test.mjs","tests/cycle-review.mjs","tests/intake-schedule.mjs","tests/cycle-changes.mjs","tests/engine.test.mjs"]
    for name in files:
        archive.write(root / name, "source/" + name)
    archive.write(root / "evidence/V2-按周展示验收.md", "source/evidence/V2-按周展示验收.md")
    archive.write(root / "opendesign-export/THIRD-PARTY-LICENSES.md", "source/opendesign-export/THIRD-PARTY-LICENSES.md")
    archive.write(root / "opendesign-export/THIRD-PARTY-LICENSES.md", "THIRD-PARTY-LICENSES.md")
with zipfile.ZipFile(stage) as archive:
    assert archive.testzip() is None
    assert archive.read("index.html") == standalone.read_bytes()
    assert b'href="index.html"' in archive.read(architecture.name)
    assert len(list(csv.DictReader(archive.read("页面清单.csv").decode().splitlines()))) == len(inventory)
stage.replace(output)
print(f"Verified {len(inventory)} review states, {len(images) if boards_current else 0} matching static boards (all states available in HTML) and identical HTML.")
