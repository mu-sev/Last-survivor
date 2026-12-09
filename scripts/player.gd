extends CharacterBody3D

@export var move_speed: float = 5.2
@export var acceleration: float = 14.0
@export var gravity: float = 18.0
@export var camera_sensitivity: float = 0.006

@onready var camera_pivot: Node3D = $CameraPivot

var camera_yaw: float = 0.0
var camera_pitch: float = -0.18
var touch_controls: Node = null

func _ready() -> void:
    add_to_group("player")
    camera_pivot.rotation = Vector3(camera_pitch, camera_yaw, 0.0)
    touch_controls = get_tree().get_first_node_in_group("touch_controls")

func _physics_process(delta: float) -> void:
    if touch_controls == null:
        touch_controls = get_tree().get_first_node_in_group("touch_controls")

    var keyboard_input := Vector2.ZERO
    if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
        keyboard_input.x -= 1.0
    if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
        keyboard_input.x += 1.0
    if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
        keyboard_input.y -= 1.0
    if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
        keyboard_input.y += 1.0
    keyboard_input = keyboard_input.normalized()

    var stick_input := Vector2.ZERO
    if touch_controls != null:
        stick_input = touch_controls.move_vector
        var look_change: Vector2 = touch_controls.consume_look_delta()
        camera_yaw -= look_change.x * camera_sensitivity
        camera_pitch = clamp(camera_pitch - look_change.y * camera_sensitivity, -0.85, 0.35)
        camera_pivot.rotation = Vector3(camera_pitch, camera_yaw, 0.0)

    var input_vector := stick_input if stick_input.length() > 0.08 else keyboard_input
    var forward := -camera_pivot.global_basis.z
    var right := camera_pivot.global_basis.x
    var direction := (right * input_vector.x + forward * -input_vector.y)
    direction.y = 0.0
    direction = direction.normalized()

    if direction.length() > 0.05:
        var target_angle := atan2(direction.x, direction.z)
        rotation.y = lerp_angle(rotation.y, target_angle, min(acceleration * delta, 1.0))

    var target_velocity := direction * move_speed
    velocity.x = move_toward(velocity.x, target_velocity.x, acceleration * delta)
    velocity.z = move_toward(velocity.z, target_velocity.z, acceleration * delta)

    if not is_on_floor():
        velocity.y -= gravity * delta
    else:
        velocity.y = 0.0

    move_and_slide()
