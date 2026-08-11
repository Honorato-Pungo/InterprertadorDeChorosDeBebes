from __future__ import annotations

import json
import shutil
from pathlib import Path
from typing import List, Dict

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / 'dataset_final' / 'treinamento'
OUTPUT_DIR = ROOT / 'dataset_5_por_classe'
CLASSES_PATH = ROOT / 'src' / 'models' / 'classes.json'
MANIFEST_PATH = OUTPUT_DIR / 'manifest.json'


def load_classes() -> List[str]:
    with CLASSES_PATH.open('r', encoding='utf-8') as handle:
        data = json.load(handle)
    if not isinstance(data, list):
        raise ValueError('classes.json deve conter uma lista de classes')
    return [str(item) for item in data]


def select_files(files: List[Path]) -> List[Path]:
    real_files = [path for path in files if '_real_' in path.name.lower()]
    if len(real_files) >= 5:
        return real_files[:5]
    return files[:5]


def build_manifest(samples: List[Dict[str, str]]) -> Dict[str, object]:
    return {
        'source': 'dataset_final/treinamento',
        'samples_per_class': 5,
        'samples': samples,
    }


def main() -> None:
    classes = load_classes()

    if OUTPUT_DIR.exists():
        shutil.rmtree(OUTPUT_DIR)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    all_samples: List[Dict[str, str]] = []

    for classe in classes:
        class_dir = SOURCE_DIR / classe
        if not class_dir.exists():
            raise FileNotFoundError(f'Diretório não encontrado: {class_dir}')

        wav_files = sorted(path for path in class_dir.glob('*.wav') if path.is_file())
        if len(wav_files) < 5:
            raise ValueError(f'Classe {classe} tem apenas {len(wav_files)} amostras')

        chosen_files = select_files(wav_files)
        destination_dir = OUTPUT_DIR / classe
        destination_dir.mkdir(parents=True, exist_ok=True)

        for source_file in chosen_files:
            destination_file = destination_dir / source_file.name
            shutil.copy2(source_file, destination_file)
            all_samples.append(
                {
                    'classe': classe,
                    'source_file': str(source_file.relative_to(ROOT)).replace('\\', '/'),
                    'destination_file': str(destination_file.relative_to(ROOT)).replace('\\', '/'),
                }
            )

    with MANIFEST_PATH.open('w', encoding='utf-8') as handle:
        json.dump(build_manifest(all_samples), handle, indent=2, ensure_ascii=False)
        handle.write('\n')

    print(f'Criado dataset em {OUTPUT_DIR}')
    for classe in classes:
        count = len(list((OUTPUT_DIR / classe).glob('*.wav')))
        print(f'{classe}: {count}')


if __name__ == '__main__':
    main()
