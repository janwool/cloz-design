import cv2
import numpy as np
from scipy.interpolate import splprep, splev

# Step 1: Read image with alpha channel
img = cv2.imread('pattern.png', cv2.IMREAD_UNCHANGED)

# Step 2: Binarization - transparent to white, non-transparent to black
if img.shape[2] == 4:
    alpha = img[:, :, 3]
    binary = np.where(alpha > 0, 0, 255).astype(np.uint8)
else:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY_INV)

# Step 3: Edge detection
edges = cv2.Canny(binary, 50, 150)

# Step 4: Find contours
contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)

# Step 5: Create SVG with Bezier curve fitting
height, width = binary.shape
svg_lines = [
    f'<svg width="{width}" height="{height}" xmlns="http://www.w3.org/2000/svg">',
    '<g fill="none" stroke="black" stroke-width="2">'
]

for contour in contours:
    if len(contour) < 20:
        continue

    points = contour.reshape(-1, 2)
    x, y = points[:, 0], points[:, 1]

    try:
        tck, u = splprep([x, y], s=2, per=True, k=3)
        u_new = np.linspace(0, 1, len(points) // 2)
        x_new, y_new = splev(u_new, tck)

        path = f'M {x_new[0]:.2f},{y_new[0]:.2f}'
        for i in range(1, len(x_new), 3):
            if i + 2 < len(x_new):
                path += f' C {x_new[i]:.2f},{y_new[i]:.2f} {x_new[i+1]:.2f},{y_new[i+1]:.2f} {x_new[i+2]:.2f},{y_new[i+2]:.2f}'
        path += ' Z'
        svg_lines.append(f'<path d="{path}"/>')
    except:
        pass

svg_lines.extend(['</g>', '</svg>'])

with open('tshirt-edges.svg', 'w') as f:
    f.write('\n'.join(svg_lines))

print('边缘提取完成: tshirt-edges.svg')
