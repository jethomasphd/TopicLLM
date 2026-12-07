"""Build the public manuscript download from the canonical documents."""

from pathlib import Path
from uuid import uuid4
from zipfile import ZIP_STORED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
PREPRINTS = ROOT / "docs" / "preprints"
FILES = (
    ROOT / "THOMAS-PRIMARY-2025.pdf",
    PREPRINTS / "Thomas_et_al_Paper1_Alcohol_Marketing_on_Twitter_During_COVID-19.pdf",
    PREPRINTS / "Thomas_et_al_Paper1_Alcohol_Marketing_on_Twitter_During_COVID-19.docx",
    PREPRINTS / "Thomas_et_al_Paper2_Alcohol_Information_Dynamics_During_Crisis.pdf",
    PREPRINTS / "Thomas_et_al_Paper2_Alcohol_Information_Dynamics_During_Crisis.docx",
    PREPRINTS / "TopicLLM_Software_Paper_2026-11-23.pdf",
    PREPRINTS / "TopicLLM_Software_Paper_2026-11-23.docx",
    PREPRINTS / "submission-notes.txt",
)


def package_manuscripts(output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    # Create the staging file beside the published download so it inherits
    # the same read permissions, including on Windows.
    archive = output.with_name(f".{output.name}.{uuid4().hex}.tmp")
    stream = archive.open("xb")
    try:
        with stream, ZipFile(stream, "w") as bundle:
            for source in FILES:
                # Preserve exact document bytes and make the ZIP independent of
                # filesystem timestamps, operating system and compression library.
                entry = ZipInfo(source.name, date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                bundle.writestr(entry, source.read_bytes(), compress_type=ZIP_STORED)
        archive.replace(output)
    finally:
        archive.unlink(missing_ok=True)


if __name__ == "__main__":
    package_manuscripts(ROOT / "dist" / "downloads" / "topicllm-manuscripts.zip")
