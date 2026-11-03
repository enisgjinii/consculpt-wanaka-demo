import json, numpy as np
from PIL import Image
im = np.asarray(Image.open("references/05_colour_swatches.jpg").convert("RGB")).astype(float)
names = [["Bowen Black","Black Nevis","Coronet Smoke","Mt Rosa Grey","Coal Pit Grey","Aspiring White"],
 ["One Mile Black","Moonlight Blue","Crichton Mocha","Tobins Sage","Skippers Gold","Macetown Nude"],
 ["Dart Grey","Rees Mint","Vanilla Saddle","Lomond Blush","Mason Blue","Wentworth Teal"]]
cats=["Moody","Bright","Pastel"]
x0=[72,192,312,432,552,672]; w=116
y0=[96,288,479]; h=116
out=[]
for r in range(3):
  for c in range(6):
    t = im[y0[r]+30:y0[r]+h-30, x0[c]+30:x0[c]+w-30].reshape(-1,3)
    m = np.median(t,axis=0).astype(int)
    out.append({"name":names[r][c],"group":cats[r],"hex":"#%02x%02x%02x"%tuple(m)})
json.dump(out, open("scripts/swatches.json","w"), indent=1)
print(" ".join(f"{o['name']}={o['hex']}" for o in out))
