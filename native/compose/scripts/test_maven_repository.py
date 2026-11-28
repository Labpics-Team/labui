"""Publication invariants, including the real KMP root/target identity distinction."""

import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest


spec = importlib.util.spec_from_file_location("maven_repository", Path(__file__).with_name("maven-repository.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class MavenRepositoryTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.repository = Path(self.directory.name)
        self.version = "0.1.0-check.1"
        self.source = "a" * 40
        for name in ("ui-compose", "ui-colors"):
            self.publication(name)
        self.publication("ui-compose-desktop", component="ui-compose")
        self.root = self.metadata_path("ui-compose")
        metadata = json.loads(self.root.read_text())
        metadata["variants"].append({"name": "desktopApiElements-published", "available-at": {
            "url": f"../../ui-compose-desktop/{self.version}/ui-compose-desktop-{self.version}.module",
            "group": "pics.lab", "module": "ui-compose-desktop", "version": self.version,
        }})
        self.root.write_text(json.dumps(metadata))

    def metadata_path(self, name):
        return self.repository / "pics" / "lab" / name / self.version / f"{name}-{self.version}.module"

    def publication(self, name, component=None):
        path = self.metadata_path(name)
        path.parent.mkdir(parents=True)
        jar = path.with_suffix(".jar")
        jar.write_bytes(f"fixture bytes for {name}".encode())
        identity = {"group": "pics.lab", "module": component or name, "version": self.version}
        if component:
            identity["url"] = f"../../{component}/{self.version}/{component}-{self.version}.module"
        metadata = {"formatVersion": "1.1", "component": identity, "variants": [{
            "name": "apiElements", "files": [{"url": jar.name, **module.fingerprint(jar)}],
        }]}
        path.write_text(json.dumps(metadata))
        path.with_suffix(".pom").write_text(
            '<project xmlns="http://maven.apache.org/POM/4.0.0">'
            f"<groupId>pics.lab</groupId><artifactId>{name}</artifactId><version>{self.version}</version></project>"
        )

    def record(self, complete=True):
        return module.record(self.repository, self.version, self.source, complete)

    def test_target_component_can_identify_its_root(self):
        result = self.record()
        self.assertIn(f"pics.lab:ui-compose-desktop:{self.version}", result["modules"])
        module.verify(self.repository, True, self.version, self.source)

    def test_relative_repository_root_preserves_containment_and_byte_verification(self):
        previous_directory = Path.cwd()
        try:
            os.chdir(self.repository.parent)
            repository = Path(self.repository.name)
            module.record(repository, self.version, self.source, True)
            module.verify(repository, True, self.version, self.source)
            self.metadata_path("ui-colors").with_suffix(".jar").write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "changed after"):
                module.verify(repository, True)
        finally:
            os.chdir(previous_directory)

    def test_repository_directory_alias_uses_the_same_canonical_root(self):
        with tempfile.TemporaryDirectory() as directory:
            repository = Path(directory) / "repository-alias"
            try:
                repository.symlink_to(self.repository.resolve(), target_is_directory=True)
            except OSError as error:
                if getattr(error, "winerror", None) == 1314:
                    self.skipTest("Creating directory symlinks requires Windows privileges")
                raise
            module.record(repository, self.version, self.source, True)
            module.verify(repository, True, self.version, self.source)
            metadata = json.loads(self.root.read_text())
            metadata["variants"][0]["files"][0]["url"] = str(Path(directory) / "outside.jar")
            (Path(directory) / "outside.jar").write_bytes(b"outside")
            self.root.write_text(json.dumps(metadata))
            with self.assertRaisesRegex(ValueError, "absent or external"):
                module.record(repository, self.version, self.source, True)

    def test_complete_release_requires_every_referenced_target(self):
        self.metadata_path("ui-compose-desktop").unlink()
        with self.assertRaisesRegex(ValueError, "absent or external"):
            self.record()
        self.record(complete=False)
        with self.assertRaisesRegex(ValueError, "complete SDK"):
            module.verify(self.repository, complete=True)

    def test_artifact_bytes_must_match_gradle_metadata(self):
        self.metadata_path("ui-compose-desktop").with_suffix(".jar").write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "differs from Gradle metadata"):
            self.record()

    def test_consumer_verification_cannot_be_followed_by_a_rebuild(self):
        self.record()
        self.metadata_path("ui-colors").with_suffix(".pom").write_text("changed")
        with self.assertRaisesRegex(ValueError, "changed after"):
            module.verify(self.repository)

    def test_promotion_must_use_the_requested_source_and_version(self):
        self.record()
        with self.assertRaisesRegex(ValueError, "version does not match"):
            module.verify(self.repository, version="9.9.9")
        with self.assertRaisesRegex(ValueError, "source does not match"):
            module.verify(self.repository, source="b" * 40)


if __name__ == "__main__":
    unittest.main()
