const users = document.getElementById("users");
const loadBtn = document.getElementById("loadBtn");
const gender = document.getElementById("gender");
const statusText = document.getElementById("status");

const modal = document.getElementById("modal");
const modalUser = document.getElementById("modalUser");
const closeModal = document.getElementById("closeModal");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let currentPage = 1;
let allUsers = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

async function changeUser() {
    loadBtn.disabled = true;
    loadBtn.textContent = "Загрузка...";
    statusText.textContent = "Загружаем пользователей...";

    try {
        const selectedGender = gender.value;

        let url = `https://randomuser.me/api/?results=6&page=${currentPage}`;

        if (selectedGender) {
            url += `&gender=${selectedGender}`;
        }

        const res = await fetch(url);

        if (!res.ok) {
            throw new Error("Ошибка загрузки");
        }

        const data = await res.json();

        allUsers = data.results;

        showUsers(allUsers);

        statusText.textContent = `Страница ${currentPage}`;
    } catch (error) {
        statusText.textContent = "Не удалось загрузить пользователей";
        console.log(error);
    }

    loadBtn.disabled = false;
    loadBtn.textContent = "Получить пользователей";
}

function showUsers(data) {
    users.innerHTML = "";

    data.forEach((user, index) => {
        const email = user.email;

        const isFavorite = favorites.includes(email);

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <img src="${user.picture.large}" alt="user">

            <h2>
                ${user.name.first} ${user.name.last}
            </h2>

            <p>
                ${user.nat === "US" ? "🇺🇸" : "🌍"}
                ${user.nat}
            </p>

            <p>ID: ${user.id.value || "нет"}</p>

            <p>${user.email}</p>

            <button class="profile">
                Подробнее
            </button>

            <button class="favorite ${isFavorite ? "active" : ""}">
                ${isFavorite ? "❤️" : "♡"}
            </button>
        `;

        card.querySelector(".profile").addEventListener("click", () => {
            openProfile(user);
        });

        card.querySelector(".favorite").addEventListener("click", () => {
            toggleFavorite(user, card);
        });

        users.appendChild(card);
    });
}

function openProfile(user) {
    modalUser.innerHTML = `
        <img src="${user.picture.large}">

        <h2>
            ${user.name.title}
            ${user.name.first}
            ${user.name.last}
        </h2>

        <p>Телефон: ${user.phone}</p>

        <p>
            Адрес:
            ${user.location.street.name}
            ${user.location.street.number},
            ${user.location.city}
        </p>

        <p>
            Дата регистрации:
            ${new Date(user.registered.date).toLocaleDateString()}
        </p>

        <p>Email: ${user.email}</p>
    `;

    modal.classList.add("active");
}

function toggleFavorite(user, card) {
    const email = user.email;

    if (favorites.includes(email)) {
        favorites = favorites.filter(item => item !== email);
    } else {
        favorites.push(email);
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));

    const button = card.querySelector(".favorite");

    if (favorites.includes(email)) {
        button.classList.add("active");
        button.textContent = "❤️";
    } else {
        button.classList.remove("active");
        button.textContent = "♡";
    }
}

loadBtn.addEventListener("click", changeUser);

gender.addEventListener("change", () => {
    currentPage = 1;
    changeUser();
});

nextBtn.addEventListener("click", () => {
    currentPage++;
    changeUser();
});

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        changeUser();
    }
});

closeModal.addEventListener("click", () => {
    modal.classList.remove("active");
});

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        modal.classList.remove("active");
    }
});

changeUser();