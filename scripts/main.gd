extends Node3D

func _ready() -> void:
    _create_test_obstacles()
    print("LAST SURVIVOR — Prototype 01 ready")

func _create_test_obstacles() -> void:
    var positions: Array[Vector3] = [
        Vector3(-6, 0.65, -5), Vector3(5, 0.65, -8),
        Vector3(9, 0.65, 3), Vector3(-10, 0.65, 6),
        Vector3(2, 0.65, -14), Vector3(-3, 0.65, 13),
        Vector3(13, 0.65, -12), Vector3(-14, 0.65, -10)
    ]
    var crate_material := StandardMaterial3D.new()
    crate_material.albedo_color = Color(0.34, 0.25, 0.16)
    crate_material.roughness = 0.92

    for i in positions.size():
        var obstacle := StaticBody3D.new()
        obstacle.name = "SupplyCrate_%02d" % (i + 1)
        obstacle.position = positions[i]

        var mesh_instance := MeshInstance3D.new()
        var crate_mesh := BoxMesh.new()
        crate_mesh.size = Vector3(1.5, 1.3, 1.5)
        mesh_instance.mesh = crate_mesh
        mesh_instance.material_override = crate_material
        obstacle.add_child(mesh_instance)

        var collision := CollisionShape3D.new()
        var crate_shape := BoxShape3D.new()
        crate_shape.size = crate_mesh.size
        collision.shape = crate_shape
        obstacle.add_child(collision)
        add_child(obstacle)
