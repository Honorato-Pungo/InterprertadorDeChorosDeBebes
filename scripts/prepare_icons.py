#!/usr/bin/env python3
"""
Script para gerar ícones de diferentes resoluções a partir do final_logo.png
Use este script após adicionar final_logo.png à pasta assets
"""

import os
from PIL import Image
import shutil

# Configurações de resolução do Android
ANDROID_RESOLUTIONS = {
    'mipmap-ldpi': 36,
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
}

# Caminhos
ASSETS_DIR = 'assets'
LOGO_FILE = os.path.join(ASSETS_DIR, 'final_logo.png')
ANDROID_RES_DIR = 'android/app/src/main/res'

def prepare_icons():
    """Prepara ícones para diferentes resoluções"""
    
    # Verifica se a imagem de origem existe
    if not os.path.exists(LOGO_FILE):
        print(f"❌ Erro: {LOGO_FILE} não encontrado")
        print("   Por favor, copie final_logo.png para a pasta assets/")
        return False
    
    try:
        # Abre a imagem original
        original_image = Image.open(LOGO_FILE)
        print(f"✅ Imagem carregada: {LOGO_FILE}")
        print(f"   Tamanho original: {original_image.size}")
        
        # Converte para RGBA se necessário
        if original_image.mode != 'RGBA':
            original_image = original_image.convert('RGBA')
        
        # Gera ícones para cada resolução do Android
        for resolution_dir, size in ANDROID_RESOLUTIONS.items():
            output_dir = os.path.join(ANDROID_RES_DIR, resolution_dir)
            os.makedirs(output_dir, exist_ok=True)
            
            # Redimensiona a imagem
            resized_image = original_image.resize((size, size), Image.Resampling.LANCZOS)
            
            # Salva como ic_launcher.png
            output_path = os.path.join(output_dir, 'ic_launcher.png')
            resized_image.save(output_path, 'PNG')
            print(f"✅ Criado: {resolution_dir}/ic_launcher.png ({size}x{size})")
        
        print("\n✅ Todos os ícones foram gerados com sucesso!")
        return True
        
    except Exception as e:
        print(f"❌ Erro ao processar a imagem: {e}")
        return False

if __name__ == '__main__':
    print("🎨 Preparando ícones da aplicação...\n")
    
    # Verifica se PIL está instalado
    try:
        from PIL import Image
    except ImportError:
        print("❌ PIL (Pillow) não está instalado.")
        print("   Execute: pip install Pillow")
        exit(1)
    
    # Executa o processamento
    success = prepare_icons()
    exit(0 if success else 1)
