#!/usr/bin/env python3
"""Record and recheck the exact Maven bytes qualified by an installed consumer."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET


MANIFEST = "labui-release.json"


def fingerprint(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        while chunk := source.read(1024 * 1024):
            digest.update(chunk)
    return {"size": path.stat().st_size, "sha256": digest.hexdigest()}


def local_file(repository, parent, url):
    path = (parent / url).resolve()
    if not path.is_relative_to(repository) or not path.is_file():
        raise ValueError(f"Maven metadata references an absent or external file: {url}")
    return path


def inventory(repository):
    result = {}
    for path in sorted(repository.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Maven distribution cannot contain a symlink: {path}")
        if path.is_file() and path != repository / MANIFEST:
            result[path.relative_to(repository).as_posix()] = fingerprint(path)
    if not result:
        raise ValueError("The Maven repository is empty")
    return result


def publication_coordinate(path):
    tree = ET.parse(path.with_suffix(".pom"))
    namespace = {"m": "http://maven.apache.org/POM/4.0.0"}
    coordinate = {
        key: tree.findtext(f"m:{field}", namespaces=namespace)
        for key, field in (("group", "groupId"), ("module", "artifactId"), ("version", "version"))
    }
    if path.parent.name != coordinate["version"] or path.parent.parent.name != coordinate["module"]:
        raise ValueError(f"POM coordinate does not match its Maven path: {path}")
    return coordinate


def inspect_modules(repository, version, complete):
    modules = []
    for path in sorted(repository.rglob("*.module")):
        metadata = json.loads(path.read_text(encoding="utf-8"))
        coordinate = publication_coordinate(path)
        name = coordinate["module"]
        if coordinate["group"] != "pics.lab" or not name.startswith("ui-") or coordinate["version"] != version:
            raise ValueError(f"Unexpected SDK coordinate in {path}: {coordinate}")
        # KMP targets point back to the shared component. Their publication
        # coordinate comes from the target POM, separately from this identity.
        component = metadata["component"]
        identity = coordinate
        if "url" in component:
            root = local_file(repository, path.parent, component["url"])
            identity = publication_coordinate(root)
        if any(component[key] != identity[key] for key in ("group", "module", "version")):
            raise ValueError(f"Gradle component identity disagrees with its publication: {path}")
        for variant in metadata["variants"]:
            for artifact in variant.get("files", []):
                actual = fingerprint(local_file(repository, path.parent, artifact["url"]))
                if actual != {key: artifact[key] for key in ("size", "sha256")}:
                    raise ValueError(f"Artifact differs from Gradle metadata: {artifact['url']}")
            reference = variant.get("available-at")
            if complete and reference:
                target = local_file(repository, path.parent, reference["url"])
                target_coordinate = publication_coordinate(target)
                if any(target_coordinate[key] != reference[key] for key in ("group", "module", "version")):
                    raise ValueError(f"Incorrect target coordinate: {target}")
        modules.append(f"pics.lab:{name}:{version}")
    for root in ("ui-compose", "ui-colors"):
        if f"pics.lab:{root}:{version}" not in modules:
            raise ValueError(f"Missing Kotlin Multiplatform root publication: {root}")
    return modules


def record(repository, version, source, complete, workflow=None):
    # Containment uses canonical paths, including OS temp-directory aliases.
    repository = repository.resolve(strict=True)
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*)?", version):
        raise ValueError("Use an explicit Maven release version")
    if not re.fullmatch(r"[0-9a-f]{40}", source):
        raise ValueError("Record the exact SDK source commit")
    manifest = {
        "schema": 1,
        "sourceRepository": "Labpics-Team/labui",
        "sourceCommit": source,
        "version": version,
        "complete": complete,
        "modules": inspect_modules(repository, version, complete),
        "files": inventory(repository),
    }
    if workflow:
        manifest["verificationRun"] = workflow
    (repository / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return manifest


def verify(repository, complete=False, version=None, source=None):
    repository = repository.resolve(strict=True)
    manifest = json.loads((repository / MANIFEST).read_text(encoding="utf-8"))
    if manifest["schema"] != 1 or (complete and not manifest["complete"]):
        raise ValueError("A complete SDK release manifest is required")
    if version is not None and manifest["version"] != version:
        raise ValueError("The Maven version does not match the requested release")
    if source is not None and manifest["sourceCommit"] != source:
        raise ValueError("The Maven source does not match the requested release")
    if inventory(repository) != manifest["files"]:
        raise ValueError("Maven files changed after installed-consumer verification")
    if inspect_modules(repository, manifest["version"], complete) != manifest["modules"]:
        raise ValueError("Maven coordinates changed after verification")
    return manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("record", "verify"))
    parser.add_argument("repository", type=Path)
    parser.add_argument("--version")
    parser.add_argument("--source")
    parser.add_argument("--workflow")
    parser.add_argument("--complete", action="store_true")
    args = parser.parse_args()
    repository = args.repository
    if args.action == "record":
        if not args.version or not args.source:
            parser.error("record requires --version and --source")
        result = record(repository, args.version, args.source, args.complete, args.workflow)
    else:
        result = verify(repository, args.complete, args.version, args.source)
    print(f"Maven {args.action}: {len(result['modules'])} modules, {len(result['files'])} files, {result['version']}")
