/* ---------------- YEAR DATA ---------------- */
const wasteData = {
    2021: [40, 30, 20, 10],
    2022: [35, 25, 30, 15],
    2023: [45, 20, 25, 20],
    2024: [30, 35, 20, 15],
    2025: [25, 30, 25, 10]
};

const categories = ["Vegetables", "Fruits", "Dairy", "Others"];
const colors = ["#00d9a5", "#48dbfb", "#ff6b6b", "#feca57"];

const canvas = document.getElementById("wasteChart");
const ctx = canvas.getContext("2d");

/* ---------------- GRAPH ---------------- */
function showYear(year) {
    const data = wasteData[year];
    const total = data.reduce((a, b) => a + b, 0);

    const yearTitle = document.getElementById("yearTitle");
    const totalWaste = document.getElementById("totalWaste");

    yearTitle.textContent = `📊 Waste Report — ${year}`;
    totalWaste.textContent = `Total Food Wasted: ${total} kg`;

    drawChart(data);
    updateChartLegend();
    setActiveYear(year);
}

function setActiveYear(year) {
    document.querySelectorAll(".year-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-year") == year);
    });
}

function updateChartLegend() {
    const legend = document.getElementById("chartLegend");
    legend.innerHTML = categories.map((cat, i) =>
        `<div class="legend-item">
            <span class="legend-dot" style="background:${colors[i]}"></span>
            ${cat}
        </div>`
    ).join("");
}

function drawChart(data) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 500 * dpr;
    canvas.height = 300 * dpr;
    canvas.style.width = "500px";
    canvas.style.height = "300px";
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, 500, 300);

    const max = Math.max(...data, 10);
    const barWidth = 60;
    const gap = 25;
    const baseY = 240;
    let x = 70;

    /* Grid lines */
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= max; i += 10) {
        const y = baseY - (i / max) * 180;
        ctx.beginPath();
        ctx.moveTo(50, y);
        ctx.lineTo(470, y);
        ctx.stroke();
    }

    /* Axis */
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 20);
    ctx.lineTo(50, baseY);
    ctx.lineTo(470, baseY);
    ctx.stroke();

    /* Labels */
    ctx.fillStyle = "#8b9cad";
    ctx.font = "11px JetBrains Mono";
    ctx.textAlign = "right";
    for (let i = 0; i <= max; i += 10) {
        const y = baseY - (i / max) * 180;
        ctx.fillText(i + " kg", 45, y + 4);
    }

    /* Bars */
    data.forEach((value, i) => {
        const height = (value / max) * 180;

        const gradient = ctx.createLinearGradient(x, baseY - height, x, baseY);
        gradient.addColorStop(0, colors[i]);
        gradient.addColorStop(1, colors[i] + "40");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        roundRect(ctx, x, baseY - height, barWidth, height, 6);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#e8ecf1";
        ctx.font = "12px Outfit";
        ctx.textAlign = "center";
        ctx.fillText(value + " kg", x + barWidth / 2, baseY - height - 10);
        ctx.fillStyle = "#8b9cad";
        ctx.font = "11px Outfit";
        ctx.fillText(categories[i], x + barWidth / 2, baseY + 22);

        x += barWidth + gap + 20;
    });
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

/* ---------------- FOOD TRACKING ---------------- */
let foods = [];
const foodName = document.getElementById("foodName");
const expiryDate = document.getElementById("expiryDate");
const foodCategory = document.getElementById("foodCategory");
const quantity = document.getElementById("quantity");
const foodList = document.getElementById("foodList");
const itemCount = document.getElementById("itemCount");
const recipes = document.getElementById("recipes");

function addFood() {
    if (!foodName.value || !expiryDate.value || !foodCategory.value) {
        alert("Please fill all fields");
        return;
    }

    foods.push({
        id: Date.now(),
        name: foodName.value.toLowerCase(),
        expiry: expiryDate.value,
        category: foodCategory.value,
        qty: quantity.value
    });

    clearForm();
    updateFood();
}

function quickAddFood(name) {
    foodName.value = name;
    expiryDate.value = futureDate(5);
    quantity.value = "0.5";

    const map = {
        Tomato: "Vegetables",
        Apple: "Fruits",
        Bread: "Grains",
        Rice: "Grains",
        Milk: "Dairy"
    };
    foodCategory.value = map[name] || "Other";
}

function clearForm() {
    foodName.value = "";
    expiryDate.value = "";
    foodCategory.value = "";
    quantity.value = "0.5";
}

function updateFood() {
    foodList.innerHTML = "";
    itemCount.textContent = foods.length;

    foods.forEach(f => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="item-info">
                <span class="item-name">${f.name}</span> (${f.category}) — ${f.qty} kg
                <div class="item-meta">Expires: ${f.expiry}</div>
            </div>
            <button class="item-remove" onclick="removeFood(${f.id})">Remove</button>
        `;
        foodList.appendChild(li);
    });

    suggestRecipes();
}

function removeFood(id) {
    foods = foods.filter(f => f.id !== id);
    updateFood();
}

/* ---------------- RECIPES ---------------- */
function suggestRecipes() {
    if (foods.length === 0) {
        recipes.innerHTML = `
            <div class="recipes-empty">
                <div class="empty-icon">🥗</div>
                <p>Add food items to get personalized recipe suggestions</p>
            </div>
        `;
        return;
    }

    let html = "";

    foods.forEach(f => {
        if (f.name.includes("tomato")) {
            html += recipeCard("Tomato Soup", "15 mins", "150 kcal", "quick", "Uses tomatoes before they spoil");
        }
        if (f.name.includes("rice")) {
            html += recipeCard("Fried Rice", "20 mins", "400 kcal", "medium", "Best way to reuse leftover rice");
        }
        if (f.name.includes("bread")) {
            html += recipeCard("Bread Toast", "10 mins", "200 kcal", "quick", "Perfect for stale bread");
        }
        if (f.name.includes("apple")) {
            html += recipeCard("Apple Smoothie", "5 mins", "180 kcal", "quick", "Great for overripe apples");
        }
        if (f.name.includes("milk")) {
            html += recipeCard("Milkshake", "7 mins", "300 kcal", "quick", "Uses milk close to expiry");
        }
    });

    const filter = document.getElementById("recipeType")?.value || "";
    if (html) {
        recipes.innerHTML = html;
        if (filter) filterRecipeCards(filter);
    } else {
        recipes.innerHTML = `
            <div class="recipes-empty">
                <div class="empty-icon">🍽️</div>
                <p>Add ingredients like tomato, rice, bread, apple, or milk for recipe ideas</p>
            </div>
        `;
    }
}

function recipeCard(name, time, calories, level, reason) {
    return `
        <div class="recipe-card" data-level="${level}">
            <strong>${name}</strong>
            ⏱ ${time} | 🔥 ${calories} | 📘 ${level}
            <small>💡 ${reason}</small>
        </div>
    `;
}

function filterRecipes() {
    const filter = document.getElementById("recipeType")?.value || "";
    filterRecipeCards(filter);
}

function filterRecipeCards(filter) {
    const cards = document.querySelectorAll(".recipe-card");
    cards.forEach(card => {
        const level = card.getAttribute("data-level");
        card.style.display = !filter || level === filter ? "block" : "none";
    });
}

/* ---------------- HELPERS ---------------- */
function futureDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
}

/* ---------------- TIPS ---------------- */
function toggleTip(el) {
    el.classList.toggle("expanded");
}

/* ---------------- INIT ---------------- */
document.addEventListener("DOMContentLoaded", () => {
    showYear(2025); // Auto-select latest year on load
});
