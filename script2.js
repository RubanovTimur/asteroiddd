const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");
canvas.width = 1900;
canvas.height = 800;
let k = 0;
let life = 3;
const data = localStorage.getItem("ключ") || 0;
document.querySelector("#sc").innerHTML = data;

const health = new Image();
health.src = "69.jpg";

const world = new Image();
world.src = "67.png";

const whole = new Image();
whole.src = "rt.png";

// Загрузка картинок (сделай это один раз при старте игры)
const heartFull = new Image();
heartFull.src = "2.png"; // Картинка целой жизни

const heartEmpty = new Image();
heartEmpty.src = "1.png"; // Картинка потерянной жизни (опционально)

let player = { x: 600, y: 400, size: 40 };
let enemies = [];
let score = 0;
let isGameOver = false;

canvas.addEventListener("mousemove", function (event) {
	const rect = canvas.getBoundingClientRect();
	player.x = event.clientX - rect.left;
});

function createEnemy() {
	// 1. Вычисляем прогресс (шаг сложности каждые 20 очков)
	let level = Math.floor(score / 20);

	// 2. СКОРОСТЬ: растет каждые 20 очков, максимум k = 12
	let k = Math.min(1 + level, 12);
	let speed = Math.random() * k + 1;

	// 3. РАЗМЕР: уменьшается с ростом очков (сложнее попасть/увернуться)
	// Базовый 40-60, к 200 очкам станет примерно 20-30
	let sizeReductor = Math.min(level * 2, 20);
	let size = Math.random() * 20 + 40 - sizeReductor;

	let x = Math.random() * (canvas.width - size);

	enemies.push({
		x: x,
		y: -size,
		size: size,
		speed: speed,
	});
}
let spawnRate = 1000; // Начальная задержка 1 секунда

function gameLoop() {
	// Уменьшаем интервал появления каждые 20 очков
	// Лимит: не чаще чем раз в 200мс
	spawnRate = Math.max(1000 - Math.floor(score / 20) * 100, 200);

	// Твой остальной код цикла...
}
function update() {
	if (isGameOver) return;
	context.clearRect(0, 0, canvas.width, canvas.height);
	context.drawImage(health, 0, 0, 400, 100);
	context.drawImage(world, player.x, player.y, player.size, player.size);
	for (let i = 0; i < life; i++) {
		// Каждое следующее сердечко смещаем вправо на 40 пикселей
		let xPosition = 20 + i * 40;
		let yPosition = 20;

		if (i < life) {
			// Рисуем целое сердечко, если текущий индекс меньше живых жизней
			context.drawImage(heartFull, xPosition, yPosition, 32, 32);
		} else {
			// Рисуем пустое сердечко (когда жизнь отнялась)
			// Если пустые сердечки не нужны — просто удали этот блок else
			context.drawImage(heartEmpty, xPosition, yPosition, 32, 32);
		}
	}

	// Используем обычный цикл с конца, чтобы splice не ломал индексы
	for (let i = enemies.length - 1; i >= 0; i--) {
		const enemy = enemies[i];

		// Отрисовка и движение
		context.drawImage(whole, enemy.x, enemy.y, enemy.size, enemy.size);
		enemy.y += enemy.speed;

		// 1. Проверка столкновения (Bounding Box)
		if (
			enemy.x < player.x + player.size &&
			enemy.x + enemy.size > player.x &&
			enemy.y < player.y + player.size &&
			enemy.y + enemy.size > player.y
		) {
			life -= 1;
			enemies.splice(i, 1); // Удаляем врага сразу после удара, чтобы не снимать жизни повторно
			continue; // Переходим к следующему врагу
		}

		// 2. Выход за нижнюю границу
		if (enemy.y > canvas.height) {
			enemies.splice(i, 1);
			score++;
		}
	}

	// Отрисовка текста (после цикла, чтобы счет был поверх)
	context.font = "24px Arial";
	context.fillStyle = "#000";
	context.fillText("Счёт: " + score, 30, 70);

	if (life <= 0) {
		isGameOver = true;
		alert("Ты столкнулся! Очки: " + score);
		location.reload();
		if (score > data) localStorage.setItem("ключ", score);
	}

	if (Math.random() < 0.02) createEnemy();
	requestAnimationFrame(update);
}
update();
