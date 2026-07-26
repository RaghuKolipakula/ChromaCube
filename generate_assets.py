import os
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image, ImageDraw, ImageFont

def draw_neon_cube(draw, cx, cy, size, color):
    # glow
    for i in range(10, 0, -2):
        draw.rectangle([cx - size/2 - i, cy - size/2 - i, cx + size/2 + i, cy + size/2 + i], outline=color, width=1)
    # core
    draw.rectangle([cx - size/2, cy - size/2, cx + size/2, cy + size/2], fill=color)

def generate_icon(size, path):
    img = Image.new('RGB', (size, size), color=(11, 12, 16))
    draw = ImageDraw.Draw(img)
    draw_neon_cube(draw, size/2, size/2, size*0.4, (102, 252, 241))
    img.save(path)

def generate_promo(width, height, path, text):
    img = Image.new('RGB', (width, height), color=(11, 12, 16))
    draw = ImageDraw.Draw(img)
    # Draw some grid lines
    for i in range(0, width, 40):
        draw.line([(i, 0), (i, height)], fill=(15, 35, 40), width=1)
    for i in range(0, height, 40):
        draw.line([(0, i), (width, i)], fill=(15, 35, 40), width=1)
    
    # Draw a cube
    draw_neon_cube(draw, width/2, height/2 - 40, min(width, height)*0.2, (255, 0, 255))
    
    try:
        font = ImageFont.truetype("Arial.ttf", size=int(height*0.1))
    except:
        font = ImageFont.load_default()
        
    draw.text((width/2, height*0.8), text, fill=(255, 255, 255), anchor="mm", font=font)
    img.save(path)

os.makedirs("icons", exist_ok=True)
os.makedirs("assets", exist_ok=True)

# Icons
generate_icon(16, "icons/icon16.png")
generate_icon(48, "icons/icon48.png")
generate_icon(128, "icons/icon128.png")
generate_icon(128, "assets/store_icon.png")

# Promos
generate_promo(1400, 560, "assets/marquee_promo_tile.png", "CHROMA CUBE: ENDLESS RUNNER")
generate_promo(440, 280, "assets/small_promo_tile.png", "CHROMA CUBE")
generate_promo(1280, 800, "assets/screenshot.png", "PREMIUM GAMEPLAY UI")

print("Assets generated successfully!")
