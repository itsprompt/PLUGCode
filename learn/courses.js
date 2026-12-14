(() => {
  "use strict";

  const pythonHeader = `from plug import *
import plug

plug.scriptDetails(
    scriptTitle = "PLUGCode Lesson",
    scriptAuthor = "Student",
    scriptVersion = "1.0.0",
    scriptDescription = "A robotics programming example",
    scriptOrganization = "PLUGCode Learn",
    scriptLicense = "Private",
    scriptCategory = "Robotics",
    scriptFirmware = "1.0.0",
)`;

  function lesson(
    id,
    title,
    introduction,
    concepts,
    example,
    exercise,
    question,
    options,
    answer,
    explanation,
    mistakes = [],
  ) {
    return {
      id,
      title,
      introduction,
      concepts,
      example,
      exercise,
      mistakes,
      quiz: {
        question,
        options,
        answer: options[answer],
        explanation,
      },
    };
  }

  function course(id, title, category, difficulty, description, mode, lessons) {
    return {
      id,
      title,
      category,
      difficulty,
      description,
      lessons: lessons.map((item, index) => ({
        ...item,

        mode,

        duration: `${12 + (index % 3) * 3} min`,

        objectives: [
          ...item.concepts,
          `Complete the exercise: ${item.exercise}`,
        ],

        example:
          mode === "python"
            ? `${pythonHeader}\n\n${item.example}`
            : item.example,

        steps: [
          "Read the explanation and learning objectives.",
          `Open the ${mode === "python" ? "Python" : "Blocks"} editor.`,
          "Connect to the virtual robot.",
          "Create and run the example program.",
          "Observe the simulator and output panel.",
          "Complete the practical exercise.",
          "Answer the knowledge-check question.",
        ],

        mistakes: [
          ...item.mistakes,
          mode === "python"
            ? "Check capitalization, parentheses and indentation."
            : "Ensure all required blocks are connected correctly.",
        ],

        summary: item.quiz.explanation,
      })),
    };
  }

  // ==========================================
  // COURSE 1: INTRODUCTION TO PLUGCODE
  // ==========================================

  const introduction = course(
    "introduction",
    "Introduction to PLUGCode",
    "Getting started",
    "Beginner",
    "Discover virtual robotics and create your first programs.",
    "python",
    [
      lesson(
        "intro-1",
        "Welcome to PLUGCode",
        "PLUGCode is a virtual robotics programming environment. You can write programs, execute commands and observe a simulated robot without requiring physical robotics equipment. Your first program will communicate with the output panel using Serial.",
        [
          "Understand the purpose of PLUGCode.",
          "Recognize the relationship between code and robot behavior.",
          "Use Serial to display a message.",
        ],
        `Serial("Welcome to PLUGCode!")`,
        "Change the message to introduce yourself.",
        "Which command displays a message in the output panel?",
        ["Motor(1)", 'Serial("Hello")', "LED(2)"],
        1,
        "Serial sends information to the output panel, allowing a program to communicate with its programmer.",
        [
          "Text messages must be enclosed in quotation marks.",
          "Serial is case-sensitive.",
        ],
      ),

      lesson(
        "intro-2",
        "Understanding virtual robotics",
        "A robot receives instructions from a program and performs actions using its components. PLUGCode simulates these components so you can observe their behavior. A virtual motor responds to commands that control its speed and movement.",
        [
          "Understand how software controls a robot.",
          "Create a motor object.",
          "Start and stop a virtual motor.",
        ],
        `motor = Motor(1)

motor.spin(30)
wait(1)
motor.stop()`,
        "Change the motor speed to 60 and run it for two seconds.",
        "Which method stops the motor?",
        ["spin()", "on()", "stop()"],
        2,
        "The stop() method sets the motor's speed to zero.",
        [
          "Do not confuse spin() with stop().",
          "Keep motor speeds within the supported range.",
        ],
      ),

      lesson(
        "intro-3",
        "Exploring the programming environment",
        "The PLUGCode editor contains a programming area, simulator, output panel and execution controls. The editor is where you create instructions. The simulator displays component behavior, while the output panel displays messages and errors.",
        [
          "Identify the programming editor.",
          "Observe component behavior in the simulator.",
          "Understand the purpose of the output panel.",
        ],
        `Serial("Turning LED on")

led = LED(2)
led.on()

wait(1)

led.off()
Serial("Finished")`,
        "Observe the LED in the simulator and identify both Serial messages.",
        "Where can you observe the virtual LED?",
        ["The simulator", "The file menu", "The metadata editor"],
        0,
        "The simulator visually represents the behavior of virtual robot components.",
      ),

      lesson(
        "intro-4",
        "Creating your first program",
        "A complete robotics program contains a sequence of instructions that work together. Commands are executed in order. By combining movement, lighting, delays and output messages, you can create predictable robot behavior.",
        [
          "Combine multiple robotics commands.",
          "Understand sequential execution.",
          "Finish a program with components stopped.",
        ],
        `motor = Motor(1)
led = LED(2)

Serial("Starting")

motor.spin(40)
led.on()

wait(2)

motor.stop()
led.off()

Serial("Finished")`,
        "Make the program run for three seconds at 70 percent motor speed.",
        "Why is wait() placed before motor.stop()?",
        [
          "To allow the motor to run for a duration",
          "To create another motor",
          "To delete the program",
        ],
        0,
        "The wait command delays subsequent instructions, allowing the motor to remain active for the requested duration.",
      ),
    ],
  );

  // ==========================================
  // COURSE 2: ROBOTICS WITH BLOCKS
  // ==========================================

  const blocks = course(
    "robotics-blocks",
    "Robotics with Blocks",
    "Visual programming",
    "Beginner",
    "Learn robotics programming using visual Blockly blocks.",
    "blocks",
    [
      lesson(
        "blocks-1",
        "Introduction to block programming",
        "Block programming allows you to construct programs by connecting visual instructions. Each block represents a programming operation. Connected statement blocks form a sequence that executes in order.",
        [
          "Understand visual programming.",
          "Connect statement blocks.",
          "Create a Serial output sequence.",
        ],
        `[Serial: "Hello PLUGCode"]`,
        "Create a block program that displays a welcome message.",
        "What does a programming block represent?",
        ["A programming instruction", "A physical motor", "A saved image"],
        0,
        "A block represents a programming instruction or expression.",
      ),

      lesson(
        "blocks-2",
        "Understanding program sequences",
        "A sequence is an ordered collection of instructions. Changing the order of connected blocks changes when their actions occur. Predicting execution order is an essential programming skill.",
        [
          "Understand sequential execution.",
          "Predict the order of output.",
          "Arrange connected blocks correctly.",
        ],
        `[Serial: "First"]
        ↓
[Serial: "Second"]
        ↓
[Serial: "Third"]`,
        "Reverse the order of the three messages.",
        "Which message appears first?",
        ["Third", "First", "Second"],
        1,
        "Connected statement blocks execute from the beginning of the sequence.",
      ),

      lesson(
        "blocks-3",
        "Serial output",
        "Serial output helps programmers understand what their programs are doing. You can display messages before and after important actions to identify which parts of a program have executed.",
        [
          "Display diagnostic messages.",
          "Understand program feedback.",
          "Use multiple Serial instructions.",
        ],
        `[Serial: "System starting"]
        ↓
[Wait: 1 second]
        ↓
[Serial: "System ready"]`,
        "Create three status messages separated by delays.",
        "Why is Serial output useful?",
        [
          "It increases motor power",
          "It provides information about execution",
          "It changes the website theme",
        ],
        1,
        "Serial output provides feedback that helps you understand and debug program execution.",
      ),

      lesson(
        "blocks-4",
        "Controlling motors",
        "Motors convert programming instructions into movement. A motor command specifies a port and speed. A separate stop command ends the movement.",
        [
          "Select a motor port.",
          "Set motor speed.",
          "Stop a motor after a delay.",
        ],
        `[Spin motor: Port 1, Speed 50]
        ↓
[Wait: 2 seconds]
        ↓
[Stop motor: Port 1]`,
        "Run motor 1 at speed 75 for three seconds.",
        "Which value controls motor movement intensity?",
        ["Speed", "Serial text", "LED state"],
        0,
        "The speed value controls the motor's commanded speed.",
      ),

      lesson(
        "blocks-5",
        "Controlling LEDs",
        "An LED is an output component that can communicate information using light. LEDs are useful for displaying status, warnings and completion signals.",
        ["Turn an LED on.", "Turn an LED off.", "Create a timed light signal."],
        `[LED on: Port 2]
        ↓
[Wait: 1 second]
        ↓
[LED off: Port 2]`,
        "Create an LED signal lasting three seconds.",
        "Which action disables the LED?",
        ["Motor stop", "LED off", "Serial"],
        1,
        "The LED off instruction disables the light.",
      ),

      lesson(
        "blocks-6",
        "Waiting and timing",
        "Programs normally execute instructions rapidly. A wait instruction introduces a delay, allowing a component to remain in its current state for a specified duration.",
        [
          "Understand execution timing.",
          "Insert delays between actions.",
          "Use fractional seconds.",
        ],
        `[LED on: Port 2]
        ↓
[Wait: 0.5 seconds]
        ↓
[LED off: Port 2]`,
        "Compare a half-second flash with a two-second flash.",
        "What does a wait instruction do?",
        [
          "Pauses program execution",
          "Deletes connected blocks",
          "Changes motor direction",
        ],
        0,
        "Wait pauses the execution sequence before the next instruction.",
      ),

      lesson(
        "blocks-7",
        "Variables",
        "Variables store information that can be reused throughout a program. Instead of repeating a number in several places, you can assign it to a variable and refer to that variable later.",
        [
          "Create a variable.",
          "Assign a numeric value.",
          "Reuse a stored value.",
        ],
        `[Set speed to 60]
        ↓
[Serial: speed]
        ↓
[Set speed to 80]
        ↓
[Serial: speed]`,
        "Create a variable named duration and display its value.",
        "What is a variable used for?",
        [
          "Storing information",
          "Connecting physical wires",
          "Deleting the simulator",
        ],
        0,
        "A variable stores a value that can be read or changed during execution.",
      ),

      lesson(
        "blocks-8",
        "Loops and repetition",
        "A loop repeats a group of instructions. Loops reduce duplication and make programs easier to modify. A repeat loop is useful when the number of repetitions is known.",
        [
          "Understand repeated execution.",
          "Create a repeat loop.",
          "Place multiple instructions inside a loop.",
        ],
        `[Repeat 3 times]
    [LED on: Port 2]
    [Wait: 0.5 seconds]
    [LED off: Port 2]
    [Wait: 0.5 seconds]`,
        "Change the program to blink five times.",
        "How many times does a repeat-3 loop execute?",
        ["2", "3", "Forever"],
        1,
        "A repeat loop executes its contents the specified number of times.",
      ),

      lesson(
        "blocks-9",
        "Conditions and logic",
        "Conditions allow a program to make decisions. An if statement executes its enclosed instructions only when its condition is true.",
        [
          "Understand true and false conditions.",
          "Use an if statement.",
          "Compare stored values.",
        ],
        `[Set speed to 60]

[If speed > 50]
    [Serial: "High speed"]
[Else]
    [Serial: "Low speed"]`,
        "Change speed to 30 and observe which message appears.",
        "When does an if statement execute its body?",
        [
          "When its condition is true",
          "Only when a motor stops",
          "Every time regardless of the condition",
        ],
        0,
        "An if statement executes its body when the associated condition evaluates to true.",
      ),

      lesson(
        "blocks-10",
        "Building your first complete robot program",
        "Complete robot programs combine sequences, component control, timing and feedback. Designing a predictable beginning and ending state makes a program easier to understand and debug.",
        [
          "Combine motor and LED instructions.",
          "Use timing and Serial feedback.",
          "Create a complete execution sequence.",
        ],
        `[Serial: "Starting"]
        ↓
[Spin motor: Port 1, Speed 40]
        ↓
[LED on: Port 2]
        ↓
[Wait: 2 seconds]
        ↓
[Stop motor: Port 1]
        ↓
[LED off: Port 2]
        ↓
[Serial: "Complete"]`,
        "Extend the sequence with three LED flashes after stopping the motor.",
        "What should a completed timed movement program do?",
        ["Leave the motor running", "Stop the motor", "Remove all blocks"],
        1,
        "Stopping the motor establishes a predictable final state.",
      ),
    ],
  );

  // ==========================================
  // COURSE 3: ROBOTICS WITH PYTHON
  // ==========================================

  const python = course(
    "robotics-python",
    "Robotics with Python",
    "Text programming",
    "Beginner to Intermediate",
    "Learn Python programming and control virtual robotics components.",
    "python",
    [
      lesson(
        "python-1",
        "Introduction to Python",
        "Python is a text-based programming language. Instead of connecting visual blocks, you write instructions using keywords, expressions and function calls. PLUGCode provides the plug module for robotics programming.",
        [
          "Understand text-based programming.",
          "Recognize function calls.",
          "Use the PLUG runtime.",
        ],
        `Serial("Python is ready")
Serial("Starting robotics")`,
        "Display three different messages.",
        "Which module provides PLUGCode robotics commands?",
        ["random", "plug", "html"],
        1,
        "The plug module provides the robotics programming interfaces.",
      ),

      lesson(
        "python-2",
        "Python syntax and indentation",
        "Python uses indentation to identify statements belonging to loops, functions and conditions. Incorrect indentation can change program behavior or cause an execution error.",
        [
          "Understand indentation.",
          "Recognize a Python code block.",
          "Use a simple for loop.",
        ],
        `for index in range(3):
    Serial(str(index))

Serial("Finished")`,
        "Modify the loop to display numbers from zero to four.",
        "How does Python identify statements inside a loop?",
        ["Curly braces", "Indentation", "HTML tags"],
        1,
        "Python uses indentation to define the body of a code block.",
        ["Use consistent indentation, preferably four spaces."],
      ),

      lesson(
        "python-3",
        "Serial output",
        "Serial allows a program to display information while it runs. Output messages are particularly useful for observing values, identifying execution stages and diagnosing problems.",
        [
          "Display strings.",
          "Convert numbers to strings.",
          "Report execution stages.",
        ],
        `speed = 50

Serial("System ready")
Serial("Speed: " + str(speed))

wait(1)

Serial("Finished")`,
        "Create a variable named duration and display it using Serial.",
        "What does str() do?",
        ["Converts a value to text", "Stops a motor", "Creates a loop"],
        0,
        "The str() function converts a value into its string representation.",
      ),

      lesson(
        "python-4",
        "Variables and data types",
        "Variables associate names with values. Python supports integers, floating-point numbers, strings and booleans. Choosing an appropriate data type makes calculations and decisions easier.",
        [
          "Assign values to variables.",
          "Recognize common data types.",
          "Reuse variables in motor commands.",
        ],
        `speed = 50
duration = 2
message = "Running"
active = True

motor = Motor(1)

Serial(message)

motor.spin(speed)
wait(duration)
motor.stop()`,
        "Change the speed and duration variables without changing the motor instructions.",
        "What data type is True?",
        ["String", "Integer", "Boolean"],
        2,
        "True and False are Boolean values.",
      ),

      lesson(
        "python-5",
        "Motor programming",
        "A motor object represents a virtual motor connected to a numbered port. The spin method sets its commanded speed, while stop ends movement.",
        [
          "Create a motor object.",
          "Set a motor speed.",
          "Stop the motor after a delay.",
        ],
        `motor = Motor(1)

motor.spin(60)
wait(2)
motor.stop()`,
        "Run the motor at speed 25 for one second, then at speed 75 for another second.",
        "Which method changes the motor speed?",
        ["stop()", "spin()", "pressed()"],
        1,
        "The spin() method applies the requested motor speed.",
      ),

      lesson(
        "python-6",
        "LED programming",
        "An LED provides visual output. It can represent whether a robot is running, waiting or finished. You can control an LED independently of a motor when they use different ports.",
        [
          "Create an LED object.",
          "Enable and disable the LED.",
          "Create a timed visual signal.",
        ],
        `led = LED(2)

led.on()
wait(1)
led.off()`,
        "Create two LED flashes separated by a one-second delay.",
        "Which method disables the LED?",
        ["off()", "stop()", "spin()"],
        0,
        "The off() method switches the LED off.",
      ),

      lesson(
        "python-7",
        "Timing and delays",
        "Timing controls when instructions execute. The wait function pauses execution for a duration expressed in seconds. Fractional values allow shorter delays.",
        [
          "Use delays in seconds.",
          "Use fractional durations.",
          "Predict timed output.",
        ],
        `led = LED(2)

led.on()
wait(0.5)
led.off()

wait(1)

led.on()
wait(2)
led.off()`,
        "Create a short flash followed by a long flash.",
        "How long is wait(0.5)?",
        ["Half a second", "Five seconds", "Fifty seconds"],
        0,
        "The value 0.5 represents half a second.",
      ),

      lesson(
        "python-8",
        "Loops",
        "A for loop repeats instructions for each value in a sequence. The range function generates a sequence of integers, making it convenient for repeating robotics actions.",
        ["Use range().", "Create a for loop.", "Repeat component actions."],
        `led = LED(2)

for count in range(3):
    Serial("Flash " + str(count + 1))

    led.on()
    wait(0.5)

    led.off()
    wait(0.5)`,
        "Make the LED flash six times.",
        "How many iterations does range(3) produce?",
        ["2", "3", "4"],
        1,
        "range(3) generates the values 0, 1 and 2.",
      ),

      lesson(
        "python-9",
        "Conditional statements",
        "Conditional statements allow a program to choose between different actions. Python uses if, elif and else to execute instructions according to evaluated conditions.",
        [
          "Evaluate a comparison.",
          "Use if and else.",
          "Choose between motor speeds.",
        ],
        `speed = 60
motor = Motor(1)

if speed > 50:
    Serial("High speed")
else:
    Serial("Low speed")

motor.spin(speed)
wait(1)
motor.stop()`,
        "Add another condition that identifies a speed of zero.",
        "When does the else branch execute?",
        [
          "When the preceding condition is false",
          "Before the if statement",
          "Only when the program crashes",
        ],
        0,
        "An else branch executes when the preceding applicable conditions are false.",
      ),

      lesson(
        "python-10",
        "Functions and reusable code",
        "Functions group instructions into reusable operations. Parameters allow the same function to work with different values. Functions reduce repeated code and improve organization.",
        [
          "Define a function.",
          "Use a function parameter.",
          "Call a function multiple times.",
        ],
        `led = LED(2)

def blink(duration):
    led.on()
    wait(duration)
    led.off()
    wait(duration)

blink(0.5)
blink(1)
blink(0.25)`,
        "Create a function that performs a timed motor movement.",
        "Which keyword defines a Python function?",
        ["function", "def", "create"],
        1,
        "Python uses the def keyword to define a function.",
      ),
    ],
  );

  // ==========================================
  // COURSE 4: MOTORS AND LEDS
  // ==========================================

  const motorsAndLeds = course(
    "motors-leds",
    "Motors and LEDs",
    "Hardware output",
    "Intermediate",
    "Develop precise control over virtual motors and lighting.",
    "python",
    [
      lesson(
        "motors-leds-1",
        "Understanding virtual motors",
        "Motor ports identify individual virtual components. Each port must be assigned consistently. A port assigned to a motor should not also be assigned to an LED during the same execution.",
        [
          "Understand component ports.",
          "Control two motor objects.",
          "Avoid conflicting port assignments.",
        ],
        `motor1 = Motor(1)
motor2 = Motor(2)

motor1.spin(40)
motor2.spin(40)

wait(1)

motor1.stop()
motor2.stop()`,
        "Run motor 1 at speed 30 and motor 2 at speed 60.",
        "Can the same port be assigned to both a motor and an LED?",
        ["Yes", "No", "Only during a wait"],
        1,
        "A component port must have a consistent component assignment during execution.",
      ),

      lesson(
        "motors-leds-2",
        "Motor direction and speed",
        "Positive and negative motor speeds represent opposite rotation directions. A speed of zero represents a stopped motor. Direction and speed can be changed while a program runs.",
        [
          "Understand signed motor speeds.",
          "Reverse a motor.",
          "Stop between movements.",
        ],
        `motor = Motor(1)

motor.spin(60)
wait(1)

motor.stop()
wait(0.5)

motor.spin(-60)
wait(1)

motor.stop()`,
        "Compare speeds of 30, -30, 80 and -80.",
        "What does a negative motor speed represent?",
        [
          "Opposite rotation direction",
          "An LED command",
          "A programming error",
        ],
        0,
        "Negative speeds command rotation in the opposite direction.",
      ),

      lesson(
        "motors-leds-3",
        "Coordinating motor actions",
        "Multiple motors can receive different instructions within the same program. Coordinating their speeds and timing allows you to create synchronized or opposing movements.",
        [
          "Control multiple motors.",
          "Coordinate motor timing.",
          "Stop all active motors.",
        ],
        `motor1 = Motor(1)
motor2 = Motor(2)

motor1.spin(50)
motor2.spin(50)

wait(1)

motor1.spin(-50)
motor2.spin(50)

wait(1)

motor1.stop()
motor2.stop()`,
        "Create a sequence containing synchronized and opposite motor directions.",
        "Why should both motors be stopped at the end?",
        [
          "To establish a predictable final state",
          "To change their port numbers",
          "To remove Python variables",
        ],
        0,
        "Stopping all active motors ensures the program finishes with predictable component states.",
      ),

      lesson(
        "motors-leds-4",
        "Understanding LED controls",
        "LEDs provide binary visual output: enabled or disabled. A program can use lighting to communicate important stages without relying exclusively on text output.",
        [
          "Understand binary output.",
          "Create visual status signals.",
          "Combine lighting with Serial messages.",
        ],
        `led = LED(2)

Serial("Active")
led.on()

wait(2)

Serial("Inactive")
led.off()`,
        "Create a visual signal that indicates the beginning and end of a task.",
        "Which states can a basic LED represent?",
        ["On and off", "Forward and reverse", "Fast and slow"],
        0,
        "A basic LED represents two output states: on and off.",
      ),

      lesson(
        "motors-leds-5",
        "Creating lighting sequences",
        "A lighting sequence consists of multiple LED states separated by delays. Different timing patterns can communicate different conditions, such as normal operation or a warning.",
        [
          "Create repeated light patterns.",
          "Control flash duration.",
          "Design recognizable visual signals.",
        ],
        `led = LED(2)

for count in range(3):
    led.on()
    wait(0.2)
    led.off()
    wait(0.2)

wait(1)

led.on()
wait(2)
led.off()`,
        "Create a pattern containing two short flashes and one long flash.",
        "What separates individual flashes?",
        ["An off state and a delay", "A motor port", "A metadata field"],
        0,
        "An off state followed by a delay makes individual flashes visually distinguishable.",
      ),

      lesson(
        "motors-leds-6",
        "Combining motors and LEDs",
        "A motor and LED can work together to communicate robot activity. Assign each component a different port and coordinate their instructions so the light reflects the motor's operating state.",
        [
          "Assign separate component ports.",
          "Synchronize motor and LED behavior.",
          "Create a complete cleanup sequence.",
        ],
        `motor = Motor(1)
led = LED(2)

led.on()
motor.spin(50)

wait(2)

motor.stop()
led.off()

Serial("Operation complete")`,
        "Make the LED flash twice after the motor stops.",
        "Why must the motor and LED use separate ports?",
        [
          "To avoid conflicting component assignments",
          "To increase Python execution speed",
          "To change the LED color",
        ],
        0,
        "Separate ports prevent conflicting component assignments.",
      ),
    ],
  );

  // ==========================================
  // COURSE 5: CONTROLLER PROGRAMMING
  // ==========================================

  const controller = course(
    "controller",
    "Controller Programming",
    "Controller",
    "Intermediate",
    "Create interactive robot programs using the virtual PLUG Controller.",
    "python",
    [
      lesson(
        "controller-1",
        "Introduction to the PLUG Controller",
        "The virtual PLUG Controller provides input buttons that a program can inspect. Controller buttons do not automatically control motors. Your program decides what each button does.",
        [
          "Create a Controller object.",
          "Understand programmable input.",
          "Detect a button state.",
        ],
        `controller = Controller()

Serial("Hold A to activate")

for count in range(100):
    if controller.pressed("A"):
        Serial("A pressed")
        break

    await controllerWait()`,
        "Change the program to detect button B.",
        "Do controller buttons automatically move the robot?",
        ["Yes", "No, the program defines their behavior", "Only button A does"],
        1,
        "Controller buttons provide input. Your program determines the actions associated with those inputs.",
      ),

      lesson(
        "controller-2",
        "Understanding controller buttons",
        "The controller provides directional buttons and letter buttons A through F. Programs refer to these buttons using their supported names.",
        [
          "Identify directional buttons.",
          "Identify letter buttons.",
          "Check several input states.",
        ],
        `controller = Controller()

buttons = [
    "UP", "DOWN", "LEFT", "RIGHT",
    "A", "B", "C", "D", "E", "F"
]

for count in range(100):
    for button in buttons:
        if controller.pressed(button):
            Serial(button)

    await controllerWait()`,
        "Modify the program to display only directional button names.",
        "Which is a supported directional button name?",
        ["NORTH", "TOP", "UP"],
        2,
        "UP is the supported name for the upward directional button.",
      ),

      lesson(
        "controller-3",
        "Detecting button presses",
        "A single pressed() call checks the current button state. To respond continuously, a program must check the controller repeatedly. controllerWait allows the asynchronous runtime to process controller updates between checks.",
        [
          "Understand controller polling.",
          "Use asynchronous controller waits.",
          "Detect changes in input state.",
        ],
        `controller = Controller()
previous = False

for count in range(300):
    current = controller.pressed("A")

    if current and not previous:
        Serial("A was pressed")

    previous = current

    await controllerWait()`,
        "Detect a new press of button B without repeatedly printing while it is held.",
        "Why should a controller polling loop use controllerWait?",
        [
          "To allow controller updates to be processed",
          "To increase motor speed",
          "To erase the previous input state",
        ],
        0,
        "The asynchronous controller wait allows input updates to be processed between polling iterations.",
      ),

      lesson(
        "controller-4",
        "Programming directional controls",
        "Directional controls can be mapped to motor commands. The program should also define what happens when no direction is pressed, preventing unintended continued movement.",
        [
          "Map direction buttons to motor actions.",
          "Handle positive and negative movement.",
          "Define an idle state.",
        ],
        `controller = Controller()
motor = Motor(1)

while True:
    if controller.pressed("UP"):
        motor.spin(50)

    elif controller.pressed("DOWN"):
        motor.spin(-50)

    else:
        motor.stop()

    await controllerWait()`,
        "Assign LEFT and RIGHT to different motor speeds.",
        "What should happen when neither direction is pressed?",
        [
          "The motor stops",
          "The motor runs at full speed",
          "The controller is deleted",
        ],
        0,
        "An explicit idle state prevents the motor from continuing its previous action.",
        [
          "Use the editor's Stop control to end the continuous program.",
          "Do not omit await controllerWait() from the polling loop.",
        ],
      ),

      lesson(
        "controller-5",
        "Assigning actions to buttons A–F",
        "Letter buttons can control independent robot features. Separate conditions allow multiple inputs to be processed during the same polling iteration.",
        [
          "Assign custom button actions.",
          "Control independent components.",
          "Handle simultaneous input.",
        ],
        `controller = Controller()
motor = Motor(1)
led = LED(2)

while True:
    if controller.pressed("A"):
        led.on()
    else:
        led.off()

    if controller.pressed("B"):
        motor.spin(60)
    else:
        motor.stop()

    await controllerWait()`,
        "Assign button C to reverse the motor while keeping A responsible for the LED.",
        "Why are separate if statements useful here?",
        [
          "They allow independent actions",
          "They prevent every button from working",
          "They change component ports",
        ],
        0,
        "Independent conditions allow the LED and motor to respond to separate inputs.",
      ),

      lesson(
        "controller-6",
        "Building a remote-controlled robot",
        "A remote-control program repeatedly reads user input and translates it into component actions. Clear input priorities and a default stopped state make remote-control behavior predictable.",
        [
          "Combine controller inputs.",
          "Coordinate two motors.",
          "Implement directional priorities.",
        ],
        `controller = Controller()

left = Motor(1)
right = Motor(2)

while True:
    if controller.pressed("UP"):
        left.spin(50)
        right.spin(50)

    elif controller.pressed("DOWN"):
        left.spin(-50)
        right.spin(-50)

    elif controller.pressed("LEFT"):
        left.spin(-30)
        right.spin(30)

    elif controller.pressed("RIGHT"):
        left.spin(30)
        right.spin(-30)

    else:
        left.stop()
        right.stop()

    await controllerWait()`,
        "Add a button that changes the commanded movement speed.",
        "Why is the final else branch important?",
        [
          "It provides an idle state",
          "It creates another controller",
          "It disables Python",
        ],
        0,
        "The final else branch stops both motors when no recognized movement input is active.",
      ),
    ],
  );

  // ==========================================
  // COURSE 6: ADVANCED ROBOTICS
  // ==========================================

  const advanced = course(
    "advanced",
    "Advanced Robotics",
    "Engineering",
    "Advanced",
    "Develop organized, reusable and predictable robotics algorithms.",
    "python",
    [
      lesson(
        "advanced-1",
        "Designing robot algorithms",
        "An algorithm is an ordered set of instructions designed to solve a problem. Before writing a robotics program, identify its inputs, required actions, timing and final component states.",
        [
          "Describe robot behavior before coding.",
          "Divide a task into smaller operations.",
          "Implement a timed movement algorithm.",
        ],
        `motor = Motor(1)

def move(speed, duration):
    motor.spin(speed)
    wait(duration)
    motor.stop()

move(40, 1)
wait(0.5)
move(-40, 1)`,
        "Design a movement algorithm containing three different speeds.",
        "What should you define before implementing an algorithm?",
        [
          "Its required behavior",
          "Its filename extension",
          "Its achievement icon",
        ],
        0,
        "Defining required behavior helps establish the instructions and conditions needed to solve the problem.",
      ),

      lesson(
        "advanced-2",
        "Combining conditions and loops",
        "Loops provide repeated execution, while conditions determine which actions occur during each iteration. Together, they allow a robot to respond continuously to changing inputs.",
        [
          "Combine repeated execution with decisions.",
          "Process controller input.",
          "Maintain predictable component states.",
        ],
        `controller = Controller()
led = LED(2)

for count in range(300):
    if controller.pressed("A"):
        led.on()
    else:
        led.off()

    await controllerWait()

led.off()`,
        "Modify the program so that either A or B activates the LED.",
        "Which structure enables repeated decisions?",
        [
          "A loop containing a condition",
          "A single variable",
          "A metadata declaration",
        ],
        0,
        "A condition inside a loop is evaluated repeatedly as execution progresses.",
      ),

      lesson(
        "advanced-3",
        "Organizing reusable functions",
        "Reusable functions reduce duplication by grouping related instructions into named operations. A cleanup function is particularly useful when several components must return to their inactive states.",
        [
          "Organize related operations.",
          "Reuse cleanup instructions.",
          "Reduce duplicated code.",
        ],
        `motor = Motor(1)
led = LED(2)

def start_operation(speed):
    motor.spin(speed)
    led.on()

def stop_all():
    motor.stop()
    led.off()

start_operation(40)
wait(1)
stop_all()

wait(0.5)

start_operation(70)
wait(1)
stop_all()`,
        "Create another function that reverses the motor and activates the LED.",
        "Why is stop_all() useful?",
        [
          "It centralizes cleanup operations",
          "It executes automatically without being called",
          "It creates new hardware",
        ],
        0,
        "A shared cleanup function makes it easier to apply the same final state in multiple places.",
      ),

      lesson(
        "advanced-4",
        "Understanding program state",
        "Program state describes information that changes during execution. State variables can represent whether a robot is active, which mode is selected or whether an input was previously pressed.",
        [
          "Represent behavior using Boolean state.",
          "Detect input transitions.",
          "Toggle an output state.",
        ],
        `controller = Controller()
led = LED(2)

active = False
previous = False

while True:
    current = controller.pressed("A")

    if current and not previous:
        active = not active

        if active:
            led.on()
        else:
            led.off()

    previous = current

    await controllerWait()`,
        "Use button B to reset the active state to False.",
        "What does active represent?",
        ["The current program state", "A component port", "A Python import"],
        0,
        "The active variable records whether the program's controlled feature is enabled.",
      ),

      lesson(
        "advanced-5",
        "Coordinating multiple robot components",
        "Component coordination requires consistent port assignments, predictable execution order and shared timing. A motor and LED can cooperate to represent movement and operational status.",
        [
          "Coordinate independent components.",
          "Design shared execution timing.",
          "Maintain consistent port assignments.",
        ],
        `motor = Motor(1)
led = LED(2)

for speed in [30, 60, 90]:
    Serial("Speed: " + str(speed))

    motor.spin(speed)
    led.on()

    wait(1)

    motor.stop()
    led.off()

    wait(0.5)

Serial("Sequence complete")`,
        "Create a coordinated sequence containing forward and reverse movement.",
        "What prevents component assignment conflicts?",
        [
          "Using separate ports",
          "Removing all delays",
          "Increasing motor speed",
        ],
        0,
        "Separate component ports prevent conflicting hardware assignments.",
      ),

      lesson(
        "advanced-6",
        "Debugging with PLUGCode Explainer",
        "Debugging is the process of identifying and correcting problems in a program. PLUGCode Explainer provides guidance for supported execution errors. Read the error information, identify the relevant instruction and make one correction at a time.",
        [
          "Identify programming errors.",
          "Use the output panel and Explainer.",
          "Test corrections systematically.",
        ],
        `motor = Motor(1)

Serial("Testing motor")

motor.spin(50)
wait(1)
motor.stop()

Serial("Test complete")`,
        "Temporarily change motor.spin(50) to motor.spinn(50). Run the program, inspect the error, and restore the correct method.",
        "What should you do first when a program reports an error?",
        [
          "Read the error information",
          "Delete the entire project",
          "Change every variable",
        ],
        0,
        "Reading the error information helps identify the cause before making unnecessary changes.",
      ),

      lesson(
        "advanced-7",
        "Developing an automated robot",
        "An automated program performs a planned sequence without requiring continuous manual input. Automation combines instructions, timing and feedback to achieve predictable behavior.",
        [
          "Design automated sequences.",
          "Reuse timed movement functions.",
          "Provide operational feedback.",
        ],
        `motor = Motor(1)
led = LED(2)

def operation(speed, duration):
    led.on()
    motor.spin(speed)

    wait(duration)

    motor.stop()
    led.off()

    wait(0.5)

Serial("Automation starting")

operation(40, 1)
operation(-40, 1)
operation(70, 2)

Serial("Automation complete")`,
        "Extend the automated sequence with two additional movement stages.",
        "What makes this program automated?",
        [
          "It performs a planned sequence independently",
          "It requires every button to be held",
          "It only displays text",
        ],
        0,
        "An automated program executes its planned instructions without continuous manual control.",
      ),

      lesson(
        "advanced-8",
        "Final robotics engineering project",
        "The final project combines the skills developed throughout PLUGCode Learn. Design a robot program with clear behavior, reusable functions, component coordination, input handling and diagnostic feedback.",
        [
          "Apply multiple programming concepts.",
          "Organize a complete robotics project.",
          "Test normal operation and final component states.",
        ],
        `controller = Controller()
motor = Motor(1)
led = LED(2)

def stop_all():
    motor.stop()
    led.off()

def operate(speed):
    motor.spin(speed)
    led.on()

Serial("Robot ready")

for count in range(500):
    if controller.pressed("A"):
        operate(60)

    elif controller.pressed("B"):
        operate(-60)

    else:
        stop_all()

    if controller.pressed("F"):
        Serial("Exit requested")
        break

    await controllerWait()

stop_all()

Serial("Project complete")`,
        "Extend the project with adjustable speed, additional status messages and a distinct LED warning sequence. Document how each controller button works and test every behavior.",
        "What makes a complete robotics project reliable?",
        [
          "Predictable behavior, testing and cleanup",
          "Using as many commands as possible",
          "Avoiding all functions",
        ],
        0,
        "Reliable robotics programs have defined behavior, organized instructions, useful feedback and predictable final states.",
      ),
    ],
  );

  // ==========================================
  // EXPORT CURRICULUM
  // ==========================================

  window.PLUGCourses = [
    introduction,
    blocks,
    python,
    motorsAndLeds,
    controller,
    advanced,
  ];

  // ==========================================
  // CURRICULUM DIAGNOSTICS
  // ==========================================

  const lessonIds = new Set();

  let lessonCount = 0;

  for (const currentCourse of window.PLUGCourses) {
    for (const currentLesson of currentCourse.lessons) {
      lessonCount++;

      if (lessonIds.has(currentLesson.id)) {
        console.error(
          "[PLUGCode::Curriculum] ERR_DUPLICATE_LESSON_ID:",
          currentLesson.id,
        );
      }

      lessonIds.add(currentLesson.id);

      if (!currentLesson.quiz.options.includes(currentLesson.quiz.answer)) {
        console.error(
          "[PLUGCode::Curriculum] ERR_INVALID_QUIZ_REFERENCE:",
          currentLesson.id,
        );
      }

      if (!currentLesson.example.trim()) {
        console.error(
          "[PLUGCode::Curriculum] ERR_EMPTY_PROGRAM_EXAMPLE:",
          currentLesson.id,
        );
      }
    }
  }

  console.info(
    `[PLUGCode::Curriculum] Loaded ${window.PLUGCourses.length} courses and ${lessonCount} lessons.`,
  );
})();
