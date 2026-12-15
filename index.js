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

import runServer from './server.js';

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
function start(gameState) {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end(gameState) {
  console.log("GAME OVER\n");
}

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data

function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function move(gameState) {

  let isMoveSafe = {
    up: true,
    down: true,
    left: true,
    right: true
  };

  // We've included code to prevent your Battlesnake from moving backwards
  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];

  if (myNeck.x < myHead.x) {        // Neck is left of head, don't move left
    isMoveSafe.left = false;

  } else if (myNeck.x > myHead.x) { // Neck is right of head, don't move right
    isMoveSafe.right = false;

  } else if (myNeck.y < myHead.y) { // Neck is below head, don't move down
    isMoveSafe.down = false;

  } else if (myNeck.y > myHead.y) { // Neck is above head, don't move up
    isMoveSafe.up = false;
  }

  // TODO: Step 1 - Prevent your Battlesnake from moving out of bounds
  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;

  if (myHead.x === 0) {
    isMoveSafe.left = false;
  }

  if (myHead.x === boardWidth - 1) {
    isMoveSafe.right = false;
  }

  if (myHead.y === 0) {
    isMoveSafe.down = false;
  }

  if (myHead.y === boardHeight - 1) {
    isMoveSafe.up = false;
  }

  // Step 2 - Prevent self-collisions
  const myBody = gameState.you.body.slice(0, -1);

  const nextPositions = {
    up: { x: myHead.x, y: myHead.y + 1 },
    down: { x: myHead.x, y: myHead.y - 1 },
    left: { x: myHead.x - 1, y: myHead.y },
    right: { x: myHead.x + 1, y: myHead.y },
  };

  for (const direction of Object.keys(nextPositions)) {
    const nextPosition = nextPositions[direction];

    for (const bodyPart of myBody) {
      if (
        nextPosition.x === bodyPart.x &&
        nextPosition.y === bodyPart.y
      ) {
        isMoveSafe[direction] = false;
      }
    }
  }

  // Step 3 - Prevent collisions with other Battlesnakes
  const opponents = gameState.board.snakes.filter(
    (snake) => snake.id !== gameState.you.id
  );

  for (const opponent of opponents) {
    const opponentBody = opponent.body.slice(0, -1);

    for (const direction of Object.keys(nextPositions)) {
      const nextPosition = nextPositions[direction];

      for (const bodyPart of opponentBody) {
        if (
          nextPosition.x === bodyPart.x &&
          nextPosition.y === bodyPart.y
        ) {
          isMoveSafe[direction] = false;
        }
      }
    }
  }

  // Iteration 2 - Prevent dangerous head-to-head collisions
  const myLength = gameState.you.length;

  for (const opponent of opponents) {
    if (opponent.length >= myLength) {
      const opponentHead = opponent.body[0];

      const opponentNextPositions = [
        { x: opponentHead.x, y: opponentHead.y + 1 },
        { x: opponentHead.x, y: opponentHead.y - 1 },
        { x: opponentHead.x - 1, y: opponentHead.y },
        { x: opponentHead.x + 1, y: opponentHead.y },
      ];

      for (const direction of Object.keys(nextPositions)) {
        const nextPosition = nextPositions[direction];

        for (const enemyPosition of opponentNextPositions) {
          if (
            nextPosition.x === enemyPosition.x &&
            nextPosition.y === enemyPosition.y
          ) {
            isMoveSafe[direction] = false;
          }
        }
      }
    }
  }

  // Are there any safe moves left?
  const safeMoves = Object.keys(isMoveSafe).filter(key => isMoveSafe[key]);
  if (safeMoves.length == 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Step 4 - Find and move towards the closest food
  const food = gameState.board.food;

  let closestFood = null;
  let minDistance = Infinity;

  for (const foodItem of food) {
    const distance = manhattanDistance(myHead, foodItem);

    if (distance < minDistance) {
      minDistance = distance;
      closestFood = foodItem;
    }
  }

  // Choose a random safe move as a fallback
  let nextMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  // Choose the safe move that gets us closest to the food
  if (closestFood !== null) {
    let bestDistance = Infinity;

    for (const direction of safeMoves) {
      const nextPosition = nextPositions[direction];
      const distance = manhattanDistance(nextPosition, closestFood);

      if (distance < bestDistance) {
        bestDistance = distance;
        nextMove = direction;
      }
    }
  }

  console.log(`MOVE ${gameState.turn}: ${nextMove}`)
  return { move: nextMove };
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end
});
