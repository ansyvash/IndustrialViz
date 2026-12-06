"""Export the current Blender scene, or build the small example cab with --demo."""
import argparse
import sys
from pathlib import Path

import bpy


def demo_cab():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    colors = {
        "enamel": (0.79, 0.31, 0.075, 1),
        "glass": (0.06, 0.23, 0.29, 1),
        "roof": (0.87, 0.82, 0.64, 1),
        "metal": (0.09, 0.16, 0.16, 1),
    }
    materials = {}
    for name, color in colors.items():
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = color
        materials[name] = mat

    def part(name, location, dimensions, finish):
        bpy.ops.mesh.primitive_cube_add(size=1, location=location)
        obj = bpy.context.object
        obj.name = name
        obj.dimensions = dimensions
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(materials[finish])
        bevel = obj.modifiers.new("Folded edges", "BEVEL")
        bevel.width = 0.025
        bevel.segments = 2

    part("Cab body", (0, 0, 0.38), (1.38, 1.46, 0.76), "enamel")
    part("Glazing", (0.09, 0, 0.96), (1.06, 1.34, 0.45), "glass")
    for side in (-1, 1):
        part("Door pillar", (0.32, side * 0.67, 0.97), (0.07, 0.035, 0.49), "enamel")
        part("Lamp", (-0.695, side * 0.49, 0.41), (0.045, 0.27, 0.13), "roof")
    part("Roof", (0.09, 0, 1.23), (1.17, 1.43, 0.11), "roof")
    part("Bumper", (-0.70, 0, 0.13), (0.12, 1.47, 0.18), "metal")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--demo", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    if args.output.suffix.lower() != ".glb":
        parser.error("Use a .glb output path")
    if args.demo:
        demo_cab()
    if not any(obj.type == "MESH" for obj in bpy.context.scene.objects):
        parser.error("The active scene must contain a cab mesh")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(args.output.resolve()), export_format="GLB",
        use_active_scene=True, export_yup=True, export_apply=True,
        export_animations=False, export_cameras=False, export_lights=False,
        export_extras=False,
    )
    if "FINISHED" not in result:
        raise RuntimeError("Blender did not finish the GLB export")


if __name__ == "__main__":
    main()
