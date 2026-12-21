
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 48;
const COLS = 12;
const ROWS = 9;

// 0 = floor, 1 = wall
const map = [
  [1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1]
];

const player = {
  x: 2,
  y: 4
};

const objects = {
  note: {
    x: 3,
    y: 2,
    color: "#d7c6a3",
    found: false
  },
  drawer: {
    x: 7,
    y: 3,
    color: "#9b6449",
    opened: false
  },
  door: {
    x: 10,
    y: 4,
    color: "#684c86"
  }
};

const inventory = [];

let messageOpen = false;
let gameWon = false;

const messageBox = document.getElementById("messageBox");
const messageText = document.getElementById("messageText");
const inventoryDisplay = document.getElementById("inventory");
const objectiveText = document.getElementById("objectiveText");

function showMessage(text) {
  messageText.textContent = text;
  messageBox.classList.add("visible");
  messageOpen = true;
}

function closeMessage() {
  messageBox.classList.remove("visible");
  messageOpen = false;
}

document.getElementById("closeMessage").addEventListener("click", closeMessage);

function drawTile(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
}

function drawRoom() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (map[y][x] === 1) {
        drawTile(x, y, "#30273c");
        ctx.fillStyle = "#493b55";
        ctx.fillRect(x * TILE + 5, y * TILE + 5, 38, 38);
      } else {
        drawTile(x, y, "#66516a");

        ctx.fillStyle = "#715b73";
        ctx.fillRect(x * TILE + 3, y * TILE + 3, 2, 2);
        ctx.fillRect(x * TILE + 34, y * TILE + 29, 2, 2);
      }
    }
  }
}

function drawObjects() {
  // BED
  ctx.fillStyle = "#423e65";
  ctx.fillRect(1 * TILE, 1 * TILE, 2 * TILE, TILE * 1.5);
  ctx.fillStyle = "#c4b2d5";
  ctx.fillRect(1 * TILE + 5, 1 * TILE + 5, 35, 16);
  ctx.fillStyle = "#75638f";
  ctx.fillRect(1 * TILE + 5, 1 * TILE + 24, 85, 30);

  // NOTE
  if (!objects.note.found) {
    ctx.fillStyle = objects.note.color;
    ctx.fillRect(3 * TILE + 10, 2 * TILE + 12, 25, 20);
    ctx.fillStyle = "#79634b";
    ctx.fillRect(3 * TILE + 15, 2 * TILE + 17, 15, 2);
  }

  // DRAWER
  ctx.fillStyle = objects.drawer.color;
  ctx.fillRect(7 * TILE + 3, 3 * TILE + 5, 42, 36);
  ctx.fillStyle = "#e1bd81";
  ctx.fillRect(7 * TILE + 20, 3 * TILE + 18, 8, 6);

  // DOOR
  ctx.fillStyle = objects.door.color;
  ctx.fillRect(10 * TILE + 5, 4 * TILE - 10, 38, 58);
  ctx.fillStyle = "#d4b66e";
  ctx.fillRect(10 * TILE + 34, 4 * TILE + 18, 5, 5);
}

function drawPlayer() {
  const px = player.x * TILE;
  const py = player.y * TILE;

  // Shadow
  ctx.fillStyle = "#25202d";
  ctx.fillRect(px + 10, py + 35, 28, 7);

  // Head
  ctx.fillStyle = "#f0c4a5";
  ctx.fillRect(px + 13, py + 5, 23, 22);

  // Hair
  ctx.fillStyle = "#453044";
  ctx.fillRect(px + 12, py + 4, 25, 8);
  ctx.fillRect(px + 10, py + 10, 5, 12);

  // Body
  ctx.fillStyle = "#9d83bb";
  ctx.fillRect(px + 12, py + 27, 26, 15);

  // Feet
  ctx.fillStyle = "#342b3f";
  ctx.fillRect(px + 12, py + 41, 10, 5);
  ctx.fillRect(px + 29, py + 41, 10, 5);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoom();
  drawObjects();
  drawPlayer();
}

function updateInventory() {
  inventoryDisplay.textContent =
    inventory.length ? inventory.join(", ") : "EMPTY";
}

function updateObjective() {
  if (gameWon) {
    objectiveText.textContent = "Bedroom escaped!";
  } else if (inventory.includes("Bedroom Key")) {
    objectiveText.textContent = "Use the key on the bedroom door.";
  } else if (objects.note.found) {
    objectiveText.textContent = "Use the note's clue to open the drawer.";
  } else {
    objectiveText.textContent = "Find the mysterious note.";
  }
}

function isNearby(object) {
  const distance =
    Math.abs(player.x - object.x) +
    Math.abs(player.y - object.y);

  return distance <= 1;
}

function interact() {
  if (messageOpen || gameWon) return;

  if (isNearby(objects.note) && !objects.note.found) {
    objects.note.found = true;

    showMessage(
      "You found a note. It reads: 'The combination is hidden in plain sight. Remember these numbers: 3 - 1 - 4.'"
    );

    updateObjective();
    render();
    return;
  }

  if (isNearby(objects.drawer)) {
    if (objects.drawer.opened) {
      showMessage("The drawer is empty. You already took everything.");
      return;
    }

    const answer = prompt("Enter the three-digit combination:");

    if (answer === null) return;

    if (answer.trim() === "314") {
      objects.drawer.opened = true;
      inventory.push("Bedroom Key");
      updateInventory();
      updateObjective();

      showMessage(
        "CLICK! The drawer opens. Inside, you discover a small purple key. You obtained: BEDROOM KEY."
      );

      render();
    } else {
      showMessage("Nothing happens. That combination is incorrect.");
    }

    return;
  }

  if (isNearby(objects.door)) {
    if (inventory.includes("Bedroom Key")) {
      gameWon = true;
      updateObjective();

      showMessage(
        "The key turns. The bedroom door slowly opens. You escaped LEVEL 01! But something tells you this house has more secrets..."
      );
    } else {
      showMessage(
        "The door is locked. You need to find its key."
      );
    }

    return;
  }

  showMessage("There is nothing interesting nearby.");
}

function move(dx, dy) {
  if (messageOpen || gameWon) return;

  const nx = player.x + dx;
  const ny = player.y + dy;

  if (
    nx < 0 || nx >= COLS ||
    ny < 0 || ny >= ROWS ||
    map[ny][nx] === 1
  ) return;

  player.x = nx;
  player.y = ny;

  render();
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
      .includes(key)
  ) {
    event.preventDefault();
  }

  if (messageOpen) {
    if (key === "enter" || key === "e" || key === " ") {
      closeMessage();
    }
    return;
  }

  switch (key) {
    case "w":
    case "arrowup":
      move(0, -1);
      break;

    case "s":
    case "arrowdown":
      move(0, 1);
      break;

    case "a":
    case "arrowleft":
      move(-1, 0);
      break;

    case "d":
    case "arrowright":
      move(1, 0);
      break;

    case "e":
    case " ":
      interact();
      break;
  }
});

render();

setTimeout(() => {
  showMessage(
    "You slowly open your eyes. You are inside an unfamiliar bedroom. Find a way out. Perhaps the room is hiding something..."
  );
}, 400);
