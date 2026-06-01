"""
NammaTraffic AI - Create Submission ZIP Archive
=================================================
Walks through the project folders and packs all relevant code, configurations,
saved models, predictions, and documentation into a single zip file for upload.
Filters out massive node_modules, virtual envs, and raw training datasets.
"""

import os
import sys
import zipfile
from pathlib import Path

# Force UTF-8 encoding for standard output on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Paths
ROOT_DIR = Path(__file__).resolve().parent
ZIP_OUT_PATH = ROOT_DIR.parent / "nammatraffic_gridlock_submission.zip"

# Exclude patterns
EXCLUDE_DIRS = {
    "node_modules",
    "venv",
    ".venv",
    "__pycache__",
    ".git",
    "dist",
    ".idea",
    ".vscode",
    "context",
}

EXCLUDE_FILES = {
    "train.csv",
    "test.csv",
}

def should_exclude(path: Path) -> bool:
    # Check if path contains any excluded directory names
    for part in path.parts:
        if part in EXCLUDE_DIRS:
            return True
            
    # Check if filename is excluded
    if path.is_file() and path.name in EXCLUDE_FILES:
        return True
        
    # Exclude the generated zip itself
    if path.is_file() and path.name == ZIP_OUT_PATH.name:
        return True
        
    # Exclude python bytecode files
    if path.is_file() and path.suffix in {".pyc", ".pyo", ".pyd"}:
        return True
        
    return False

def main():
    print("🚦 Creating submission ZIP archive...")
    print(f"   Source directory: {ROOT_DIR}")
    print(f"   Output ZIP path : {ZIP_OUT_PATH}")
    
    total_files = 0
    total_bytes = 0
    
    with zipfile.ZipFile(ZIP_OUT_PATH, "w", zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(ROOT_DIR):
            root_path = Path(root)
            
            # Skip excluded directories entirely to speed up walk
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
            
            for file in files:
                file_path = root_path / file
                
                if should_exclude(file_path):
                    continue
                    
                # Relative path in zip
                rel_path = file_path.relative_to(ROOT_DIR)
                
                zipf.write(file_path, rel_path)
                total_files += 1
                total_bytes += file_path.stat().st_size
                
    print("\n🎉 Submission ZIP created successfully!")
    print(f"   Saved to: {ZIP_OUT_PATH}")
    print(f"   Total files archived: {total_files}")
    print(f"   Uncompressed size   : {total_bytes / (1024 * 1024):.2f} MB")
    print(f"   Archive file size   : {ZIP_OUT_PATH.stat().st_size / (1024 * 1024):.2f} MB")
    print()

if __name__ == "__main__":
    main()
