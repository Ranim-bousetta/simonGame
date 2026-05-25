var buttonColours = ["red", "blue", "green", "yellow"];

var gamePattern = [];
var userClickedPattern = [];

var started = false;
var level = 0;

document.addEventListener("DOMContentLoaded", function () {
  loadLeaderboard();
});

document.addEventListener("keypress", function () {
  if (!started) {
    document.getElementById("level-title").textContent = "Level " + level;
    nextSequence();
    started = true;
  }
});

document.querySelectorAll(".btn").forEach(function (button) {
  button.addEventListener("click", function () {
    if (!started) {
      return;
    }

    var userChosenColour = this.id;
    userClickedPattern.push(userChosenColour);

    playSound(userChosenColour);
    animatePress(userChosenColour);

    checkAnswer(userClickedPattern.length - 1);
  });
});

function checkAnswer(currentLevel) {
  if (gamePattern[currentLevel] === userClickedPattern[currentLevel]) {
    if (userClickedPattern.length === gamePattern.length) {
      setTimeout(function () {
        nextSequence();
      }, 1000);
    }
  } else {
    playSound("wrong");
    document.body.classList.add("game-over");
    document.getElementById("level-title").textContent =
      "Game Over, Press Any Key to Restart";

    setTimeout(function () {
      document.body.classList.remove("game-over");
    }, 200);

    submitScore(level);
    startOver();
  }
}

function nextSequence() {
  userClickedPattern = [];
  level++;
  document.getElementById("level-title").textContent = "Level " + level;

  var randomNumber = Math.floor(Math.random() * 4);
  var randomChosenColour = buttonColours[randomNumber];
  gamePattern.push(randomChosenColour);

  flashButton(randomChosenColour);
  playSound(randomChosenColour);
}

function flashButton(colour) {
  var button = document.getElementById(colour);
  button.classList.add("flash");
  setTimeout(function () {
    button.classList.remove("flash");
  }, 300);
}

function animatePress(currentColor) {
  var button = document.getElementById(currentColor);
  button.classList.add("pressed");
  setTimeout(function () {
    button.classList.remove("pressed");
  }, 100);
}

function playSound(name) {
  var audio = new Audio("sounds/" + name + ".mp3");
  audio.play();
}

function startOver() {
  level = 0;
  gamePattern = [];
  started = false;
}

function getPlayerName() {
  var input = document.getElementById("player-name");
  var name = input ? input.value.trim() : "";
  return name || "Anonymous";
}

function loadLeaderboard() {
  fetch("/api/scores")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Failed to load scores");
      }
      return response.json();
    })
    .then(renderLeaderboard)
    .catch(function (error) {
      console.error(error);
    });
}

function submitScore(finalLevel) {
  if (finalLevel < 1) {
    return;
  }

  fetch("/api/scores", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: getPlayerName(),
      level: finalLevel,
    }),
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Failed to save score");
      }
      return response.json();
    })
    .then(renderLeaderboard)
    .catch(function (error) {
      console.error(error);
    });
}

function renderLeaderboard(scores) {
  var list = document.getElementById("leaderboard-list");
  if (!list) {
    return;
  }

  if (!scores.length) {
    list.innerHTML = "<li>No scores yet — be the first!</li>";
    return;
  }

  list.innerHTML = scores
    .map(function (entry, index) {
      return (
        "<li>" +
        (index + 1) +
        ". " +
        escapeHtml(entry.name) +
        " — Level " +
        entry.level +
        "</li>"
      );
    })
    .join("");
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
