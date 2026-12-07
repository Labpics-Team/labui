#!/usr/bin/env python3
"""Copy the real sample into an empty external directory without SDK sources."""

import argparse
from pathlib import Path
import shutil


def prepare(destination):
    source = Path(__file__).resolve().parents[1]
    destination = destination.resolve()
    if destination.is_relative_to(source.parents[1]):
        raise ValueError("The installed consumer must live outside the Lab UI checkout")
    if destination.exists():
        raise ValueError("The installed consumer directory must not already exist")
    destination.mkdir(parents=True)
    ignore = shutil.ignore_patterns("build", ".gradle", ".idea", "local.properties", ".DS_Store")
    for name in ("consumer", "gradle"):
        shutil.copytree(source / name, destination / name, ignore=ignore)
    for name in ("gradlew", "gradlew.bat", "colors-release.json"):
        shutil.copy2(source / name, destination / name)
    scripts = destination / "scripts"
    scripts.mkdir()
    shutil.copy2(source / "scripts" / "verify-desktop-package.py", scripts)
    properties = destination / "consumer" / "gradle.properties"
    with properties.open("a", encoding="utf-8") as output:
        output.write("\n# This fixture has no producer source checkout.\ninstalledSdk=true\n")
    print(f"External installed consumer: {destination / 'consumer'}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    prepare(parser.parse_args().destination)
