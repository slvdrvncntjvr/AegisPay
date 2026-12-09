#!/usr/bin/env python3
"""Check published documentation, receipt references and the README submission format."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
README_ORDER = (
    "Problem", "Solution", "How the agentic payment works", "Architecture",
    "Noir integration", "Velo integration", "Testnet proof", "Repo structure",
    "Run it locally", "Environment variables", "Screenshots", "What's next", "Credits",
)
LINK = re.compile(r"!?\[[^\]\n]*\]\(([^\s)]+)\)")
PUBLIC_REPO = "/slvdrvncntjvr/AegisPay/"
REFERENCES = re.compile(r"\b(?:F|INV|UJ|BR|API|TC|EQ|DS)-\d{3}\b")


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig")


def table_ids(text: str, prefix: str) -> set[str]:
    return set(re.findall(r"^\|\s*(" + prefix + r"-\d{3})\s*\|", text, re.M))


def anchors(text: str) -> set[str]:
    explicit = set(re.findall(r'\bid=["\']([^"\']+)["\']', text))
    headings = re.findall(r"^#{1,6} (.+)$", text, re.M)
    return explicit | {re.sub(r"[^\w -]", "", heading.lower()).replace(" ", "-") for heading in headings}


def local_target(source: Path, href: str) -> tuple[Path, str] | None:
    parsed = urlsplit(href.strip("<>"))
    path = unquote(parsed.path)
    if parsed.netloc:
        prefix = PUBLIC_REPO if parsed.netloc == "github.com" else ""
        if prefix and path.startswith((prefix + "blob/main/", prefix + "tree/main/")):
            return ROOT / path.split("/main/", 1)[1], parsed.fragment
        if parsed.netloc == "raw.githubusercontent.com" and path.startswith(PUBLIC_REPO + "main/"):
            return ROOT / path.split("/main/", 1)[1], parsed.fragment
        return None
    if parsed.scheme:
        return None
    return (source.parent / path if path else source), unquote(parsed.fragment)


def inspect_links(errors: list[str]) -> dict[Path, str]:
    pending = [ROOT / "README.md", DOCS / "index.md", DOCS / "evidence/finals-pitch-refresh/task-016.md"]
    documents: dict[Path, str] = {}
    while pending:
        source = pending.pop().resolve()
        if source in documents:
            continue
        text = read(source)
        documents[source] = text
        label = source.relative_to(ROOT)
        if "\ufffd" in text or re.search(r"\{(?:project_name|owner|date|status|fmd_version)\}", text):
            errors.append(f"{label}: encoding error or unfilled template")
        for href in LINK.findall(text):
            target = local_target(source, href)
            if target is None:
                continue
            path, fragment = target
            path = path.resolve()
            if not path.is_relative_to(ROOT) or not path.exists():
                errors.append(f"{label}: missing local target {href}")
                continue
            if path.suffix.lower() == ".md":
                pending.append(path)
                if fragment and fragment not in anchors(read(path)):
                    errors.append(f"{label}: missing section {href}")
            elif fragment.startswith("L") and path.is_file():
                match = re.fullmatch(r"L(\d+)(?:-L(\d+))?", fragment)
                if not match or not 1 <= int(match[1]) <= int(match[2] or match[1]) <= len(read(path).splitlines()):
                    errors.append(f"{label}: invalid source line reference {href}")
    return documents


def check_traceability(documents: dict[Path, str], errors: list[str]) -> int:
    prd, qa = read(DOCS / "prd.md"), read(DOCS / "qa-test-plan.md")
    features = {f"F-{number:03d}" for number in range(1, 13)}
    invariants = {f"INV-{number:03d}" for number in range(1, 11)}
    rows = [line for line in qa.splitlines() if re.match(r"^\| TC-\d{3} \|", line)]
    cases = {f"TC-{number:03d}" for number in range(1, 32)}
    if table_ids(prd, "F") != features or set(re.findall(r"\*\*(INV-\d{3}):", prd)) != invariants:
        errors.append("PRD feature or invariant definitions changed")
    if table_ids(qa, "TC") != cases or len(rows) != len(cases):
        errors.append("QA table must define 31 distinct cases")
    for identifier in sorted(features | invariants):
        if not any(identifier in row for row in rows):
            errors.append(f"QA case missing for {identifier}")
    for name in ("security-compliance.md", "design-system.md"):
        if not invariants <= set(REFERENCES.findall(read(DOCS / name))):
            errors.append(f"{name}: incomplete invariant mapping")
    methods = read(DOCS / "methods.md")
    defined = features | invariants | cases | set(re.findall(r"\*\*((?:UJ|BR)-\d{3})", prd))
    defined |= set(re.findall(r"^### (API-\d{3})", read(DOCS / "api-spec.md"), re.M))
    defined |= table_ids(methods, "EQ") | table_ids(methods, "DS")
    for source, text in documents.items():
        unknown = set(REFERENCES.findall(text)) - defined
        if unknown:
            errors.append(f"{source.name}: undefined IDs {sorted(unknown)}")
    return len(rows)


def main() -> int:
    errors: list[str] = []
    documents = inspect_links(errors)
    readme = documents[ROOT / "README.md"]
    if tuple(re.findall(r"^## (.+)$", readme, re.M)) != README_ORDER:
        errors.append("README submission section order changed")
    metadata = re.findall(r"^\*\*(Live website|Video\b[^*]*|Pitch deck|Team)\*\*", readme, re.M)
    if len(metadata) != 4 or [name.split()[0] for name in metadata] != ["Live", "Video", "Pitch", "Team"]:
        errors.append("README needs website, video, deck and team in order")
    rows = check_traceability(documents, errors)
    manifest = json.loads(read(ROOT / "package.json"))
    evidence = json.loads(read(DOCS / "evidence/package-research.json"))
    packages = {item["package"]: item for item in evidence["packages"]}
    for name in ("@noirx402/agent-sdk", "@carts1024/velo-sdk", "@stellar/stellar-sdk"):
        if packages[name]["version"] != manifest["dependencies"][name]:
            errors.append(f"SDK research and installed pin differ for {name}")
    if (packages["@noirx402/agent-sdk"]["peerDependencies"]["@stellar/stellar-sdk"] != "^16.0.1"
            or not manifest["dependencies"]["@stellar/stellar-sdk"].startswith("16.")
            or evidence["local_node"] != manifest["engines"]["node"]):
        errors.append("Noir peer or Node runtime pin differs from the documented environment")
    if errors:
        print("\n".join("FAIL " + message for message in errors))
        return 1
    print(f"PASS {len(documents)} linked Markdown documents and their local assets, 13 README sections, "
          f"12 features, 10 invariants, {rows} QA cases and SDK pins.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
