"""blender -b build/wanaka.blend -P scripts/render_compare.py -- <view: front|detail|alt> <out.png> [samples]"""
import bpy, sys, math, mathutils
a = sys.argv[sys.argv.index("--")+1:]
view, out = a[0], a[1]; samples = int(a[2]) if len(a) > 2 else 48
sc = bpy.context.scene
for o in bpy.data.objects:
    if o.type == "MESH": o.hide_render = False
colour = {"top": (0.74,0.77,0.82), "front": (0.40,0.50,0.66), "detail": (0.74,0.77,0.82), "alt": (0.80,0.56,0.12)}[view]
mat = bpy.data.materials["Concrete"]
b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
b.inputs["Base Color"].default_value = (*colour, 1)
b.inputs["Roughness"].default_value = 0.8
# procedural concrete micro-variation
nt = mat.node_tree
noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 900; noise.inputs["Detail"].default_value = 6
tc = nt.nodes.new("ShaderNodeTexCoord")
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.05
nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
cl = nt.nodes.new("ShaderNodeTexNoise"); cl.inputs["Scale"].default_value = 5; cl.inputs["Detail"].default_value = 3
mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
mix.inputs[0].default_value = 0.35
mix.inputs[7].default_value = (0.85,0.88,0.92,1)
nt.links.new(tc.outputs["Object"], cl.inputs["Vector"])
nt.links.new(cl.outputs["Fac"], mix.inputs[0])
mix.inputs[6].default_value = (*colour,1)
nt.links.new(mix.outputs[2], b.inputs["Base Color"])

# backdrop wall (plywood-ish beige)
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0.6, 0), rotation=(math.pi/2,0,0))
wall = bpy.context.active_object
wm = bpy.data.materials.new("Wall"); wm.use_nodes = True
wb = next(n for n in wm.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
wb.inputs["Base Color"].default_value = (0.78,0.62,0.46,1) if view!="alt" else (0.80,0.64,0.58,1); wb.inputs["Roughness"].default_value=0.8
wall.data.materials.append(wm)

cam_data = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_data)
sc.collection.objects.link(cam); sc.camera = cam
cam_data.lens = 85; cam_data.sensor_width = 36
def look(obj, target):
    d = mathutils.Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z","Y").to_euler()
if view == "front":   cam.location = (0, -1.0, 0.30); look(cam, (0,0,0.07))
elif view == "alt":   cam.location = (0, -1.12, 0.34); look(cam, (0,0,0.065))
elif view == "top":   cam.location = (0.0,-0.25,0.85); look(cam,(0,0,0.02))
else:                 cam.location = (-0.22,-0.62,0.28); look(cam,(0.07,-0.02,0.04)); cam_data.lens = 85

sun = bpy.data.lights.new("key", "AREA"); sun.energy = 14; sun.size = 1.2
so = bpy.data.objects.new("key", sun); sc.collection.objects.link(so)
so.location = (-0.8,-1.0,1.2); look(so,(0,0,0.06))
fill = bpy.data.lights.new("fill","AREA"); fill.energy = 4; fill.size = 2
fo = bpy.data.objects.new("fill", fill); sc.collection.objects.link(fo); fo.location=(1.2,-1.0,0.4); look(fo,(0,0,0.06))
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type=="BACKGROUND"); bg.inputs[0].default_value=(0.8,0.78,0.75,1); bg.inputs[1].default_value=0.25

sc.render.engine = "CYCLES"; sc.cycles.samples = samples; sc.cycles.use_denoising = True
try: sc.cycles.device = "GPU"; bpy.context.preferences.addons["cycles"].preferences.compute_device_type = "METAL"; bpy.context.preferences.addons["cycles"].preferences.get_devices()
except Exception as e: print("gpu:", e)
sc.render.resolution_x, sc.render.resolution_y = 860, 573
sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties["view_transform"].enum_items] else "Standard"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
