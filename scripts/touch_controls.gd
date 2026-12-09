extends Control

var move_vector: Vector2 = Vector2.ZERO
var look_delta: Vector2 = Vector2.ZERO
var joystick_finger: int = -1
var look_finger: int = -1
var joystick_origin: Vector2 = Vector2(135.0, 0.0)
var joystick_current: Vector2 = Vector2.ZERO
const JOYSTICK_RADIUS: float = 82.0

func _ready() -> void:
    add_to_group("touch_controls")
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    mouse_filter = Control.MOUSE_FILTER_STOP

func _process(_delta: float) -> void:
    joystick_origin = Vector2(135.0, size.y - 145.0)
    queue_redraw()

func _gui_input(event: InputEvent) -> void:
    if event is InputEventScreenTouch:
        if event.pressed:
            if event.position.x < size.x * 0.48 and joystick_finger == -1:
                joystick_finger = event.index
                _update_joystick(event.position)
            elif event.position.x >= size.x * 0.48 and look_finger == -1:
                look_finger = event.index
        else:
            if event.index == joystick_finger:
                joystick_finger = -1
                move_vector = Vector2.ZERO
                joystick_current = Vector2.ZERO
            if event.index == look_finger:
                look_finger = -1
    elif event is InputEventScreenDrag:
        if event.index == joystick_finger:
            _update_joystick(event.position)
        elif event.index == look_finger:
            look_delta += event.relative
    elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
        if event.pressed and event.position.x < size.x * 0.48 and joystick_finger == -1:
            joystick_finger = 0
            _update_joystick(event.position)
        elif not event.pressed and joystick_finger == 0:
            joystick_finger = -1
            move_vector = Vector2.ZERO
            joystick_current = Vector2.ZERO
    elif event is InputEventMouseMotion and joystick_finger == 0:
        _update_joystick(event.position)

func _update_joystick(position: Vector2) -> void:
    var offset := position - joystick_origin
    if offset.length() > JOYSTICK_RADIUS:
        offset = offset.normalized() * JOYSTICK_RADIUS
    joystick_current = offset
    move_vector = Vector2(offset.x / JOYSTICK_RADIUS, offset.y / JOYSTICK_RADIUS)

func consume_look_delta() -> Vector2:
    var result := look_delta
    look_delta = Vector2.ZERO
    return result

func _draw() -> void:
    draw_circle(joystick_origin, JOYSTICK_RADIUS, Color(0.08, 0.1, 0.12, 0.30))
    draw_arc(joystick_origin, JOYSTICK_RADIUS, 0.0, TAU, 48, Color(0.85, 0.9, 0.95, 0.55), 3.0)
    var knob_position := joystick_origin + joystick_current
    draw_circle(knob_position, 34.0, Color(0.75, 0.82, 0.9, 0.65))
    draw_string(ThemeDB.fallback_font, Vector2(28.0, 48.0), "LAST SURVIVOR", HORIZONTAL_ALIGNMENT_LEFT, -1.0, 24, Color(1, 1, 1, 0.95))
    draw_string(ThemeDB.fallback_font, Vector2(30.0, 72.0), "PROTOTYPE 01  |  SURVIVAL ZONE", HORIZONTAL_ALIGNMENT_LEFT, -1.0, 13, Color(0.9, 0.94, 0.86, 0.85))
    draw_string(ThemeDB.fallback_font, Vector2(size.x - 190.0, size.y - 72.0), "DRAG TO LOOK", HORIZONTAL_ALIGNMENT_CENTER, 170.0, 16, Color(1, 1, 1, 0.8))
