extends Control

var move_vector: Vector2 = Vector2.ZERO
var look_delta: Vector2 = Vector2.ZERO
var joystick_finger: int = -1
var look_finger: int = -1
var joystick_origin: Vector2 = Vector2.ZERO
var joystick_current: Vector2 = Vector2.ZERO
var mouse_look_active: bool = false

const JOYSTICK_RADIUS: float = 82.0
const JOYSTICK_MARGIN: float = 145.0
const LEFT_ZONE_RATIO: float = 0.48

func _ready() -> void:
    add_to_group("touch_controls")
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    # Read input globally so the full-screen HUD cannot swallow touch events
    # before the joystick and camera controls receive them.
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    _reset_joystick()

func _process(_delta: float) -> void:
    if size.x > 0.0 and size.y > 0.0:
        joystick_origin = Vector2(135.0, size.y - JOYSTICK_MARGIN)
    queue_redraw()

func _input(event: InputEvent) -> void:
    var local_event := make_input_local(event)

    if local_event is InputEventScreenTouch:
        var touch := local_event as InputEventScreenTouch
        if touch.pressed:
            if touch.position.x < size.x * LEFT_ZONE_RATIO and joystick_finger == -1:
                joystick_finger = touch.index
                _update_joystick(touch.position)
            elif touch.position.x >= size.x * LEFT_ZONE_RATIO and look_finger == -1:
                look_finger = touch.index
        else:
            if touch.index == joystick_finger:
                joystick_finger = -1
                move_vector = Vector2.ZERO
                joystick_current = Vector2.ZERO
            if touch.index == look_finger:
                look_finger = -1

    elif local_event is InputEventScreenDrag:
        var drag := local_event as InputEventScreenDrag
        if drag.index == joystick_finger:
            _update_joystick(drag.position)
        elif drag.index == look_finger:
            look_delta += drag.relative

    elif local_event is InputEventMouseButton:
        var button := local_event as InputEventMouseButton
        if button.button_index == MOUSE_BUTTON_LEFT:
            if button.pressed:
                if button.position.x < size.x * LEFT_ZONE_RATIO and joystick_finger == -1:
                    joystick_finger = 0
                    _update_joystick(button.position)
                elif button.position.x >= size.x * LEFT_ZONE_RATIO:
                    mouse_look_active = true
            else:
                if joystick_finger == 0:
                    joystick_finger = -1
                    move_vector = Vector2.ZERO
                    joystick_current = Vector2.ZERO
                mouse_look_active = false

    elif local_event is InputEventMouseMotion:
        var motion := local_event as InputEventMouseMotion
        if joystick_finger == 0:
            _update_joystick(motion.position)
        elif mouse_look_active:
            look_delta += motion.relative

func _reset_joystick() -> void:
    joystick_origin = Vector2(135.0, size.y - JOYSTICK_MARGIN)
    joystick_current = Vector2.ZERO
    move_vector = Vector2.ZERO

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
    draw_circle(joystick_origin + joystick_current, 34.0, Color(0.75, 0.82, 0.9, 0.65))
    draw_string(ThemeDB.fallback_font, Vector2(28.0, 48.0), "LAST SURVIVOR", HORIZONTAL_ALIGNMENT_LEFT, -1.0, 24, Color(1, 1, 1, 0.95))
    draw_string(ThemeDB.fallback_font, Vector2(30.0, 72.0), "PROTOTYPE 01  |  SURVIVAL ZONE", HORIZONTAL_ALIGNMENT_LEFT, -1.0, 13, Color(0.9, 0.94, 0.86, 0.85))
    draw_string(ThemeDB.fallback_font, Vector2(size.x - 190.0, size.y - 72.0), "DRAG TO LOOK", HORIZONTAL_ALIGNMENT_CENTER, 170.0, 16, Color(1, 1, 1, 0.8))
