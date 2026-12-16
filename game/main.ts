let points = 0
let lives = 3
let answer = 0
let deadline = 0
let started = false

function respond(key: number) {
    if (!started) {
        started = true
    } else if (answer == 0 && input.runningTime() < deadline) {
        answer = key
    }
}
input.onButtonPressed(Button.A, function () { respond(1) })
input.onButtonPressed(Button.B, function () { respond(2) })

basic.showIcon(IconNames.Heart, 1)
serial.writeString("READY\n")
while (!started) basic.pause(20)
basic.clearScreen()
basic.pause(450)
while (lives > 0 && points < 9999) {
    let direction = randint(1, 2)
    let limit = Math.max(420, 1600 - points * 40)
    basic.showArrow(direction == 1 ? ArrowNames.West : ArrowNames.East, 1)
    answer = 0
    deadline = input.runningTime() + limit
    serial.writeString("GO:" + limit + "\n")
    while (answer == 0 && input.runningTime() < deadline) basic.pause(10)
    deadline = 0
    basic.clearScreen()
    if (answer == direction) {
        points += 1
        serial.writeString("HIT\n")
    } else {
        lives -= 1
        serial.writeString(answer == 0 ? "LATE\n" : "MISS\n")
        basic.showIcon(IconNames.No, 160)
        basic.clearScreen()
    }
    basic.pause(210)
}
serial.writeString("SCORE:" + points + "\n")
basic.showNumber(points)
