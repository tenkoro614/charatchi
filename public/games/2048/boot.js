// Charatchi's own start-up for the bundled 2048 (replaces the original application.js).
// Nothing is saved to the browser, and the game is exposed so Mochi can look at the board.
function MemoryStorageManager() {
  this.best = 0;
  this.state = null;
}
MemoryStorageManager.prototype.getBestScore = function () { return this.best; };
MemoryStorageManager.prototype.setBestScore = function (score) { this.best = score; };
MemoryStorageManager.prototype.getGameState = function () { return this.state; };
MemoryStorageManager.prototype.setGameState = function (state) { this.state = state; };
MemoryStorageManager.prototype.clearGameState = function () { this.state = null; };

window.requestAnimationFrame(function () {
  window.game2048 = new GameManager(4, KeyboardInputManager, HTMLActuator, MemoryStorageManager);
});
