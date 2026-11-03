"""Procedural Consculpt Wanaka basin. Run:
blender -b -P scripts/build_wanaka.py -- [--cols-per-rib 20] [--out public/models/wanaka.glb] [--blend build/wanaka.blend]
Units: modelled in millimetres, exported in metres (scale 0.001).
Verified: OD 365 mm (rib crests), H 120 mm. Everything else is ESTIMATED (see REFERENCE_NOTES.md / PARAMS).
"""
import bpy, sys, math, os
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, arg("--out", "public/models/wanaka.glb"))
BLEND = os.path.join(ROOT, arg("--blend", "build/wanaka.blend"))

# ---------------- parameters (mm) ----------------
P = dict(
    OD=365.0, H=120.0,               # verified
    RIBS=32,                          # estimated from photo 01 (central pitch ~ 0.097 * diameter)
    RIB_DEPTH=6.0,                    # estimated: crest-to-groove-floor
    RIB_FILL=0.86,                    # rib width as fraction of pitch (estimated)
    RIB_EDGE=0.24,                    # rounding width as fraction of half rib width
    ARCH_APEX=107.0,                  # z of rib arch apex (estimated, band ~ 16-19 mm)
    BAND_ON=104.5, BAND_SOFT=5.0,      # smooth band blending over the rib tops
    RIM_W=15.0,                       # rim top width (estimated)
    BOTTOM_R=4.0,                     # bottom edge fillet
    RIM_R_OUT=3.0, RIM_R_IN=2.5,
    FLOOR_Z=24.0, DRAIN_Z=21.0, DRAIN_R=35.0,   # 70 mm waste hole (standard, estimated)
)
R = P["OD"] / 2
H = P["H"]
cpr = int(arg("--cols-per-rib", 20))
NC = P["RIBS"] * cpr


def arc(c, r, a0, a1, n):
    a = np.linspace(a0, a1, n)
    return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], 1)


def bez(p0, p1, p2, p3, n):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return (1-t)**3*p0 + 3*(1-t)**2*t*p1 + 3*(1-t)*t**2*p2 + t**3*p3


def build_profile():
    """Closed (r,z) loop; solid on the left of travel => outward normals. returns pts, wall_mask."""
    segs = []  # (points, is_wall)
    rb = P["BOTTOM_R"]
    # bottom, from drain hole outward
    segs.append((np.array([[P["DRAIN_R"], 0.0], [R - rb - 40, 0.0], [R - rb - 12, 0.0]]), False))
    segs.append((arc((R - rb, rb), rb, -math.pi/2, 0, 8)[:-1] + 0, True))   # fillet (scalloped with flutes)
    # outer wall: dense, non-uniform (extra density near arch zone)
    z = np.concatenate([np.linspace(rb, 78, 22, endpoint=False),
                        np.linspace(78, 108, 60, endpoint=False)])
    segs.append((np.stack([np.full_like(z, R), z], 1), True))
    ro = P["RIM_R_OUT"]
    segs.append((arc((R - ro, H - ro), ro, 0, math.pi/2, 8), True))        # outer rim round
    ri = P["RIM_R_IN"]
    r_in_top = R - P["RIM_W"]
    segs.append((arc((r_in_top + ri, H - ri), ri, math.pi/2, math.pi, 8), False))  # inner rim round
    # inner wall (slight taper), then bowl curve to floor
    segs.append((np.array([[r_in_top, H - ri - 1.0], [r_in_top - 4, 85.0], [r_in_top - 9, 60.0]]), False))
    segs.append((bez((r_in_top - 9, 60.0), (r_in_top - 12, 42.0), (R - 55, P["FLOOR_Z"] + 0.5), (R - 80, P["FLOOR_Z"]), 40)[1:], False))
    # sloped floor to drain
    segs.append((np.array([[R - 120, P["FLOOR_Z"] - 0.4], [P["DRAIN_R"] + 25, P["DRAIN_Z"] + 0.8]]), False))
    segs.append((arc((P["DRAIN_R"] + 2.0, P["DRAIN_Z"] - 1.0), 2.0, math.pi/2, math.pi, 6), False))  # drain lip round
    segs.append((np.array([[P["DRAIN_R"], P["DRAIN_Z"] - 4], [P["DRAIN_R"], 10.0]]), False))
    pts = np.concatenate([s[0] for s in segs])
    wall = np.concatenate([np.full(len(s[0]), s[1]) for s in segs])
    # drop duplicate consecutive points
    keep = np.r_[True, np.linalg.norm(np.diff(pts, axis=0), axis=1) > 1e-6]
    return pts[keep], wall[keep]


def rib_height(theta, z):
    """0 = groove floor, 1 = crest. theta, z arrays (broadcast)."""
    pitch = 2 * math.pi * R / P["RIBS"]            # arc length at crest radius, mm
    s = ((theta * R + pitch / 2) % pitch) - pitch / 2
    a = pitch * P["RIB_FILL"] / 2
    zc = P["ARCH_APEX"] - a
    d = np.where(z < zc, np.abs(s) - a, np.hypot(s, np.maximum(z - zc, 0)) - a)
    edge = a * P["RIB_EDGE"] * 2
    t = np.clip(-d / edge, 0, 1)
    rib = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1))
    u = np.clip((z - P["BAND_ON"]) / P["BAND_SOFT"], 0, 1)
    band = u * u * (3 - 2 * u)
    return np.maximum(rib, 0.9 * band)


