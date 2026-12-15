// Welcome to
// __________         __    __  .__                               __
// \______   \_____ _/  |__/  |_|  |   ____   ______ ____ _____  |  | __ ____
//  |    |  _/\__  \\   __\   __\  | _/ __ \ /  ___//    \\__  \ |  |/ // __ \
//  |    |   \ / __ \|  |  |  | |  |_\  ___/ \___ \|   |  \/ __ \|    <\  ___/
//  |________/(______/__|  |__| |____/\_____>______>___|__(______/__|__\\_____>
//
// This file can be a nice home for your Battlesnake logic and helper functions.
//
// To get you started we've included code to prevent your Battlesnake from moving backwards.
// For more info see docs.battlesnake.com

import runServer from "./server.js";

// info is called when you create your Battlesnake on play.battlesnake.com
// and controls your Battlesnake's appearance
// TIP: If you open your Battlesnake URL in a browser you should see this data
function info() {
  console.log("INFO");

  return {
    apiversion: "1",
    author: "BattleSnake Gang",
    color: "#920e0e",
    head: "dragon",
    tail: "dragon",
  };
}

// start is called when your Battlesnake begins a game
function start() {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end() {
  console.log("GAME OVER\n");
}

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data

function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function getNextPositions(head) {
  return {
    up: { x: head.x, y: head.y + 1 },
    down: { x: head.x, y: head.y - 1 },
    left: { x: head.x - 1, y: head.y },
    right: { x: head.x + 1, y: head.y },
  };
}

function samePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

// Prevent backwards movement
function preventBackwards(isMoveSafe, myHead, myNeck) {
  if (myNeck.x < myHead.x) {
    isMoveSafe.left = false;
  } else if (myNeck.x > myHead.x) {
    isMoveSafe.right = false;
  } else if (myNeck.y < myHead.y) {
    isMoveSafe.down = false;
  } else if (myNeck.y > myHead.y) {
    isMoveSafe.up = false;
  }
}

// Step 1 - Prevent wall collisions
function avoidWalls(isMoveSafe, myHead, board) {
  if (myHead.x === 0) {
    isMoveSafe.left = false;
  }

  if (myHead.x === board.width - 1) {
    isMoveSafe.right = false;
  }

  if (myHead.y === 0) {
    isMoveSafe.down = false;
  }

  if (myHead.y === board.height - 1) {
    isMoveSafe.up = false;
  }
}

// Block movements into occupied or dangerous positions
function blockOccupiedMoves(isMoveSafe, nextPositions, occupiedPositions) {
  for (const [direction, position] of Object.entries(nextPositions)) {
    if (occupiedPositions.some((part) => samePosition(position, part))) {
      isMoveSafe[direction] = false;
    }
  }
}

// Step 2 - Prevent self-collisions
function avoidSelf(isMoveSafe, nextPositions, body) {
  blockOccupiedMoves(isMoveSafe, nextPositions, body.slice(0, -1));
}

// Step 3 - Prevent collisions with other Battlesnakes
function avoidOpponents(isMoveSafe, nextPositions, opponents) {
  for (const opponent of opponents) {
    blockOccupiedMoves(isMoveSafe, nextPositions, opponent.body.slice(0, -1));
  }
}

// Prevent dangerous head-to-head collisions
function avoidHeadToHead(isMoveSafe, nextPositions, opponents, myLength) {
  for (const opponent of opponents) {
    if (opponent.length >= myLength) {
      const opponentHead = opponent.body[0];

      const opponentNextPositions = Object.values(
        getNextPositions(opponentHead),
      );

      blockOccupiedMoves(isMoveSafe, nextPositions, opponentNextPositions);
    }
  }
}

// Step 4 - Find the closest food
function findClosestFood(myHead, food) {
  let closestFood = null;
  let minDistance = Infinity;

  for (const foodItem of food) {
    const distance = manhattanDistance(myHead, foodItem);

    if (distance < minDistance) {
      minDistance = distance;
      closestFood = foodItem;
    }
  }

  return closestFood;
}

// Select the best safe movement direction
function chooseNextMove(safeMoves, nextPositions, closestFood) {
  let nextMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  if (closestFood === null) {
    return nextMove;
  }

  let bestDistance = Infinity;

  for (const direction of safeMoves) {
    const distance = manhattanDistance(nextPositions[direction], closestFood);

    if (distance < bestDistance) {
      bestDistance = distance;
      nextMove = direction;
    }
  }

  return nextMove;
}

// Main movement function
function move(gameState) {
  const isMoveSafe = {
    up: true,
    down: true,
    left: true,
    right: true,
  };

  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];
  const nextPositions = getNextPositions(myHead);

  const opponents = gameState.board.snakes.filter(
    (snake) => snake.id !== gameState.you.id,
  );

  preventBackwards(isMoveSafe, myHead, myNeck);

  avoidWalls(isMoveSafe, myHead, gameState.board);

  avoidSelf(isMoveSafe, nextPositions, gameState.you.body);

  avoidOpponents(isMoveSafe, nextPositions, opponents);

  avoidHeadToHead(isMoveSafe, nextPositions, opponents, gameState.you.length);

  const safeMoves = Object.keys(isMoveSafe).filter((key) => isMoveSafe[key]);

  if (safeMoves.length === 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  const closestFood = findClosestFood(myHead, gameState.board.food);

  const nextMove = chooseNextMove(safeMoves, nextPositions, closestFood);

  console.log(`MOVE ${gameState.turn}: ${nextMove}`);
  return { move: nextMove };
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end,
});