def make_mesh(name):
    prof, wall = build_profile()
    NR = len(prof)
    th = np.linspace(0, 2 * math.pi, NC, endpoint=False)
    TH, RR = np.meshgrid(th, prof[:, 0], indexing="ij")   # (NC, NR)
    ZZ = np.broadcast_to(prof[:, 1], (NC, NR)).copy()
    disp = P["RIB_DEPTH"] * (1 - rib_height(TH, ZZ))
    disp = np.where(wall[None, :], disp, 0.0)
    RR = RR - disp
    X, Y = RR * np.cos(TH), RR * np.sin(TH)
    verts = np.stack([X, Y, ZZ], -1).reshape(-1, 3)
    # UVs: u around, v along profile length
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]
    seg_closed_len = seg[-1] + np.linalg.norm(prof[0] - prof[-1])
    U = np.broadcast_to(th[:, None] / (2 * math.pi), (NC, NR))
    V = np.broadcast_to(seg[None, :] / seg_closed_len, (NC, NR))
    # faces
    idx = np.arange(NC * NR).reshape(NC, NR)
    a = idx
    b = np.roll(idx, -1, axis=0)
    c = np.roll(np.roll(idx, -1, axis=0), -1, axis=1)
    d = np.roll(idx, -1, axis=1)
    faces = np.stack([a, b, c, d], -1).reshape(-1, 4)
    # check orientation via signed volume
    def vol(f):
        v = verts / 1.0
        tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
        return np.einsum("ij,ij->i", v[tri[:, 0]], np.cross(v[tri[:, 1]], v[tri[:, 2]])).sum() / 6
    if vol(faces) < 0:
        faces = faces[:, ::-1]
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(len(verts))
    mesh.vertices.foreach_set("co", verts.astype(np.float32).ravel())
    mesh.loops.add(len(faces) * 4)
    mesh.polygons.add(len(faces))
    mesh.loops.foreach_set("vertex_index", faces.astype(np.int32).ravel())
    mesh.polygons.foreach_set("loop_start", np.arange(0, len(faces) * 4, 4, dtype=np.int32))
    mesh.polygons.foreach_set("loop_total", np.full(len(faces), 4, dtype=np.int32))
    mesh.polygons.foreach_set("use_smooth", np.ones(len(faces), dtype=bool))
    mesh.update(calc_edges=True)
    uv = mesh.uv_layers.new(name="UVMap")
    loops_v = np.array([l.vertex_index for l in mesh.loops]) if False else faces.ravel()
    uvs = np.stack([U.ravel()[loops_v], V.ravel()[loops_v]], 1)
    # fix the seam: loops that wrap past the last column use u=1.0
    fv = faces.reshape(-1, 4)
    col_of = lambda vi: vi // NR
    cols = col_of(fv)
    wrap = (cols == 0) & (cols.max(axis=1, keepdims=True) == NC - 1)
    uvs = uvs.reshape(-1, 4, 2)
    uvs[..., 0] = np.where(wrap, 1.0, uvs[..., 0])
    uv.data.foreach_set("uv", uvs.reshape(-1, 2).astype(np.float32).ravel())
    return mesh, (verts, faces)


def scale_to_metres(obj):
    obj.scale = (0.001,) * 3
    obj.location = obj.location * 0.001
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(scale=True)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh, _ = make_mesh("WanakaBasin")
    basin = bpy.data.objects.new("Basin", mesh)
    bpy.context.collection.objects.link(basin)

    m = bpy.data.materials.new("Concrete")
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.62, 0.69, 0.78, 1)
    bsdf.inputs["Roughness"].default_value = 0.78
    basin.data.materials.append(m)

    # waste: flange + cap (brushed champagne brass)
    br = bpy.data.materials.new("WasteBrass")
    br.use_nodes = True
    bb = next(n for n in br.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bb.inputs["Base Color"].default_value = (0.78, 0.64, 0.47, 1)
    bb.inputs["Metallic"].default_value = 1.0
    bb.inputs["Roughness"].default_value = 0.32
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=P["DRAIN_R"] + 3.2, depth=1.6,
                                        location=(0, 0, P["DRAIN_Z"] + 0.9))
    flange = bpy.context.active_object; flange.name = "WasteFlange"
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=P["DRAIN_R"] - 9.0, depth=4.0,
                                        location=(0, 0, P["DRAIN_Z"] + 2.6))
    cap = bpy.context.active_object; cap.name = "WasteCap"
    for o in (flange, cap):
        bpy.ops.object.shade_smooth()
        bevel = o.modifiers.new("b", "BEVEL"); bevel.width = 0.7; bevel.segments = 3
        o.data.materials.append(br)
    # flange inner dark ring region: cap sits inside; gap shows as shadow naturally

    for o in (basin, flange, cap):
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        for mod in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
        scale_to_metres(o)
        o.select_set(False)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    os.makedirs(os.path.dirname(BLEND), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)

    kw = dict(filepath=OUT, export_format="GLB", export_apply=True, export_yup=True,
              export_normals=True, export_texcoords=True, export_materials="EXPORT",
              export_cameras=False, export_lights=False)
    if arg("--draco", "1") == "1":
        try:
            bpy.ops.export_scene.gltf(**kw, export_draco_mesh_compression_enable=True,
                                      export_draco_mesh_compression_level=7,
                                      export_draco_position_quantization=14,
                                      export_draco_normal_quantization=10,
                                      export_draco_texcoord_quantization=12)
        except Exception as e:
            print("[wanaka] draco export failed, falling back:", e)
            bpy.ops.export_scene.gltf(**kw)
    else:
        bpy.ops.export_scene.gltf(**kw)
    tris = sum(len(o.data.polygons) * 2 for o in (basin, flange, cap))
    print(f"[wanaka] exported {OUT} ({os.path.getsize(OUT)/1024:.0f} KiB), ~{tris} tris, cols={NC}")
    bb = basin.dimensions
    print(f"[wanaka] basin bbox (m): {bb.x:.4f} x {bb.y:.4f} x {bb.z:.4f}")


main()
